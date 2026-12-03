import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertSameOrigin } from '../../src/server/http/same-origin';
const request=(origin:string,host='127.0.0.1:3000',site='same-origin')=>new Request('http://localhost:3000/api/bookings',{method:'POST',headers:{Origin:origin,Host:host,'Sec-Fetch-Site':site}});
test('direct HTTP authority supports Next hostname normalization',()=>{assert.doesNotThrow(()=>assertSameOrigin(request('http://127.0.0.1:3000')));});
test('rejects foreign origins, cross-site fetch and malformed authority',()=>{
 assert.throws(()=>assertSameOrigin(request('https://example.test')));
 assert.throws(()=>assertSameOrigin(request('http://127.0.0.1:3000','127.0.0.1:3000','cross-site')));
 assert.throws(()=>assertSameOrigin(request('http://127.0.0.1:3000','evil.test@127.0.0.1:3000')));
 assert.throws(()=>assertSameOrigin(request('http://localhost:3000')));
});
test('non-browser direct clients can omit Origin',()=>assert.doesNotThrow(()=>assertSameOrigin(new Request('http://localhost:3000/api/bookings'))));
