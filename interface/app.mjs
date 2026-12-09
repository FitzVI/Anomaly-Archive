import {exportCareer,importCareer,maxSaveBytes} from '../engine/portable-save.mjs?v=mission-mail';
import {createCareer,createSaveSession,key} from '../engine/storage.mjs?v=maintenance-1';
import {mountDirectory} from './directory.mjs?v=mission-mail';
import {mountInvestigation} from './investigation.mjs?v=mission-mail';
import {discover} from '../engine/investigation.mjs?v=mission-02';
import {migrateCareer,stateFor,activeCaseId,availableAssignments,statusFor,completedCount,resetCase} from '../engine/career.mjs?v=assignment-count';
import {cases} from '../content/cases.mjs?v=mission-mail';
import {levels,rank,visibleCases,acceptPromotion} from '../engine/progression.mjs?v=mission-02';
import {advance,timestamp,initClock} from '../engine/clock.mjs?v=skeleton-2';
import {syncMail,unreadMail,resetCaseMail} from '../engine/mailbox.mjs?v=mission-mail';
import {mountMailbox} from './mailbox.mjs?v=mission-mail';

const $ = id => document.getElementById(id);
const saveSession = createSaveSession(
 () => window.localStorage,
 write => navigator.locks ? navigator.locks.request(key,write) : write()
);
const saveConflict = 'Another tab saved a newer career. Export any progress you want to keep from this tab before refreshing.';
let career = saveSession.career ? migrateCareer(saveSession.career) : null;
let selectedArchive = null;
let lastTick = null;
let replacingCareer = false;

function show(id){
 for(const name of ['home','setup','terminal','info'])$(name).hidden=name!==id;
 const heading=$(id).querySelector('h1,h2');
 heading.tabIndex=-1;
 heading.focus();
 updateMenu();
 $('status').textContent='';
}

function updateMenu(){
 $('resume').disabled=!career||replacingCareer;
 $('export-career').disabled=!career||replacingCareer;
 for(const id of ['new','start','import-career','about'])$(id).disabled=replacingCareer;
}

function updateProfile(){
 const level=levels[rank(career)];
 $('terminal-heading').textContent=level.name;
 $('terminal-clearance').textContent='CLEARANCE / '+level.clearance.toUpperCase();
 $('profile-department').textContent=level.name;
 $('profile-clearance').textContent=level.clearance;
 $('completed-count').textContent=completedCount(career,cases);
 $('reset-training').disabled=rank(career)>0||!stateFor(career,'training-001');
}

function enter(){
 initClock(career);
 syncMail(career,cases);
 lastTick=null;
 updateProfile();
 show('terminal');
 tick();
 panel('overview');
 updateNavigationCounts();
 $('notes').value=career.notes;
 $('notes-status').textContent='';
 $('career-mode').textContent='Consequence mode: '+(career.mode==='permanent'?'Permanent':'Corrective');
}

function tick(){
 if(!career||$('terminal').hidden||document.hidden){
  lastTick=null;
  return;
 }
 const now=performance.now();
 if(lastTick!==null)advance(career,Math.min(now-lastTick,2000));
 lastTick=now;
 $('terminal-clock').textContent=timestamp(career);
}

async function saveCurrentCareer(){
 const result=await saveSession.write(career);
 $('save-status').textContent=result==='conflict'?saveConflict:
  result==='unavailable'?'Storage unavailable. Changes retained for this session only.':'';
 return result;
}

function persist(){
 tick();
 syncMail(career,cases);
 updateNavigationCounts();
 return saveCurrentCareer();
}

function updateNavigationCounts(){
 const counts=[
  ['assignments','Assignments',availableAssignments(career,cases).length],
  ['communications','Communications',unreadMail(career)]
 ];
 for(const [panel,label,count] of counts){
  document.querySelector('[data-panel="'+panel+'"]').textContent=label+(count?' ('+count+')':'');
 }
}

function openMail(messageId){
 panel('communications',messageId);
}

function openArchive(caseId){
 selectedArchive=caseId;
 panel('archives');
}

function archiveButton(parent,definition,label){
 const button=document.createElement('button');
 button.textContent=definition.title+label;
 button.onclick=()=>openArchive(definition.id);
 parent.append(button);
}

function renderAssignments(){
 const root=$('case-root');
 root.replaceChildren();
 const active=activeCaseId(career);
 if(active){
  const note=document.createElement('p');
  note.textContent='Other assignments unlock after you submit the active investigation report.';
  root.append(note);
 }
 const definitions=visibleCases(career,cases);
 for(const [status,label] of [['available','Available assignments'],['active','Active investigation'],['completed','Completed investigations']]){
  if(status==='available'&&active)continue;
  const section=document.createElement('div');
  section.className='record';
  const heading=document.createElement('h4');
  heading.textContent=label;
  section.append(heading);
  const matches=status==='available'?availableAssignments(career,cases):definitions.filter(definition=>statusFor(career,definition.id)===status);
  if(status==='available')matches.sort((a,b)=>Number(Boolean(b.prerequisite))-Number(Boolean(a.prerequisite)));
  if(!matches.length){
   const empty=document.createElement('p');
   empty.textContent='None';
   section.append(empty);
  }
  for(const definition of matches){
   if(status==='completed'){
    archiveButton(section,definition,' — review in archives');
    continue;
   }
   const holder=document.createElement('div');
   section.append(holder);
   mountInvestigation(holder,career,persist,()=>{
    if(statusFor(career,definition.id)==='completed')openArchive(definition.id);
    else renderAssignments();
   },definition,openMail);
  }
  root.append(section);
 }
}

function renderArchive(){
 const list=$('archive-root');
 const record=$('archive-case');
 list.replaceChildren();
 record.replaceChildren();
 const completed=visibleCases(career,cases).filter(definition=>statusFor(career,definition.id)==='completed');
 if(!completed.length){
  list.textContent='No completed investigations.';
  return;
 }
 for(const definition of completed)archiveButton(list,definition,' — open record');
 const selected=completed.find(definition=>definition.id===selectedArchive)||completed[0];
 mountInvestigation(record,career,persist,renderArchive,selected,openMail);
}

function messages(messageId){
 syncMail(career,cases);
 mountMailbox($('report-messages'),career,persist,()=>{
  if(!acceptPromotion(career,cases))return false;
  updateProfile();
  return true;
 },(caseId,recordId)=>{
  const definition=visibleCases(career,cases).find(item=>item.id===caseId);
  const state=stateFor(career,caseId);
  if(!definition||!state||statusFor(career,caseId)==='queued'||!discover(definition,state,recordId,'mail'))return false;
  persist();
  return true;
 },caseId=>visibleCases(career,cases).find(item=>item.id===caseId),messageId);
 updateNavigationCounts();
}

function panel(name,messageId){
 for(const view of document.querySelectorAll('[data-view]'))view.hidden=view.dataset.view!==name;
 for(const button of document.querySelectorAll('[data-panel]')){
  if(button.dataset.panel===name)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 }
 if(name==='database')mountDirectory($('directory-root'),career,persist);
 if(name==='communications')messages(messageId);
 if(name==='profile')updateProfile();
 if(name==='assignments'){
  try{renderAssignments()}catch(error){$('case-root').textContent='Assignment workspace failed to initialize: '+error.message}
 }
 if(name==='archives')renderArchive();
}

async function installCareer(next){
 const result=await saveSession.write(next);
 if(result!=='conflict'){
  career=next;
  selectedArchive=null;
 }
 return result;
}

updateMenu();
setInterval(tick,1000);
setInterval(()=>{
 if(career&&!$('terminal').hidden&&!document.hidden)void saveCurrentCareer();
},5000);
document.addEventListener('visibilitychange',()=>{
 lastTick=null;
 if(document.hidden&&career&&!$('terminal').hidden)void saveCurrentCareer();
});

$('new').onclick=()=>{
 if(career&&!confirm('Replace the existing prototype career?'))return;
 show('setup');
};
$('resume').onclick=()=>{if(career)enter()};
$('about').onclick=()=>show('info');
for(const button of document.querySelectorAll('[data-back]')){
 button.onclick=async()=>{
  if(replacingCareer)return;
  if(!$('terminal').hidden){
   if($('notes').value!==career.notes&&!confirm('Return without saving your notes?'))return;
   await saveCurrentCareer();
  }
  lastTick=null;
  closeCommands();
  show('home');
 };
}
$('start').onclick=async()=>{
 replacingCareer=true;
 updateMenu();
 const result=await installCareer(migrateCareer(createCareer(document.querySelector('input[name=mode]:checked').value)));
 replacingCareer=false;
 if(result==='conflict'){
  show('home');
  $('save-status').textContent=saveConflict;
  return;
 }
 enter();
 $('save-status').textContent=result==='unavailable'?'Local storage unavailable. Career will not persist after closing this page.':'';
};

const commands=$('terminal-commands');
const drawer=$('terminal-drawer');
const navigation=$('terminal-nav');
const phoneLayout=window.matchMedia('(max-width: 600px)');

function closeCommands(){
 if(!drawer.open)return;
 drawer.close();
 commands.setAttribute('aria-expanded','false');
}

function placeTerminalNavigation(){
 if(phoneLayout.matches){
  drawer.append(navigation);
 }else{
  closeCommands();
  $('terminal-navigation').append(navigation);
 }
}

placeTerminalNavigation();
phoneLayout.addEventListener('change',placeTerminalNavigation);
commands.onclick=()=>{
 if(!phoneLayout.matches||drawer.open)return;
 drawer.showModal();
 commands.setAttribute('aria-expanded','true');
};
$('close-terminal-drawer').onclick=closeCommands;
drawer.addEventListener('cancel',event=>{
 event.preventDefault();
 closeCommands();
});
drawer.addEventListener('click',event=>{
 if(event.target!==drawer)return;
 const bounds=drawer.getBoundingClientRect();
 if(event.clientX<bounds.left||event.clientX>bounds.right||
    event.clientY<bounds.top||event.clientY>bounds.bottom)closeCommands();
});
for(const button of document.querySelectorAll('[data-panel]')){
 button.onclick=()=>{
  panel(button.dataset.panel);
  closeCommands();
 };
}
$('save-notes').onclick=async()=>{
 career.notes=$('notes').value;
 const result=await saveCurrentCareer();
 $('notes-status').textContent=result==='saved'?'Notes saved on this device.':
  result==='conflict'?'Notes are still in this tab.': 'Storage unavailable. Notes retained for this session only.';
};
$('reset-training').onclick=()=>{
 if(!confirm('Reset training investigation? All training evidence, reports and evaluations will be removed. Your career mode and notebook will be preserved.'))return;
 if(rank(career)===0&&resetCase(career,'training-001')){
  resetCaseMail(career,'training-001');
  persist();
  $('directory-root').replaceChildren();
  panel('assignments');
 }
};

$('export-career').onclick=()=>{
 if(!career)return;
 const file=new Blob([exportCareer(career)],{type:'application/json'});
 if(file.size>maxSaveBytes){
  $('status').textContent='This career is too large to export as an importable save.';
  return;
 }
 $('status').textContent='';
 const url=URL.createObjectURL(file);
 const link=document.createElement('a');
 link.href=url;
 link.download='anomaly-archives-career.json';
 document.body.append(link);
 link.click();
 link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),10000);
};
$('import-career').onclick=()=>$('career-file').click();
$('career-file').onchange=async()=>{
 const input=$('career-file');
 const file=input.files[0];
 input.value='';
 if(!file||replacingCareer)return;
 replacingCareer=true;
 updateMenu();
 try{
  if(file.size>maxSaveBytes)throw Error('Save is too large.');
  const next=importCareer(await file.text());
  if(career&&!confirm('Replace this device’s current career? Export it first if you want to keep it.'))return;
  const result=await saveSession.write(next);
  if(result==='conflict')throw Error(saveConflict);
  if(result!=='saved')throw Error('Local storage unavailable; current career was not replaced.');
  career=next;
  selectedArchive=null;
  show('home');
  $('save-status').textContent='';
  $('status').textContent='Career imported. Select Continue.';
 }catch(error){
  $('status').textContent='Import failed: '+error.message;
 }finally{
  replacingCareer=false;
  updateMenu();
 }
};
