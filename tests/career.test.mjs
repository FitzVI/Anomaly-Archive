import test from 'node:test';import assert from 'node:assert/strict';import {migrateCareer,stateFor,activeCaseId,accept,availableAssignments,statusFor,completedCount,unread,resetCase} from '../engine/career.mjs';import {trainingCase as a} from '../content/training-case.mjs';import {newInvestigation,submit} from '../engine/investigation.mjs';import {save,read} from '../engine/storage.mjs';
const b={...a,id:'test-second'};
test('legacy migration preserves reports drafts notes and read count',()=>{const old={id:a.id,reports:[{x:1}],discovered:['manifest'],draft:{evidence:['manifest']}};const c=migrateCareer({mode:'corrective',notes:'keep',investigation:old,readReports:1});assert.deepEqual(stateFor(c,a.id),old);assert.equal(unread(c,[a]),0);assert.equal(c.notes,'keep');assert.equal(migrateCareer(c),c)});
test('two cases have independent evidence reports and completion',()=>{const c=migrateCareer({mode:'permanent'});const x=accept(c,a);assert.equal(accept(c,b),null);x.discovered.push('routing');assert.ok(submit(a,x,c.mode,{conclusion:'error',action:'recover',evidence:['routing']}));const y=accept(c,b);assert.ok(!y.discovered.includes('routing'));assert.equal(statusFor(c,b.id),'active');assert.equal(completedCount(c,[a,b]),1);assert.equal(unread(c,[a,b]),1);assert.equal(accept(c,a),x);assert.ok(resetCase(c,a.id));assert.equal(stateFor(c,b.id),y)});
test('multiple cases survive storage roundtrip',()=>{const c=migrateCareer({mode:'corrective'});accept(c,a);c.investigations[b.id]=newInvestigation(b);c.investigations[b.id].draft.action='recover';c.notes='keep this note';c.promotions=[{from:0,to:1,accepted:true}];let raw;const storage=()=>({setItem:(k,v)=>raw=v,getItem:()=>raw});assert.ok(save(storage,c));const restored=migrateCareer(read(storage));assert.deepEqual(restored.investigations,c.investigations);assert.deepEqual(restored.promotions,c.promotions);assert.equal(restored.notes,c.notes);assert.equal(activeCaseId(restored),a.id);assert.equal(statusFor(restored,b.id),'queued');assert.equal(accept(restored,b),null);assert.ok(submit(a,stateFor(restored,a.id),restored.mode,{conclusion:'error',action:'recover',evidence:[]}));assert.equal(activeCaseId(restored),b.id);assert.equal(stateFor(restored,b.id).draft.action,'recover')});

test('locked cases cannot be accepted even with no active investigation',()=>{const c=migrateCareer({mode:'corrective'});assert.equal(accept(c,{...b,minClearance:1}),null);assert.equal(activeCaseId(c),null)});

test('available assignments respect prerequisites, clearance and the active investigation',()=>{
 const c=migrateCareer({mode:'corrective'});
 const followup={...b,prerequisite:a.id};
 const restricted={...b,id:'restricted',minClearance:1};
 const cases=[a,followup,restricted];
 assert.deepEqual(availableAssignments(c,cases),[a]);
 const state=accept(c,a);
 assert.deepEqual(availableAssignments(c,cases),[]);
 submit(a,state,c.mode,{conclusion:'error',action:'recover',evidence:[]});
 assert.deepEqual(availableAssignments(c,cases),[followup]);
 c.clearanceLevel=1;
 assert.deepEqual(availableAssignments(c,cases),[followup,restricted]);
});
