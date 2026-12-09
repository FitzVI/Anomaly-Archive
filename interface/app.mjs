
'use strict';
import {exportCareer,importCareer,maxSaveBytes} from '../engine/portable-save.mjs?v=mission-02';
import {read,save,createCareer} from '../engine/storage.mjs';
import {mountDirectory} from './directory.mjs?v=mission-02';
import {mountInvestigation} from './investigation.mjs?v=mission-02';
import {discover} from '../engine/investigation.mjs?v=mission-02';
import {migrateCareer,stateFor,activeCaseId,statusFor,completedCount,unread,resetCase} from '../engine/career.mjs?v=mission-02';
import {cases} from '../content/cases.mjs?v=mission-02';
import {levels,rank,visibleCases,offer,acceptPromotion} from '../engine/progression.mjs?v=mission-02';
import {advance,timestamp,initClock} from '../engine/clock.mjs?v=skeleton-2';
import {syncMail,unreadMail,resetCaseMail} from '../engine/mailbox.mjs?v=mission-02';
import {mountMailbox} from './mailbox.mjs?v=mission-02';
let lastTick=null;
function tick(){const now=performance.now();if(career&&!$('terminal').hidden&&!document.hidden){if(lastTick!==null)advance(career,Math.min(now-lastTick,2000));lastTick=now;$('terminal-clock').textContent=timestamp(career)}else lastTick=null}
setInterval(tick,1000);
setInterval(()=>{if(career&&!$('terminal').hidden&&!document.hidden)save(storage,career)},5000);
document.addEventListener('visibilitychange',()=>{lastTick=null;if(career)save(storage,career)});
window.addEventListener('pagehide',()=>{if(career)save(storage,career)});
const storage=()=>window.localStorage;
const $=id=>document.getElementById(id);
let career=null;
function show(id){for(const name of ['home','setup','terminal','info'])$(name).hidden=name!==id;const heading=$(id).querySelector('h1,h2');heading.tabIndex=-1;heading.focus();$('resume').disabled=!career;$('export-career').disabled=!career;$('status').textContent=''}
function updateProfile(){const l=levels[rank(career)];$('terminal-heading').textContent=l.name;$('terminal-clearance').textContent='CLEARANCE / '+l.clearance.toUpperCase();$('terminal-position').textContent='EMPLOYEE / '+l.name.toUpperCase();$('profile-department').textContent=l.name;$('profile-clearance').textContent=l.clearance}
function enter(){initClock(career);syncMail(career,cases);lastTick=null;updateProfile();show('terminal');tick();panel('overview');updateUnread();$('notes').value=typeof career.notes==='string'?career.notes:'';$('notes-status').textContent='';$('career-mode').textContent='Consequence mode: '+(career.mode==='permanent'?'Permanent':'Corrective')}
career=read(storage);if(career)migrateCareer(career);$('resume').disabled=!career;$('export-career').disabled=!career;
$('new').onclick=()=>{if(career&&!confirm('Replace the existing prototype career?'))return;show('setup')};
$('resume').onclick=()=>{if(career)enter()};
$('about').onclick=()=>show('info');
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{if(!$('terminal').hidden&&$('notes').value!==(career.notes||'')&&!confirm('Return without saving your notes?'))return;if(career)save(storage,career);lastTick=null;show('home')});
$('start').onclick=()=>{const next=migrateCareer(createCareer(document.querySelector('input[name=mode]:checked').value));career=next;const saved=save(storage,next);enter();if(!saved)$('status').textContent='Local storage unavailable. Career will not persist after closing this page.'};
function persist(){tick();syncMail(career,cases);updateUnread();if(!save(storage,career))$('status').textContent='Storage unavailable. Changes retained for this session only.'}
function updateUnread(){const n=unreadMail(career);document.querySelector('[data-panel="communications"]').textContent='Communications'+(n?' ('+n+')':'')}
let selectedArchive=null;
function refreshCase(){try{const root=$('case-root'),archive=$('archive-root');root.replaceChildren();archive.replaceChildren();$('archive-case').replaceChildren();$('reset-training').disabled=rank(career)>0||!stateFor(career,'training-001');const open=d=>{selectedArchive=d.id;panel('archives')};const active=activeCaseId(career);if(active){const note=document.createElement('p');note.textContent='Other assignments unlock after you submit the active investigation report.';root.append(note)}for(const [key,label] of [['available','Available assignments'],['active','Active investigation'],['completed','Completed investigations']]){if(key==='available'&&active)continue;const section=document.createElement('div');section.className='record';const h=document.createElement('h4');h.textContent=label;section.append(h);const matches=visibleCases(career,cases).filter(d=>statusFor(career,d.id)===key);if(key==='available')matches.sort((a,b)=>Number(Boolean(b.prerequisite))-Number(Boolean(a.prerequisite)));if(!matches.length){const p=document.createElement('p');p.textContent='None';section.append(p)}for(const d of matches){if(key==='completed'){const b=document.createElement('button');b.textContent=d.title+' — review in archives';b.onclick=()=>open(d);section.append(b)}else{const holder=document.createElement('div');section.append(holder);mountInvestigation(holder,career,persist,()=>{if(statusFor(career,d.id)==='completed')open(d);else refreshCase()},d)}}root.append(section)}const done=visibleCases(career,cases).filter(d=>statusFor(career,d.id)==='completed');$('completed-count').textContent=completedCount(career,cases);for(const d of done){const b=document.createElement('button');b.textContent=d.title+' — open record';b.onclick=()=>open(d);archive.append(b)}if(!done.length)archive.textContent='No completed investigations.';const selected=done.find(d=>d.id===selectedArchive)||done[0];if(selected&&document.querySelector('[data-panel="archives"]').getAttribute('aria-current')==='page')mountInvestigation($('archive-case'),career,persist,refreshCase,selected);updateUnread()}catch(error){$('case-root').textContent='Assignment workspace failed to initialize: '+error.message}}
function messages(){syncMail(career,cases);mountMailbox($('report-messages'),career,persist,()=>{if(!acceptPromotion(career,cases))return false;updateProfile();return true},(caseId,recordId)=>{
 const definition=visibleCases(career,cases).find(item=>item.id===caseId);
 const state=stateFor(career,caseId);
 if(!definition||!state||statusFor(career,caseId)==='queued'||!discover(definition,state,recordId,'mail'))return false;
 persist();
 return true;
 });updateUnread()}
function panel(name){document.querySelectorAll('[data-view]').forEach(v=>v.hidden=v.dataset.view!==name);document.querySelectorAll('[data-panel]').forEach(b=>{if(b.dataset.panel===name)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});if(name==='database')mountDirectory($('directory-root'),career,persist);if(name==='communications')messages();if(['assignments','archives','profile'].includes(name))refreshCase()}document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel));$('save-notes').onclick=()=>{career.notes=$('notes').value;if(save(storage,career)){$('notes-status').textContent='Notes saved on this device.'}else{$('notes-status').textContent='Storage unavailable. Notes retained for this session only.'}};
$('reset-training').onclick=()=>{if(!confirm('Reset training investigation? All training evidence, reports and evaluations will be removed. Your career mode and notebook will be preserved.'))return;if(rank(career)===0&&resetCase(career,'training-001')){resetCaseMail(career,'training-001');persist();$('directory-root').replaceChildren();refreshCase();messages();panel('assignments')}};

$('export-career').onclick=()=>{
 if(!career)return;
 const file=new Blob([exportCareer(career)],{type:'application/json'});
 if(file.size>maxSaveBytes){$('status').textContent='This career is too large to export as an importable save.';return}
 $('status').textContent='';
 const url=URL.createObjectURL(file);
 const a=document.createElement('a');a.href=url;a.download='anomaly-archives-career.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
};
$('import-career').onclick=()=>$('career-file').click();
$('career-file').onchange=async()=>{
 const input=$('career-file'),file=input.files[0];input.value='';if(!file)return;
 try{
  if(file.size>maxSaveBytes)throw Error('Save is too large.');
  const next=importCareer(await file.text());
  if(career&&!confirm('Replace this device’s current career? Export it first if you want to keep it.'))return;
  if(!save(storage,next))throw Error('Local storage unavailable; current career was not replaced.');
  career=next;selectedArchive=null;show('home');$('status').textContent='Career imported. Select Continue.';
 }catch(error){$('status').textContent='Import failed: '+error.message}
};
