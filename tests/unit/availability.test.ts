import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slotDate, slotTime } from '../../src/lib/availability';
test('UTC timestamps display in shop timezone across midnight', () => {
  const slot = { id: 1, startsAt: '2026-12-03T19:00:00Z', endsAt: '2026-12-03T19:30:00Z' };
  assert.match(slotDate(slot), /4 December 2026/);
  assert.match(slotTime(slot), /12:30\s*am/i);
});
