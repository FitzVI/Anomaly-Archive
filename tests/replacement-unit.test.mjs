import test from 'node:test';
import assert from 'node:assert/strict';
import {cases} from '../content/cases.mjs';
import {replacementUnit as mission} from '../content/replacement-unit.mjs';
import {accept,resetCase} from '../engine/career.mjs';
import {discover,submit} from '../engine/investigation.mjs';
import {evaluate} from '../engine/feedback.mjs';
import {caseMailNotices,mailAttachments,moveMail,readMail,syncMail} from '../engine/mailbox.mjs';
import {visibleCases,eligible} from '../engine/progression.mjs';
import {exportCareer,importCareer} from '../engine/portable-save.mjs';

const career=()=>({mode:'corrective',investigations:{},readByCase:{}});
const finishFirst=c=>{
 const state=accept(c,cases[0]);
 submit(cases[0],state,c.mode,{conclusion:'unknown',action:'refer',evidence:[]});
};

test('Mission 02 unlocks after the first report and stays accessible if training is reset',()=>{
 const c=career();
 assert.ok(!visibleCases(c,cases).some(item=>item.id===mission.id));
 assert.equal(accept(c,mission),null);
 finishFirst(c);
 assert.ok(visibleCases(c,cases).some(item=>item.id===mission.id));
 assert.ok(accept(c,mission));
 resetCase(c,'training-001');
 assert.ok(visibleCases(c,cases).some(item=>item.id===mission.id));
 const state=c.investigations[mission.id];
 submit(mission,state,c.mode,{conclusion:'unknown',action:'refer',evidence:[]});
 finishFirst(c);
 const fixture=cases[1];
 submit(fixture,accept(c,fixture),c.mode,{conclusion:'unknown',action:'file',evidence:[]});
 assert.equal(eligible(c,cases),false);
});

test('either evidence lead enables the request and delivers the queue attachment once',()=>{
 for(const [lead,source] of [['installation-photo','mail'],['registry-spare','search']]){
  const c=career();
  finishFirst(c);
  const state=accept(c,mission);
  syncMail(c,cases);
  assert.equal(c.mailbox.filter(m=>m.id.endsWith(':reopening-request')).length,1);
  assert.equal(discover(mission,state,'swap-handoff','request'),false);
  assert.ok(discover(mission,state,lead,source));
  assert.ok(discover(mission,state,'swap-handoff','request'));
  assert.ok(discover(mission,state,'swap-handoff','request'));
  assert.equal(state.discovered.filter(id=>id==='retest').length,1);
  syncMail(c,cases);
  syncMail(c,cases);
  const replies=c.mailbox.filter(m=>m.id.endsWith(':request:swap-handoff'));
  assert.equal(replies.length,1);
  assert.equal(replies[0].attachment.id,'retest');
  assert.deepEqual(importCareer(exportCareer(c)),{...c,schemaVersion:1,notes:''});
 }
});

test('the report requires evidence for both claims',()=>{
 const report={conclusion:'replacement',action:'hold'};
 assert.equal(evaluate(mission,{...report,evidence:['installation-photo','swap-handoff']}).evidence,'Partial');
 assert.equal(evaluate(mission,{...report,evidence:['worksheet','retest']}).evidence,'Partial');
 assert.equal(evaluate(mission,{...report,evidence:['swap-handoff','retest']}).evidence,'Sufficient');
});

test('previously delivered mail resolves both photographic records without changing the saved messages',()=>{
 const photo=mailAttachments({attachment:{id:'installation-photo',title:'Old transcription'}},mission);
 assert.equal(photo[0].format,'photo');
 assert.equal(photo[0].media.path,'assets/mission-02/technician-nameplate.webp');

 const reply={attachment:{id:'retest',title:'Retest queue entry'}};
 const [queue,still]=mailAttachments(reply,mission);
 assert.equal(queue.id,'retest');
 assert.equal(still.media.path,'assets/mission-02/bay-e2-cctv.webp');
 assert.deepEqual(reply.attachment,{id:'retest',title:'Retest queue entry'});

 const c=career();
 finishFirst(c);
 const state=accept(c,mission);
 assert.equal(discover(mission,state,still.id,'mail'),false);
 assert.ok(discover(mission,state,'installation-photo','mail'));
 assert.ok(discover(mission,state,'swap-handoff','request'));
 assert.ok(discover(mission,state,still.id,'mail'));
 assert.equal(evaluate(mission,{conclusion:'replacement',action:'hold',evidence:[still.id,'worksheet']}).evidence,'Partial');
 assert.ok(importCareer(exportCareer(c)).investigations[mission.id].discovered.includes(still.id));
});

test('previously delivered reopening mail gets revised copy and retains its history',()=>{
 const c=career();
 finishFirst(c);
 accept(c,mission);
 const id=mission.id+':reopening-request';
 syncMail(c,cases);
 const original=readMail(c,id);
 moveMail(c,id,'archive');
 original.body='Previously delivered reopening request.';
 const saved=importCareer(exportCareer(c));
 const updated=syncMail(saved,cases).filter(message=>message.id===id);
 assert.deepEqual(updated,[{...original,body:mission.openingMail[0].body}]);
 assert.equal(updated[0].folder,'archive');
 assert.equal(updated[0].read,true);
});

test('key unread case messages surface in the investigation, including existing saves',()=>{
 const c=career();
 finishFirst(c);
 const state=accept(c,mission);
 syncMail(c,cases);
 const opening=mission.id+':reopening-request';
 const reply=mission.id+':request:swap-handoff';
 assert.deepEqual(caseMailNotices(c,mission).map(item=>item.id),[opening]);
 readMail(c,opening);
 assert.deepEqual(caseMailNotices(c,mission),[]);
 discover(mission,state,'installation-photo','mail');
 discover(mission,state,'swap-handoff','request');
 syncMail(c,cases);
 const restored=importCareer(exportCareer(c));
 assert.deepEqual(caseMailNotices(restored,mission).map(item=>item.id),[reply]);
 moveMail(restored,reply,'archive');
 assert.deepEqual(caseMailNotices(restored,mission),[]);
});
