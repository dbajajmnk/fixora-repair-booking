import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPool, getDb, closePool } from '../../src/server/db';

test('database configuration is checked at use time, not import time', async () => {
  const previous = process.env.DATABASE_URL;
  delete process.env.DATABASE_URL;
  try {
    assert.throws(() => getPool(), /DATABASE_URL is required/);
    assert.throws(() => getDb(), /DATABASE_URL is required/);
    process.env.DATABASE_URL = 'postgresql://demo:demo@localhost:5432/demo';
    assert.equal(getPool(), getPool());
    assert.equal(getDb(), getDb());
  } finally {
    await closePool();
    if (previous === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previous;
  }
});
