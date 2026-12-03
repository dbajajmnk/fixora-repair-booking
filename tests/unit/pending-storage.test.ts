import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPending,savePending,clearPending,PENDING_KEY } from '../../src/lib/pending-storage';
import type { PendingSubmission } from '../../src/lib/submission';
function storage(){const data=new Map<string,string>();return {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);},removeItem:(k:string)=>{data.delete(k);}};}
const submission:PendingSubmission={key:'550e8400-e29b-41d4-a716-446655440000',input:{serviceId:'phone',slotId:1,name:'Demo Customer',email:'demo@example.test'}};
test('pending request survives reload and retains exact key and payload',()=>{
 const s=storage();assert.equal(readPending(s),null);savePending(s,submission);assert.deepEqual(readPending(s),submission);clearPending(s);assert.equal(readPending(s),null);
});
test('corrupted or invalid saved request fails closed',()=>{
 const s=storage();s.setItem(PENDING_KEY,'broken');assert.throws(()=>readPending(s));s.setItem(PENDING_KEY,JSON.stringify({...submission,key:'bad'}));assert.throws(()=>readPending(s));s.setItem(PENDING_KEY,JSON.stringify({...submission,input:{...submission.input,email:'bad'}}));assert.throws(()=>readPending(s));
});
