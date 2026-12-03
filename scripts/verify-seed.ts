import assert from 'node:assert/strict';
import { getPool, closePool } from '../src/server/db';
async function main() {
  try {
    const services = await getPool().query('SELECT id,price_paise,duration_minutes FROM services ORDER BY id');
    assert.deepEqual(services.rows, [
      { id: 'laptop', price_paise: 49900, duration_minutes: 30 },
      { id: 'phone', price_paise: 29900, duration_minutes: 30 },
    ]);
    const slots = await getPool().query(`SELECT count(*)::int AS n,
      count(DISTINCT (starts_at AT TIME ZONE 'Asia/Kolkata')::date)::int AS days,
      bool_and(starts_at > now() AND ends_at = starts_at + interval '30 minutes') AS valid
      FROM appointment_slots`);
    assert.deepEqual(slots.rows[0], { n: 6, days: 3, valid: true });
    console.log('Fresh seed: two services, six future 30-minute slots over three dates.');
  } finally { await closePool(); }
}
main().catch(() => { console.error('Seed verification failed'); process.exitCode = 1; });
