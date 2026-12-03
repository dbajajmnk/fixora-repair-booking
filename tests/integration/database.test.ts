import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Pool } from 'pg';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

// Dedicated test database only. No production or demo data is reset.
const url = process.env.TEST_DATABASE_URL;
if (!url || new URL(url).pathname !== '/fixora_test') {
  throw new Error('TEST_DATABASE_URL must point to a dedicated fixora_test database');
}
const schema = 'test_' + randomUUID().replaceAll('-', '');
const admin = new Pool({ connectionString: url });
const pool = new Pool({ connectionString: url, options: '-c search_path=' + schema });
let slot: number;
before(async () => {
  await admin.query('CREATE SCHEMA ' + schema);
  await pool.query(await readFile(new URL('../../drizzle/0000_foundation.sql', import.meta.url), 'utf8'));
  await pool.query("INSERT INTO services VALUES ('phone','Phone diagnosis','Phone',29900,30), ('laptop','Laptop diagnosis','Laptop',49900,30)");
  const result = await pool.query("INSERT INTO appointment_slots(starts_at,ends_at) VALUES (now()+interval '1 day',now()+interval '1 day 30 minutes') RETURNING id");
  slot = result.rows[0].id;
});
after(async () => {
  await pool.end();
  try { await admin.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE'); }
  finally { await admin.end(); }
});
function insert(service: 'phone' | 'laptop', key = randomUUID()) {
  return pool.query(
    `INSERT INTO bookings(service_id,slot_id,customer_name,email,price_paise,duration_minutes,private_token_digest,private_token_ciphertext,idempotency_key,request_hash)
     VALUES ($1,$2,'Demo Customer','demo@example.test',$3,30,$4,'test-only',$5,'fixture') RETURNING id`,
    [service, slot, service === 'phone' ? 29900 : 49900, randomUUID(), key],
  );
}
test('shared slot permits exactly one concurrent confirmed booking; cancellation releases it', async () => {
  const results = await Promise.allSettled([insert('phone'), insert('laptop')]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  const rejected = results.find(r => r.status === 'rejected');
  assert.equal(rejected?.status, 'rejected');
  if (rejected?.status === 'rejected') {
    assert.equal(rejected.reason.code, '23505');
    assert.equal(rejected.reason.constraint, 'uq_confirmed_slot');
  }
  const count = await pool.query("SELECT count(*)::int AS n FROM bookings WHERE status='CONFIRMED'");
  assert.equal(count.rows[0].n, 1);
  await pool.query("UPDATE bookings SET status='CANCELLED', cancelled_at=now() WHERE status='CONFIRMED'");
  const key = randomUUID();
  await insert('laptop', key);
  const history = await pool.query("SELECT count(*)::int AS n FROM bookings");
  assert.equal(history.rows[0].n, 2);
  await pool.query("UPDATE bookings SET status='CANCELLED', cancelled_at=now() WHERE status='CONFIRMED'");
  await assert.rejects(insert('laptop', key), { code: '23505', constraint: 'bookings_idempotency_key_key' });
});
test('overlapping slots are rejected by PostgreSQL', async () => {
  await assert.rejects(pool.query("INSERT INTO appointment_slots(starts_at,ends_at) SELECT starts_at+interval '15 minutes',ends_at+interval '15 minutes' FROM appointment_slots WHERE id=$1", [slot]), { code: '23P01', constraint: 'slot_no_overlap' });
});
