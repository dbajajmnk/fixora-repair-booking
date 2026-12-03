import { getPool, closePool } from '../src/server/db';
async function main() {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(6010201)');
    await client.query(`INSERT INTO services(id,name,description,price_paise,duration_minutes) VALUES
      ('phone','Phone diagnosis','Screen, battery, charging or performance issues.',29900,30),
      ('laptop','Laptop diagnosis','Power, hardware or performance issues.',49900,30)
      ON CONFLICT (id) DO NOTHING`);
    // First setup only: preserve all existing appointment and booking history.
    await client.query(`INSERT INTO appointment_slots(starts_at, ends_at)
      SELECT start_at, start_at + interval '30 minutes'
      FROM (SELECT (((now() AT TIME ZONE 'Asia/Kolkata')::date + d.day) + t.at_time)
        AT TIME ZONE 'Asia/Kolkata' AS start_at
        FROM generate_series(1,3) AS d(day)
        CROSS JOIN (VALUES (time '10:00'),(time '14:00')) AS t(at_time)) slots
      WHERE NOT EXISTS (SELECT 1 FROM appointment_slots)
      ORDER BY start_at`);
    await client.query('COMMIT');
    console.log('Seed complete; existing appointments preserved.');
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
main().catch(() => { console.error('Seed failed. Run migrations and check database configuration.'); process.exitCode = 1; }).finally(() => closePool());
