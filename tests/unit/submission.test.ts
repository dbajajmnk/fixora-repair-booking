import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareSubmission,contactErrors } from '../../src/lib/submission';
import type { BookingInput } from '../../src/lib/booking';
const input:BookingInput={serviceId:'phone',slotId:1,name:'Demo Customer',email:'demo@example.test'};
test('uncertain retries reuse key and identical input',()=>{
 const pending=prepareSubmission(input,null,()=> 'first');
 assert.equal(prepareSubmission({...input},pending,()=> 'second'),pending);
 assert.throws(()=>prepareSubmission({...input,slotId:2},pending,()=> 'second'));
 assert.equal(prepareSubmission({...input,slotId:2},null,()=> 'second').key,'second');
});
test('contact validation accepts fictional data and rejects malformed fields',()=>{
 assert.deepEqual(contactErrors(input.name,input.email),{});
 assert.ok(contactErrors('','bad').name);
 assert.ok(contactErrors('Demo','bad').email);
 assert.ok(contactErrors('Demo','a@b@c.test').email);
});
