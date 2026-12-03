import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { getPool, closePool } from '../src/server/db';
const base = 'http://127.0.0.1:3000';
async function get(path: string) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  return response.json();
}
async function main() {
  if (new URL(process.env.DATABASE_URL ?? '').pathname !== '/fixora_test') throw new Error('Dedicated test database required');
  const services = await get('/api/services');
  assert.deepEqual(services.services.map((s: {id:string;pricePaise:number;durationMinutes:number})=>[s.id,s.pricePaise,s.durationMinutes]),[['phone',29900,30],['laptop',49900,30]]);
  const first = await get('/api/slots');
  assert.equal(first.timezone, 'Asia/Kolkata');
  assert.equal(first.slots.length, 6);
  const slot = first.slots[0].id;
  const key = randomUUID();
  let pastId: number | undefined;
  try {
    const past = await getPool().query("INSERT INTO appointment_slots(starts_at,ends_at) VALUES (now()-interval '2 days',now()-interval '2 days'+interval '30 minutes') RETURNING id");
    pastId = past.rows[0].id;
    await getPool().query(`INSERT INTO bookings(service_id,slot_id,customer_name,email,price_paise,duration_minutes,private_token_digest,private_token_ciphertext,idempotency_key,request_hash) VALUES ('phone',$1,'Demo Customer','demo@example.test',29900,30,$2,'fixture',$3,'fixture')`,[slot,randomUUID(),key]);
    const occupied = await get('/api/slots');
    assert.equal(occupied.slots.length,5);
    assert.ok(!occupied.slots.some((s:{id:number})=>s.id===slot || s.id===pastId));
    assert.ok(occupied.slots.every((s:object)=>Object.keys(s).sort().join(',')==='endsAt,id,startsAt'));
    await getPool().query("UPDATE bookings SET status='CANCELLED',cancelled_at=now() WHERE idempotency_key=$1",[key]);
    const released = await get('/api/slots');
    assert.equal(released.slots.length,6);
    assert.ok(released.slots.some((s:{id:number})=>s.id===slot));
    console.log('Live HTTP API: services, future shared availability, no-store, no PII, cancellation release verified.');
  } finally {
    await getPool().query('DELETE FROM bookings WHERE idempotency_key=$1',[key]);
    if (pastId!==undefined) await getPool().query('DELETE FROM appointment_slots WHERE id=$1',[pastId]);
  }
}
main().catch(error=>{console.error(error instanceof Error?error.message:'API verification failed');process.exitCode=1;}).finally(()=>closePool());
