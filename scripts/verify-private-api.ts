import assert from 'node:assert/strict';
import { randomUUID,randomBytes } from 'node:crypto';
import { getPool,closePool } from '../src/server/db';
const base='http://127.0.0.1:3000';
const keys:string[]=[];
async function create(slotId:number){
 const key=randomUUID();keys.push(key);
 const body={serviceId:'phone',slotId,name:'Demo Customer',email:'demo@example.test'};
 const response=await fetch(base+'/api/bookings',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(body)});
 assert.equal(response.status,201);
 return {receipt:(await response.json()).booking,key,body};
}
async function access(token:string|null,cancel=false,origin?:string){
 const headers:Record<string,string>={};
 if(token!==null)headers.Authorization='Bearer '+token;
 if(origin)headers.Origin=origin;
 const response=await fetch(base+(cancel?'/api/bookings/cancel':'/api/bookings/private'),{method:cancel?'POST':'GET',headers});
 assert.equal(response.headers.get('cache-control'),'private, no-store');
 return {status:response.status,body:await response.json()};
}
async function main(){
 if(new URL(process.env.DATABASE_URL??'').pathname!=='/fixora_test')throw new Error('Dedicated test database required');
 const available=await(await fetch(base+'/api/slots')).json();
 const [a,b]=available.slots;
 const first=await create(a.id);
 const token=first.receipt.privateToken;
 const got=await access(token);
 assert.equal(got.status,200);assert.equal(got.body.booking.status,'CONFIRMED');assert.equal(got.body.booking.name,'Demo Customer');
 assert.equal(got.body.booking.email,'demo@example.test');assert.equal(got.body.booking.canCancel,true);
 assert.ok(!('privateToken' in got.body.booking));assert.ok(!('requestHash' in got.body.booking));
 const missing=await access(null);const wrong=await access(randomBytes(32).toString('base64url'));const byId=await access(first.receipt.id);
 assert.equal(missing.status,404);assert.deepEqual(wrong,missing);assert.deepEqual(byId,missing);
 assert.equal((await access(null,true)).status,404);
 assert.equal((await access(token,true,'https://example.test')).status,403);
 const cancelled=await Promise.all([access(token,true,base),access(token,true,base)]);
 for(const item of cancelled){assert.equal(item.status,200);assert.equal(item.body.booking.status,'CANCELLED');assert.equal(item.body.booking.canCancel,false);}
 assert.equal(cancelled[0].body.booking.cancelledAt,cancelled[1].body.booking.cancelledAt);
 const reread=await access(token);assert.equal(reread.body.booking.status,'CANCELLED');
 const open=await(await fetch(base+'/api/slots')).json();assert.ok(open.slots.some((s:{id:number})=>s.id===a.id));
 const rebook=await create(a.id);assert.notEqual(rebook.receipt.id,first.receipt.id);
 await access(token,true);assert.equal((await access(rebook.receipt.privateToken)).body.booking.status,'CONFIRMED');
 const replay=await fetch(base+'/api/bookings',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':first.key},body:JSON.stringify(first.body)});
 assert.equal(replay.status,200);assert.equal((await replay.json()).booking.status,'CANCELLED');
 // Simulate the passage of time using a dedicated fixture slot and restore its timestamps.
 const past=await create(b.id);
 const original=await getPool().query('SELECT starts_at,ends_at FROM appointment_slots WHERE id=$1',[b.id]);
 try{
   await getPool().query("UPDATE appointment_slots SET starts_at=now()-interval '10 days',ends_at=now()-interval '10 days'+interval '30 minutes' WHERE id=$1",[b.id]);
   assert.equal((await access(past.receipt.privateToken)).body.booking.canCancel,false);
   assert.equal((await access(past.receipt.privateToken,true)).status,409);
 }finally{await getPool().query('UPDATE appointment_slots SET starts_at=$1,ends_at=$2 WHERE id=$3',[original.rows[0].starts_at,original.rows[0].ends_at,b.id]);}
 console.log('Private HTTP APIs: authorized retrieval, missing/wrong/ID rejection, origin checks, repeated cancellation, rebooking, cancelled replay and past cancellation verified.');
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Private API verification failed');process.exitCode=1;}).finally(async()=>{try{if(keys.length)await getPool().query('DELETE FROM bookings WHERE idempotency_key=ANY($1::text[])',[keys]);}finally{await closePool();}});
