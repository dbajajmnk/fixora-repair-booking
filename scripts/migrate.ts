import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { getPool, closePool } from '../src/server/db';
async function main() {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(6010201)');
    await client.query('CREATE TABLE IF NOT EXISTS fixora_migrations (name text PRIMARY KEY, checksum text NOT NULL)');
    const name = '0000_foundation.sql';
    const sql = await readFile(new URL(`../drizzle/${name}`, import.meta.url), 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    const result = await client.query('SELECT checksum FROM fixora_migrations WHERE name = $1', [name]);
    if (result.rowCount) {
      if (result.rows[0].checksum !== checksum) throw new Error('Applied migration checksum mismatch');
    } else {
      await client.query(sql);
      await client.query('INSERT INTO fixora_migrations VALUES ($1, $2)', [name, checksum]);
    }
    await client.query('COMMIT');
    console.log('Database migration complete.');
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}
main().catch(() => { console.error('Migration failed. Check database configuration and migration state.'); process.exitCode = 1; }).finally(() => closePool());
