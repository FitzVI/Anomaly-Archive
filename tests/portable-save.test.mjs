import test from 'node:test';
import assert from 'node:assert/strict';
import {exportCareer,importCareer} from '../engine/portable-save.mjs';
import {newInvestigation,submit} from '../engine/investigation.mjs';
import {syncMail} from '../engine/mailbox.mjs';
import {cases} from '../content/cases.mjs';
import {evaluate} from '../engine/feedback.mjs';
test('portable round trip preserves drafts, reports, notes and archived mail',()=>{
 const d=cases[0],s=newInvestigation(d);
 submit(d,s,'corrective',{conclusion:'unknown',action:'refer',evidence:[]});
 s.draft={conclusion:'error',action:'recover',evidence:['manifest']};
 const c={mode:'corrective',schemaVersion:1,notes:'private',investigations:{[d.id]:s},readByCase:{},clearanceLevel:0};
 syncMail(c,cases);c.mailbox[0].folder='archive';c.mailbox[0].read=true;
 assert.deepEqual(importCareer(exportCareer(c)),c);
});
test('legacy raw save migrates without losing investigation',()=>{
 const s=newInvestigation(cases[0]);const c=importCareer(JSON.stringify({mode:'permanent',investigation:s,readReports:0}));
 assert.deepEqual(c.investigations[s.id],s);assert.equal(c.investigation,undefined);
});
test('malformed, future and unsafe saves fail closed',()=>{
 for(const x of ['{',JSON.stringify({format:'anomaly-archives-career',version:2}),JSON.stringify({mode:'permanent',investigations:[]}), '{"mode":"corrective","investigations":{"__proto__":{}}}',JSON.stringify({mode:'corrective',mailbox:[{}]}),JSON.stringify({mode:'corrective',clock:1e20})])assert.throws(()=>importCareer(x));
});
test('arbitrary case evaluation has no theft or training ID dependency',()=>{
 const c={id:'example',correct:'yes',support:['a'],evidence:[{id:'a'},{id:'b'}],evaluation:{contradictions:{no:['a']},inconclusive:'uncertain'}};
 assert.equal(evaluate(c,{conclusion:'no',evidence:['a','a','unknown']}).evidence,'Contradicts selected conclusion');
 assert.equal(evaluate(c,{conclusion:'yes',evidence:['a','a','unknown']}).relevance,'Relevant records attached (1)');
 assert.equal(evaluate(c,{conclusion:'uncertain',evidence:['b']}).fact,'Inconclusive');
});

test('unavailable investigation cannot block an imported career',()=>{
 const s=newInvestigation(cases[0]);s.id='unavailable-case';
 for(const career of [{mode:'corrective',investigation:s},{mode:'corrective',investigations:{[s.id]:s}}])assert.throws(()=>importCareer(JSON.stringify(career)),/unavailable/);
});

test('rejects saves that would strand an active case or unsubmitable report',()=>{
 const restricted=newInvestigation(cases[3]);
 assert.throws(()=>importCareer(exportCareer({mode:'corrective',investigation:restricted})),/clearance/);
 assert.deepEqual(importCareer(exportCareer({mode:'corrective',clearanceLevel:1,investigation:restricted})).investigations[restricted.id],restricted);
 const state=newInvestigation(cases[0]);
 const career={mode:'corrective',investigation:state};
 state.draft.evidence=['receipt'];
 assert.throws(()=>importCareer(exportCareer(career)),/report draft/);
 state.draft.evidence=[];
 state.draft.action='retired-action';
 assert.throws(()=>importCareer(exportCareer(career)),/report draft/);
 state.draft.action='';
 state.discovered.push('retired-evidence');
 assert.throws(()=>importCareer(exportCareer(career)),/discovered evidence/);
 state.discovered.pop();
 state.reports.push({conclusion:'retired-finding',action:'recover',evidence:[],outcome:'old result'});
 assert.throws(()=>importCareer(exportCareer(career)),/submitted report/);
});

test('limits portable saves by UTF-8 bytes',()=>{
 assert.throws(()=>importCareer(exportCareer({mode:'corrective',notes:'é'.repeat(1_000_000)})),/too large/);
});

test('existing fixture review text and zero-evidence rules are preserved',()=>{
 const d=cases[1];
 const response='Review the available records before drawing a definitive conclusion.';
 assert.deepEqual(evaluate(d,{conclusion:'unknown',evidence:[]}),{
  fact:'Inconclusive',relevance:'No records attached',evidence:'Not sufficient to establish this conclusion',response
 });
 assert.equal(evaluate(d,{conclusion:'verified',evidence:[]}).response,response);
 assert.equal(evaluate({...d,evaluation:{minimumSupport:0}},{conclusion:'verified',evidence:[]}).evidence,'Sufficient');
});
