import {renderDocument} from './documents.mjs?v=mission-03';
import {evaluate} from '../engine/feedback.mjs?v=maintenance-1';
import {stateFor,statusFor,accept} from '../engine/career.mjs?v=mission-02';
import {canEdit,discover,submit,prerequisitesMet} from '../engine/investigation.mjs?v=mission-02';
import {accessible} from '../engine/progression.mjs?v=mission-02';
import {caseMailNotices} from '../engine/mailbox.mjs?v=mission-mail';
export function mountInvestigation(root,career,persist,refresh,c,openMail){
 const state=stateFor(career,c.id);root.replaceChildren();if(!accessible(career,c)||statusFor(career,c.id)==='queued')return;
 const el=(tag,txt,parent=root)=>{const n=document.createElement(tag);n.textContent=txt;parent.append(n);return n};
 const button=(txt,fn,parent=root)=>{const b=el('button',txt,parent);b.type='button';b.onclick=fn;return b};
 el('h3',c.title);if(c.training)el('p','Non-canon training simulation. Commercial case content is not included.');
 if(!state){el('p',c.briefing);button('Accept assignment',()=>{if(accept(career,c))persist();refresh()});return}
 const notices=el('div','');
 notices.setAttribute('aria-live','polite');
 const drawNotices=()=>{
  notices.replaceChildren();
  for(const message of caseMailNotices(career,c)){
   const notice=el('div','',notices);
   notice.className='record';
   el('p',message.text,notice);
   button('Open message',()=>openMail(message.id),notice);
  }
 };
 drawNotices();
 let tab=state.reports.length?'Report':'Briefing';const nav=el('div','');nav.className='case-tabs';const body=el('div','');
 const draw=()=>{body.replaceChildren();
 if(tab==='Briefing'){el('h4','Assignment briefing',body);el('p',c.briefing,body);if(c.guidance)el('p',c.guidance,body)}
 if(tab==='Evidence'){for(const e of c.evidence.filter(e=>state.discovered.includes(e.id))){const d=el('details','',body);d.className='record';el('summary',e.title,d);renderDocument(d,e)}}
 if(tab==='Requests'){for(const e of c.evidence.filter(e=>e.source==='request'&&accessible(career,e))){if(state.discovered.includes(e.id)){el('p',e.title+' — received',body);continue}if(prerequisitesMet(state,e))button('Request '+e.title,()=>{discover(c,state,e.id,'request');persist();drawNotices();draw()},body)}el('p','Additional requests become available as relevant records are discovered.',body)}
 if(tab==='Report'){
 for(const [i,r] of state.reports.entries()){const d=el('details','',body);d.className='record';d.open=i===state.reports.length-1;el('summary','Report '+(i+1),d);el('p','Conclusion: '+c.conclusions.find(x=>x.id===r.conclusion)?.label,d);const e=evaluate(c,r);el('p','Factual determination: '+e.fact+' · Supporting evidence: '+e.evidence,d);el('p','Evidence relevance: '+e.relevance,d);el('p',e.response,d);el('p','Recommended action: '+c.actions.find(x=>x.id===r.action)?.label,d);el('p',r.outcome,d)}
 if(!canEdit(state,career.mode)){el('p','Permanent mode: submitted report is final.',body);return}
 const draft=state.draft;const field=(label,options,key)=>{const l=el('label',label,body);l.className='report-field';const s=el('select','',l);const blank=el('option','Select…',s);blank.value='';for(const o of options){const n=el('option',o.label,s);n.value=o.id}s.value=draft[key];s.onchange=()=>{draft[key]=s.value;persist()}};
 const prompts=c.reportPrompts;
 if(prompts){el('h4','1. Record your finding',body);el('p',prompts.finding,body)}
 field(prompts?'Finding':'Conclusion',c.conclusions,'conclusion');
 el('h4',prompts?'2. Attach the records that prove it':'Supporting evidence',body);
 if(prompts)el('p',prompts.evidence,body);
 for(const e of c.evidence.filter(e=>state.discovered.includes(e.id))){const l=el('label','',body);l.className='evidence-choice';const input=el('input','',l);input.type='checkbox';input.checked=draft.evidence.includes(e.id);l.append(document.createTextNode(' '+e.title));input.onchange=()=>{draft.evidence=input.checked?[...new Set([...draft.evidence,e.id])]:draft.evidence.filter(id=>id!==e.id);persist()}}
 if(prompts){el('h4','3. Recommend what happens next',body);el('p',prompts.action,body)}
 const actionLabel=prompts?.actionLabel||(prompts?'Reopening recommendation':'Recommended action');
 field(actionLabel,c.actions,'action');const msg=el('p','',body);msg.setAttribute('role','status');
 const submitButton=button(state.reports.length?'Submit supplementary report':'Submit official report',async()=>{
  if(!draft.conclusion||!draft.action){
   msg.textContent='Choose a '+(prompts?'finding':'conclusion')+' and a '+actionLabel.toLowerCase()+'.';
   return;
  }
  if(!confirm('Submit this report? '+(career.mode==='permanent'?'This decision is final.':'Your original report will remain in the archive.')))return;
  if(!submit(c,state,career.mode,draft))return;
  submitButton.disabled=true;
  const saved=await persist();
  if(!root.isConnected||root.closest('[hidden]'))return;
  refresh();
  alert(saved==='saved'
   ?'Report received. Your evaluation is available in Communications and the investigation archive. Investigation completion recorded.'
   :'Report recorded in this tab. Export your career to keep this report.');
 },body);
 submitButton.className='report-submit';
 }};
 for(const t of ['Briefing','Evidence','Requests','Report']){const b=button(t,()=>{tab=t;for(const n of nav.children)n.setAttribute('aria-pressed',String(n.textContent===tab));draw()},nav);b.setAttribute('aria-pressed',String(t===tab))}draw();
}
