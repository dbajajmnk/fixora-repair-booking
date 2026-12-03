import { getPool } from '../db';
import { createBookingToken, decryptToken } from '../security/booking-token';
import { BookingError, requestHash } from './booking-input';
import type { BookingInput, BookingReceipt } from '../../lib/booking';

type Row = { id: string; service_id: string; slot_id: number; status: BookingReceipt['status']; price_paise: number; duration_minutes: number; starts_at: Date; ends_at: Date; request_hash: string; private_token_ciphertext: string };
function receipt(row: Row, token: string): BookingReceipt {
  return { id: row.id, serviceId: row.service_id, slotId: row.slot_id, status: row.status, pricePaise: row.price_paise, durationMinutes: row.duration_minutes, startsAt: row.starts_at.toISOString(), endsAt: row.ends_at.toISOString(), privateToken: token };
}
export async function createBooking(input: BookingInput, idempotencyKey: string) {
  const hash = requestHash(input);
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    // Serialize identical request keys before examining the slot; collisions only add waiting.
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [idempotencyKey]);
    const existing = await client.query<Row>(`SELECT b.id,b.service_id,b.slot_id,b.status,b.price_paise,b.duration_minutes,b.request_hash,b.private_token_ciphertext,s.starts_at,s.ends_at FROM bookings b JOIN appointment_slots s ON s.id=b.slot_id WHERE b.idempotency_key=$1`,[idempotencyKey]);
    if (existing.rows.length) {
      const row = existing.rows[0];
      if (row.request_hash !== hash) throw new BookingError('IDEMPOTENCY_CONFLICT',409,'This request key belongs to different booking details. Start a new submission.');
      const booking = receipt(row, decryptToken(row.private_token_ciphertext));
      await client.query('COMMIT');
      return { booking, replayed: true };
    }
    const slot = await client.query<{ starts_at: Date; ends_at: Date }>('SELECT starts_at, ends_at FROM appointment_slots WHERE id=$1 FOR UPDATE',[input.slotId]);
    if (!slot.rows.length) throw new BookingError('SLOT_UNAVAILABLE',409,'That appointment is no longer available. Choose another time.');
    const service = await client.query<{price_paise:number;duration_minutes:number}>('SELECT price_paise,duration_minutes FROM services WHERE id=$1',[input.serviceId]);
    if (!service.rows.length) throw new BookingError('SERVICE_UNAVAILABLE',409,'That service is no longer available.');
    const token = createBookingToken();
    const result = await client.query<Row>(`INSERT INTO bookings(service_id,slot_id,customer_name,email,price_paise,duration_minutes,private_token_digest,private_token_ciphertext,idempotency_key,request_hash)
      SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10
      WHERE EXISTS (SELECT 1 FROM appointment_slots WHERE id=$2 AND starts_at > clock_timestamp())
      AND NOT EXISTS (SELECT 1 FROM bookings WHERE slot_id=$2 AND status='CONFIRMED')
      RETURNING id,service_id,slot_id,status,price_paise,duration_minutes,request_hash,private_token_ciphertext`,[input.serviceId,input.slotId,input.name,input.email,service.rows[0].price_paise,service.rows[0].duration_minutes,token.digest,token.ciphertext,idempotencyKey,hash]);
    if (!result.rows.length) throw new BookingError('SLOT_UNAVAILABLE',409,'That appointment is no longer available. Choose another time.');
    const booking = receipt({...result.rows[0], ...slot.rows[0]},token.token);
    await client.query('COMMIT');
    return { booking, replayed: false };
  } catch (error) {
    await client.query('ROLLBACK');
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505' && 'constraint' in error && error.constraint === 'uq_confirmed_slot') throw new BookingError('SLOT_UNAVAILABLE',409,'That appointment was just booked. Choose another time.');
    throw error;
  } finally { client.release(); }
}
