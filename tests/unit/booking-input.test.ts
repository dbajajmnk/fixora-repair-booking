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

import { contactErrors } from '../../src/lib/contact-validation';
test('client and server share contact validation including normalization',()=>{
 for(const [name,email] of [[' Demo Customer ',' demo@example.test '],['','bad'],['Demo','a@b@c.test'],['Demo\u0000','demo@example.test'],['x'.repeat(101),'demo@example.test'],['Demo','a'.repeat(250)+'@b.test']]){
  const expected=contactErrors(name,email);
  if(Object.keys(expected).length===0)assert.doesNotThrow(()=>parseBookingInput({...input,name,email}));
  else assert.throws(()=>parseBookingInput({...input,name,email}),(error:unknown)=>{assert.deepEqual((error as {fields:unknown}).fields,expected);return true;});
 }
});
