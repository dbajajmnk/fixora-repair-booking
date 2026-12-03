import { getPool } from '../db';
import { digestToken } from '../security/booking-token';
import { BookingError } from './booking-input';
import type { PrivateBooking } from '../../lib/booking';

type Row = {
  id: string; service_id: string; slot_id: number; status: PrivateBooking['status'];
  price_paise: number; duration_minutes: number; starts_at: Date; ends_at: Date;
  service_name: string; customer_name: string; email: string; cancelled_at: Date | null;
  can_cancel: boolean;
};
const selectBooking = `SELECT b.id,b.service_id,b.slot_id,b.status,b.price_paise,b.duration_minutes,
  s.starts_at,s.ends_at,v.name AS service_name,b.customer_name,b.email,b.cancelled_at,
  (b.status='CONFIRMED' AND s.starts_at>clock_timestamp()) AS can_cancel
  FROM bookings b JOIN appointment_slots s ON s.id=b.slot_id
  JOIN services v ON v.id=b.service_id WHERE b.private_token_digest=$1`;
function notFound() {
  return new BookingError('BOOKING_NOT_FOUND',404,'This private booking link is invalid or unavailable.');
}
export function readCredential(header: string | null) {
  const match = /^Bearer ([A-Za-z0-9_-]{43})$/.exec(header ?? '');
  if (!match) throw notFound();
  const bytes = Buffer.from(match[1],'base64url');
  if (bytes.length !== 32 || bytes.toString('base64url') !== match[1]) throw notFound();
  return digestToken(match[1]);
}
function view(row: Row): PrivateBooking {
  return { id:row.id,serviceId:row.service_id,slotId:row.slot_id,status:row.status,
    pricePaise:row.price_paise,durationMinutes:row.duration_minutes,startsAt:row.starts_at.toISOString(),
    endsAt:row.ends_at.toISOString(),serviceName:row.service_name,name:row.customer_name,email:row.email,
    cancelledAt:row.cancelled_at?.toISOString() ?? null,canCancel:row.can_cancel };
}
export async function getPrivateBooking(digest: string) {
  const result = await getPool().query<Row>(selectBooking,[digest]);
  if (!result.rows.length) throw notFound();
  return view(result.rows[0]);
}
export async function cancelPrivateBooking(digest: string) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    // Locate the immutable slot ID, then use the same slot-first lock order as creation.
    const located = await client.query<{slot_id:number}>('SELECT slot_id FROM bookings WHERE private_token_digest=$1',[digest]);
    if (!located.rows.length) throw notFound();
    await client.query('SELECT id FROM appointment_slots WHERE id=$1 FOR UPDATE',[located.rows[0].slot_id]);
    const current = await client.query<Row>(selectBooking+' FOR UPDATE OF b',[digest]);
    const row = current.rows[0];
    if (!row) throw notFound();
    if (row.status === 'CONFIRMED') {
      const changed = await client.query(`UPDATE bookings b SET status='CANCELLED',cancelled_at=clock_timestamp()
        FROM appointment_slots s WHERE b.private_token_digest=$1 AND s.id=b.slot_id
        AND b.status='CONFIRMED' AND s.starts_at>clock_timestamp() RETURNING b.id`,[digest]);
      if (!changed.rowCount) throw new BookingError('CANCELLATION_CLOSED',409,'This appointment has already started. It cannot be cancelled online.');
    }
    const result = await client.query<Row>(selectBooking,[digest]);
    const booking = view(result.rows[0]);
    await client.query('COMMIT');
    return booking;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}
