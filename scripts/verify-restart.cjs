const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {randomUUID}=require('node:crypto');
const {setTimeout:delay}=require('node:timers/promises');
const base='http://127.0.0.1:3001';
let server;
async function start(){
 server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3001'],{stdio:'ignore'});
 for(let i=0;i<60;i++){try{if((await fetch(base+'/api/services')).ok)return;}catch{}await delay(500);}
 throw Error('Server did not become ready');
}
async function stop(){if(!server||server.exitCode!==null)return;const exited=new Promise(resolve=>server.once('exit',resolve));server.kill();await exited;}
async function main(){
 if(new URL(process.env.DATABASE_URL||'').pathname!=='/fixora_test')throw Error('Dedicated test database required');
 await start();const {slots}=await (await fetch(base+'/api/slots')).json();
 const input={serviceId:'phone',slotId:slots[0].id,name:'Restart Demo',email:'restart@example.test'};
 const key=randomUUID();
 const response=await fetch(base+'/api/bookings',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(input)});
 assert.equal(response.status,201);const {booking}=await response.json();
 const headers={Authorization:'Bearer '+booking.privateToken};
 await stop();await start();
 const retrieved=await fetch(base+'/api/bookings/private',{headers});assert.equal(retrieved.status,200);assert.equal((await retrieved.json()).booking.id,booking.id);
 const cancelled=await fetch(base+'/api/bookings/cancel',{method:'POST',headers});assert.equal(cancelled.status,200);
 await stop();await start();const again=await fetch(base+'/api/bookings/private',{headers});assert.equal(again.status,200);assert.equal((await again.json()).booking.status,'CANCELLED');
 console.log('Booking and cancellation persisted across two application server restarts.');
}
main().catch(()=>{console.error('Restart persistence verification failed');process.exitCode=1;}).finally(stop);
