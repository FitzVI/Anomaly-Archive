import {renderDocument} from './documents.mjs?v=008';
import {evaluate} from '../engine/feedback.mjs?v=006';
import {trainingCase as c} from '../content/training-case.mjs?v=008';
import {newInvestigation,canEdit,discover,search,submit} from '../engine/investigation.mjs?v=006';
export function mountInvestigation(root,career,persist,refresh){
 const state=career.investigation;root.replaceChildren();
 const el=(tag,txt,parent=root)=>{const n=document.createElement(tag);n.textContent=txt;parent.append(n);return n};
 const button=(txt,fn,parent=root)=>{const b=el('button',txt,parent);b.type='button';b.onclick=fn;return b};
 el('h3',c.title);el('p','Non-canon training simulation. Commercial case content is not included.');
 if(!state){el('p',c.briefing);button('Accept assignment',()=>{career.investigation=newInvestigation(c);persist();refresh()});return}
 let tab=state.reports.length?'Report':'Briefing';const nav=el('div','');nav.className='case-tabs';const body=el('div','');
 const draw=()=>{body.replaceChildren();
 if(tab==='Briefing'){el('h4','Assignment briefing',body);el('p',c.briefing,body);el('p','Supervisor: Open Databases in the terminal navigation. Search for the shipment identifier found in your cargo manifest, then collect the matching record. Return here to review evidence and request additional records.',body)}
 if(tab==='Evidence'){for(const e of c.evidence.filter(e=>state.discovered.includes(e.id))){const d=el('details','',body);d.className='record';el('summary',e.title,d);renderDocument(d,e)}}
 if(tab==='Requests'){for(const e of c.evidence.filter(e=>e.source==='request')){if(state.discovered.includes(e.id)){el('p',e.title+' — received',body);continue}if(!e.requires||state.discovered.includes(e.requires))button('Request '+e.title,()=>{discover(c,state,e.id,'request');persist();draw()},body)}el('p','Additional requests become available as relevant records are discovered.',body)}
 if(tab==='Report'){
 for(const [i,r] of state.reports.entries()){const d=el('details','',body);d.className='record';d.open=i===state.reports.length-1;el('summary','Report '+(i+1),d);el('p','Conclusion: '+c.conclusions.find(x=>x.id===r.conclusion)?.label,d);const e=evaluate(c,r);el('p','Factual determination: '+e.fact+' · Supporting evidence: '+e.evidence,d);el('p','Evidence relevance: '+e.relevance,d);el('p',e.response,d);el('p','Recommended action: '+c.actions.find(x=>x.id===r.action)?.label,d);el('p',r.outcome,d)}
 if(!canEdit(state,career.mode)){el('p','Permanent mode: submitted report is final.',body);return}
 const draft=state.draft;const field=(label,options,key)=>{const l=el('label',label,body);l.className='report-field';const s=el('select','',l);const blank=el('option','Select…',s);blank.value='';for(const o of options){const n=el('option',o.label,s);n.value=o.id}s.value=draft[key];s.onchange=()=>{draft[key]=s.value;persist()}};
 field('Conclusion',c.conclusions,'conclusion');el('h4','Supporting evidence',body);
 for(const e of c.evidence.filter(e=>state.discovered.includes(e.id))){const l=el('label','',body);l.className='evidence-choice';const input=el('input','',l);input.type='checkbox';input.checked=draft.evidence.includes(e.id);l.append(document.createTextNode(' '+e.title));input.onchange=()=>{draft.evidence=input.checked?[...new Set([...draft.evidence,e.id])]:draft.evidence.filter(id=>id!==e.id);persist()}}
 field('Recommended action',c.actions,'action');const msg=el('p','',body);msg.setAttribute('role','status');
 const submitButton=button(state.reports.length?'Submit supplementary report':'Submit official report',()=>{if(!draft.conclusion||!draft.action){msg.textContent='Choose a conclusion and recommended action.';return}if(!confirm('Submit this report? '+(career.mode==='permanent'?'This decision is final.':'Your original report will remain in the archive.')))return;if(submit(c,state,career.mode,draft)){persist();refresh();alert('Report received. Your evaluation is available in Communications and the investigation archive. Investigation completion recorded.')}},body);submitButton.className='report-submit';
 }};
 for(const t of ['Briefing','Evidence','Requests','Report']){const b=button(t,()=>{tab=t;for(const n of nav.children)n.setAttribute('aria-pressed',String(n.textContent===tab));draw()},nav);b.setAttribute('aria-pressed',String(t===tab))}draw();
}
export function caseSearch(root,career,query,persist){const s=career.investigation;if(!s)return;for(const e of search(c,query)){const b=document.createElement('button');b.type='button';b.textContent=stateLabel(s,e);b.onclick=()=>{discover(c,s,e.id,'search');persist();b.textContent=stateLabel(s,e)};root.append(b)}}
function stateLabel(s,e){return e.title+(s.discovered.includes(e.id)?' — collected':' — collect record')}
