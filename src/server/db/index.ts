import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema';

let pool: Pool | undefined;
let database: ReturnType<typeof makeDatabase> | undefined;

export function getPool(): Pool {
  if (pool) return pool;
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error('DATABASE_URL is required');
  pool = new Pool({ connectionString: url, connectionTimeoutMillis: 5000 });
  pool.on('error', () => console.error('Idle database connection failed.'));
  return pool;
}

function makeDatabase() {
  return drizzle(getPool(), { schema });
}

export function getDb() {
  return database ??= makeDatabase();
}

export async function closePool() {
  if (!pool) return;
  const current = pool;
  pool = undefined;
  database = undefined;
  await current.end();
}
