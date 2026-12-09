import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,epoch,timestamp} from '../engine/clock.mjs';
import {deliver,syncMail,readMail,unreadMail,moveMail,searchMail,resetCaseMail} from '../engine/mailbox.mjs';
import {cases} from '../content/cases.mjs';
test('clock rate and persistence',()=>{const c={};assert.equal(advance(c,60000),epoch+3600000);assert.equal(advance(c,-1),epoch+3600000);assert.equal(timestamp(JSON.parse(JSON.stringify(c))),timestamp(c))});
test('mail read, search, deduplication and recovery',()=>{const c={};const m={id:'a',from:'Supervisor',subject:'Notice',body:'Test'};deliver(c,m);deliver(c,m);assert.equal(unreadMail(c),1);assert.equal(searchMail(c,'inbox','super notice').length,1);readMail(c,'a');assert.equal(unreadMail(c),0);assert.ok(moveMail(c,'a','trash'));assert.equal(searchMail(c,'trash').length,1);assert.ok(moveMail(c,'a','inbox'));assert.equal(moveMail(c,'a','destroy'),false)});
test('legacy reports, attachments and reset',()=>{const d=cases[0],c={investigations:{[d.id]:{reports:[{conclusion:d.correct,action:'recover',evidence:d.support,outcome:'Test'}]}},readByCase:{[d.id]:1}};syncMail(c,cases);syncMail(c,cases);assert.equal(c.mailbox.length,3);assert.equal(c.mailbox.find(m=>m.id===d.id+':report:0').read,true);assert.ok(c.mailbox.find(m=>m.id===d.id+':report:0').attachment);resetCaseMail(c,d.id);assert.equal(c.mailbox.length,1)});
test('promotion recoverable without duplication',()=>{const c={investigations:Object.fromEntries(cases.slice(0,3).map(d=>[d.id,{reports:[{conclusion:d.correct,action:'file',evidence:d.support,outcome:'Test'}]}]))};syncMail(c,cases);const p=c.mailbox.find(m=>m.priority);assert.ok(p);moveMail(c,p.id,'trash');syncMail(c,cases);assert.equal(c.mailbox.filter(m=>m.priority).length,1);assert.equal(searchMail(c,'trash').length,1)});

test('reset withdraws invalid promotion and read status synchronizes',()=>{const c={investigations:Object.fromEntries(cases.slice(0,3).map(d=>[d.id,{reports:[{conclusion:d.correct,action:'file',evidence:d.support,outcome:'Test'}]}]))};syncMail(c,cases);const p=c.mailbox.find(m=>m.priority);readMail(c,p.id);assert.equal(c.promotions[0].read,true);delete c.investigations[cases[0].id];syncMail(c,cases);assert.equal(c.mailbox.some(m=>m.priority),false)});

test('an imported clock at the Date limit continues to render safely',()=>{
 const c={clock:8.64e15};
 advance(c,1000);
 assert.equal(c.clock,8.64e15);
 assert.match(timestamp(c),/^\+275760\.09\.13 00:00:00$/);
});

test('sync does not re-evaluate reports with existing mail',()=>{
 const d=cases[0];
 const report={conclusion:d.correct,action:'recover',evidence:d.support,outcome:'Saved outcome'};
 const c={investigations:{[d.id]:{reports:[report]}},readByCase:{}};
 syncMail(c,cases);
 const id=d.id+':report:0';
 readMail(c,id);
 moveMail(c,id,'archive');
 Object.defineProperty(report,'evidence',{get(){throw Error('already evaluated')}});
 syncMail(c,cases);
 const message=c.mailbox.find(item=>item.id===id);
 assert.equal(message.read,true);
 assert.equal(message.folder,'archive');
 assert.equal(c.mailbox.filter(item=>item.id===id).length,1);
});
