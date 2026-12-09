import test from 'node:test';
import assert from 'node:assert/strict';
import {createCareer,createSaveSession,key} from '../engine/storage.mjs';

function sharedStorage(initial=null){
 let value=initial;
 return {
  getItem(name){assert.equal(name,key);return value},
  setItem(name,next){assert.equal(name,key);value=next}
 };
}

test('a stale tab cannot overwrite a newer career',async()=>{
 const storage=sharedStorage(JSON.stringify(createCareer('corrective')));
 const active=createSaveSession(()=>storage);
 const stale=createSaveSession(()=>storage);
 active.career.notes='newer progress';
 assert.equal(await active.write(active.career),'saved');
 assert.equal(await stale.write(stale.career),'conflict');
 assert.equal(JSON.parse(storage.getItem(key)).notes,'newer progress');
 active.career.notes='second save';
 assert.equal(await active.write(active.career),'saved');
 assert.equal(createSaveSession(()=>storage).career.notes,'second save');
});

test('simultaneous saves serialize and only one tab can write the same snapshot',async()=>{
 const storage=sharedStorage();
 let queue=Promise.resolve();
 const withLock=write=>{
  const next=queue.then(write);
  queue=next;
  return next;
 };
 const first=createSaveSession(()=>storage,withLock);
 const second=createSaveSession(()=>storage,withLock);
 const a={...createCareer('corrective'),notes:'first writer'};
 const b={...createCareer('permanent'),notes:'second writer'};
 assert.deepEqual(await Promise.all([first.write(a),second.write(b)]),['saved','conflict']);
 assert.equal(JSON.parse(storage.getItem(key)).notes,'first writer');
});

test('failed storage writes leave the expected snapshot intact for a retry',async()=>{
 const storage=sharedStorage();
 let blocked=true;
 const session=createSaveSession(()=>({
  getItem:storage.getItem,
  setItem(name,value){if(blocked)throw Error('quota');storage.setItem(name,value)}
 }));
 assert.equal(await session.write(createCareer('corrective')),'unavailable');
 blocked=false;
 assert.equal(await session.write(createCareer('corrective')),'saved');
});

test('an invalid preexisting save can be replaced without overwriting a concurrent repair',async()=>{
 const storage=sharedStorage('{');
 const first=createSaveSession(()=>storage);
 const second=createSaveSession(()=>storage);
 assert.equal(first.career,null);
 assert.equal(await first.write(createCareer('corrective')),'saved');
 assert.equal(await second.write(createCareer('permanent')),'conflict');
});
