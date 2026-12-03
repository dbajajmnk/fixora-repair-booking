import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createBookingToken, decryptToken, digestToken } from '../../src/server/security/booking-token';
test('private token has 256 bits and authenticated encryption round-trips',()=>{
 process.env.BOOKING_TOKEN_KEY=randomBytes(32).toString('hex');
 const token=createBookingToken();
 assert.equal(Buffer.from(token.token,'base64url').length,32);
 assert.equal(decryptToken(token.ciphertext),token.token);
 assert.equal(digestToken(token.token),token.digest);
 assert.notEqual(createBookingToken().token,token.token);
 const [iv,tag,body]=token.ciphertext.split('.');
 const tampered=Buffer.from(tag,'base64url');tampered[0]^=1;
 assert.throws(()=>decryptToken([iv,tampered.toString('base64url'),body].join('.')));
});
