import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBookingInput, parseIdempotencyKey, requestHash } from '../../src/server/services/booking-input';
import { randomUUID } from 'node:crypto';
const input = {serviceId:'phone',slotId:1,name:' Demo Customer ',email:' demo@example.test '};
test('normalizes booking details and ignores untrusted pricing fields',()=>{
 const result = parseBookingInput({...input,pricePaise:1,durationMinutes:1});
 assert.deepEqual(result,{serviceId:'phone',slotId:1,name:'Demo Customer',email:'demo@example.test'});
 assert.equal(requestHash(result),requestHash(parseBookingInput(input)));
});
test('rejects invalid service, slot, name, email and retry key',()=>{
 for(const data of [{...input,serviceId:'other'},{...input,slotId:0},{...input,name:''},{...input,email:'bad'}]) assert.throws(()=>parseBookingInput(data));
 assert.throws(()=>parseIdempotencyKey('guessable'));
 assert.equal(parseIdempotencyKey(randomUUID()).length,36);
});
