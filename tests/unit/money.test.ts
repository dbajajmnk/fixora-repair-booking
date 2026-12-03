import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatFee } from '../../src/lib/money';
test('formats fixed fees and fractional rupees', () => {
  assert.equal(formatFee(29900), '₹299');
  assert.equal(formatFee(49900), '₹499');
  assert.equal(formatFee(29950), '₹299.50');
});
test('rejects negative, fractional and unsafe paise', () => {
  for (const value of [-1, 0.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => formatFee(value), RangeError);
  }
});
