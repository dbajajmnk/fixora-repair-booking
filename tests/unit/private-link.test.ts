import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { privateBookingLink,tokenFromFragment } from '../../src/lib/private-link';
import { readCredential } from '../../src/server/services/private-booking';
import { digestToken } from '../../src/server/security/booking-token';
test('private credential stays in fragment and is validated canonically',()=>{
  const token=randomBytes(32).toString('base64url');
  const link=new URL(privateBookingLink('http://localhost:3000',token));
  assert.equal(link.pathname,'/booking');assert.equal(link.search,'');
  assert.equal(tokenFromFragment(link.hash),token);
  assert.equal(readCredential('Bearer '+token),digestToken(token));
  assert.equal(tokenFromFragment('#%zz'),null);
  for(const value of [null,'Bearer 1','Basic '+token,'Bearer '+token+'='])assert.throws(()=>readCredential(value));
});
