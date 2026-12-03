import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { getPool, closePool } from '../src/server/db';
const base='http://127.0.0.1:3000';
const keys: string[]=[];
function key(){const value=randomUUID();keys.push(value);return value;}
async function post(body:unknown,k:string,origin?:string){
 const response=await fetch(base+'/api/bookings',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':k,...(origin?{Origin:origin,'Sec-Fetch-Site':'same-origin'}:{})},body:JSON.stringify(body)});
 assert.equal(response.headers.get('cache-control'),'no-store');
 return {status:response.status,body:await response.json()};
}
async function main(){
 if(new URL(process.env.DATABASE_URL??'').pathname!=='/fixora_test')throw new Error('Dedicated test database required');
 const available=await (await fetch(base+'/api/slots')).json();
 const [a,b]=available.slots;
 const input={serviceId:'phone',slotId:a.id,name:'Demo Customer',email:'demo@example.test'};
 const firstKey=key(),secondKey=key();
 const both=await Promise.all([post({...input,pricePaise:1},firstKey,base),post({...input,serviceId:'laptop'},secondKey)]);
 assert.deepEqual(both.map(r=>r.status).sort(),[201,409]);
 const winner=both.findIndex(r=>r.status===201);
 const won=both[winner].body.booking;
 assert.equal(won.pricePaise,winner===0?29900:49900);
 assert.equal(won.durationMinutes,30);
 assert.equal(both[1-winner].body.error.code,'SLOT_UNAVAILABLE');
 const same=await post({...input,serviceId:winner===0?'phone':'laptop'},winner===0?firstKey:secondKey);
 assert.equal(same.status,200);assert.deepEqual(same.body.booking,won);assert.equal(same.body.replayed,true);
 const changed=await post({...input,name:'Different Customer'},winner===0?firstKey:secondKey);
 assert.equal(changed.status,409);assert.equal(changed.body.error.code,'IDEMPOTENCY_CONFLICT');
 const retryKey=key();
 const concurrent=await Promise.all([post({...input,slotId:b.id},retryKey),post({...input,slotId:b.id},retryKey)]);
 assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,201]);
 assert.deepEqual(concurrent[0].body.booking,concurrent[1].body.booking);
 const count=await getPool().query('SELECT count(*)::int AS n FROM bookings WHERE idempotency_key=ANY($1::text[])',[keys]);
 assert.equal(count.rows[0].n,2);
 const forbidden=await post(input,key(),'https://example.test');assert.equal(forbidden.status,403);
 const invalid=await post({...input,email:'bad'},key());assert.equal(invalid.status,400);
 const missing=await post({...input,slotId:2147483647},key());assert.equal(missing.status,409);
 const past=await getPool().query("INSERT INTO appointment_slots(starts_at,ends_at) VALUES(now()-interval '5 days',now()-interval '5 days'+interval '30 minutes') RETURNING id");
 try{const result=await post({...input,slotId:past.rows[0].id},key());assert.equal(result.status,409);}
 finally{await getPool().query('DELETE FROM appointment_slots WHERE id=$1',[past.rows[0].id]);}
 console.log('HTTP booking: one winner, conflict, authoritative fees, sequential and simultaneous retries, changed payload rejection, invalid and past slots verified.');
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Booking verification failed');process.exitCode=1;}).finally(async()=>{try{if(keys.length)await getPool().query('DELETE FROM bookings WHERE idempotency_key=ANY($1::text[])',[keys]);}finally{await closePool();}});
