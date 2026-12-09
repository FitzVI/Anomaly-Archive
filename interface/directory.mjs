import {renderDocument} from './documents.mjs?v=008';
import {categories,searchDirectory,careerDirectory} from '../engine/directory.mjs?v=case-map';
import {records} from '../content/public-records.mjs';
import {cases} from '../content/cases.mjs?v=case-map';
import {stateFor} from '../engine/career.mjs?v=mission-02';
import {discover} from '../engine/investigation.mjs?v=mission-02';
import {levels,rank} from '../engine/progression.mjs?v=mission-02';
export function mountDirectory(root,career,persist,{planet}={}){root.replaceChildren();const el=(tag,txt,parent=root)=>{const n=document.createElement(tag);n.textContent=txt;parent.append(n);return n};const button=(txt,parent,fn)=>{const b=el('button',txt,parent);b.type='button';b.onclick=fn;return b};let category='All records',selected=null,query='';
el('div','ACCESS LEVEL: '+levels[rank(career)].clearance.toUpperCase()+' / CONNECTED').className='directory-meta';
if(planet){
 const scope=el('div','');
 el('p','Searching records on '+planet,scope);
 button('Show records from all worlds',scope,()=>{planet=undefined;scope.remove();selected=null;draw();preview()});
}
const form=el('form','');form.className='directory-search';const label=el('label','Search records',form);label.htmlFor='directory-query';const input=el('input','',form);input.id='directory-query';input.type='search';input.placeholder='Names, identifiers, keywords…';const go=el('button','Search',form);go.type='submit';
const filters=el('div','');filters.className='directory-filters';const status=el('p','');status.setAttribute('role','status');const results=el('div','');const viewer=el('section','');viewer.className='directory-viewer';viewer.hidden=true;
function preview(){viewer.replaceChildren();viewer.hidden=!selected;if(!selected)return;const r=selected;const state=stateFor(career,r.caseId);button('Close record',viewer,()=>{selected=null;preview()});renderDocument(viewer,r);if(r.recordId){const b=button(state.discovered.includes(r.recordId)?'Added to evidence':'Collect as evidence',viewer,()=>{if(discover(cases.find(d=>d.id===r.caseId),state,r.recordId,'search'))persist();draw();preview()});b.disabled=state.discovered.includes(r.recordId)}}
function draw(){results.replaceChildren();const available=careerDirectory(records,cases,career);const matches=searchDirectory(planet?available.filter(record=>record.planet===planet):available,query,category);status.textContent=!query.trim()?'Enter a search term to access records.':category+' / '+matches.length+' matching records';for(const r of matches){const b=button('',results,()=>{selected=r;preview();viewer.scrollIntoView({block:'nearest'})});b.className='directory-result';el('strong',r.title,b);el('small',r.id+' · '+r.department+(r.planet?' · '+r.planet:'')+(r.recordId&&stateFor(career,r.caseId).discovered.includes(r.recordId)?' · Collected':''),b)}if(query.trim()&&!matches.length)el('p','No accessible records match this query.',results)}
for(const name of categories){const b=button(name,filters,()=>{category=name;selected=null;for(const n of filters.children)n.setAttribute('aria-pressed',String(n.textContent===category));draw();preview()});b.setAttribute('aria-pressed',String(name===category))}
form.onsubmit=e=>{e.preventDefault();query=input.value;selected=null;draw();preview()};input.oninput=()=>{if(!input.value.trim()){query='';selected=null;draw();preview()}};draw();if(planet)input.focus()}
