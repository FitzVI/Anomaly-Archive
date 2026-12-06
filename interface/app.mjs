
'use strict';
import {read,save,createCareer} from '../engine/storage.mjs';
import {findRecords} from '../content/public-records.mjs';
const storage=()=>window.localStorage;
const $=id=>document.getElementById(id);
let career=null;
function show(id){for(const name of ['home','setup','terminal','info'])$(name).hidden=name!==id;const heading=$(id).querySelector('h1,h2');heading.tabIndex=-1;heading.focus();$('resume').disabled=!career;$('status').textContent=''}
function enter(){show('terminal');panel('overview');$('notes').value=typeof career.notes==='string'?career.notes:'';$('notes-status').textContent='';$('career-mode').textContent='Consequence mode: '+(career.mode==='permanent'?'Permanent':'Corrective')}
career=read(storage);$('resume').disabled=!career;
$('new').onclick=()=>{if(career&&!confirm('Replace the existing prototype career?'))return;show('setup')};
$('resume').onclick=()=>{if(career)enter()};
$('about').onclick=()=>show('info');
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{if(!$('terminal').hidden&&$('notes').value!==(career.notes||'')&&!confirm('Return without saving your notes?'))return;show('home')});
$('start').onclick=()=>{const next=createCareer(document.querySelector('input[name=mode]:checked').value);career=next;const saved=save(storage,next);enter();if(!saved)$('status').textContent='Local storage unavailable. Career will not persist after closing this page.'};
function searchRecords(){const q=$('db-query').value.trim().toLowerCase();const results=$('db-results');results.replaceChildren();for(const [name,description] of findRecords(q)){const row=document.createElement('div');row.className='record';const title=document.createElement('strong');title.textContent=name;const p=document.createElement('p');p.textContent=description;row.append(title,p);results.append(row)}if(!results.children.length)results.textContent='No matching public records.'}function panel(name){document.querySelectorAll('[data-view]').forEach(v=>v.hidden=v.dataset.view!==name);document.querySelectorAll('[data-panel]').forEach(b=>{if(b.dataset.panel===name)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});if(name==='database')searchRecords()}document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel));$('db-query').addEventListener('input',searchRecords);$('save-notes').onclick=()=>{career.notes=$('notes').value;if(save(storage,career)){$('notes-status').textContent='Notes saved on this device.'}else{$('notes-status').textContent='Storage unavailable. Notes retained for this session only.'}};