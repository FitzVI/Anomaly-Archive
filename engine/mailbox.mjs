import {timestamp} from './clock.mjs?v=skeleton-2';
import {evaluate} from './feedback.mjs?v=mission-02';
import {offer,levels,visibleCases,eligible} from './progression.mjs?v=mission-02';
export function mailbox(c){if(!Array.isArray(c.mailbox))c.mailbox=[];return c.mailbox}
export function deliver(c,m){const box=mailbox(c);const existing=box.find(x=>x.id===m.id);if(existing)return existing;const item={...m,received:timestamp(c),read:!!m.read,folder:'inbox'};box.push(item);return item}
export function syncMail(c,cases){
 deliver(c,{id:'welcome',from:'Employee Services',subject:'Welcome to IMDH',body:'Welcome to Public Operations. Familiarize yourself with the employee network before your first assignment.'});
 for(const d of visibleCases(c,cases)){
  const state=c.investigations?.[d.id];
  if(!state)continue;
  for(const message of d.openingMail||[])deliver(c,{...message,id:d.id+':'+message.id,caseId:d.id});
  for(const [recordId,message] of Object.entries(d.requestMail||{})){
   if(state.discovered.includes(recordId))deliver(c,{...message,id:d.id+':request:'+recordId,caseId:d.id});
  }
  for(const [i,r] of state.reports.entries()){
 const e=evaluate(d,r),id=d.id+':report:'+i;
 deliver(c,{id,caseId:d.id,from:levels[d.minClearance||0].name+' Supervisor',subject:d.title+' / Report '+(i+1)+' evaluation',body:e.fact+' · '+e.relevance+' · Evidence: '+e.evidence+'. '+e.response+' '+r.outcome,read:i<(c.readByCase?.[d.id]||0),attachment:{title:'Submitted report '+(i+1),body:['Conclusion: '+(d.conclusions.find(option=>option.id===r.conclusion)?.label||r.conclusion),'Action: '+(d.actions.find(option=>option.id===r.action)?.label||r.action),'Evidence: '+r.evidence.map(id=>d.evidence.find(record=>record.id===id)?.title||id).join(', ')].join('\n')}});
 if(d.id==='training-001'&&i===0)deliver(c,{id:id+':followup',caseId:d.id,from:'Training Logistics Desk',subject:'Training follow-up',body:r.conclusion===d.correct?'Your determination has been received. Thank you for reviewing the routing records.':'Your determination has been received. Further documentation may be available in the directory.'});
 }}
 for(const p of offer(c,cases).filter(p=>p.accepted||eligible(c,cases)))deliver(c,{id:'promotion:'+p.from,from:levels[p.from].name+' Supervisor',subject:'Notice of reassignment',body:'Following a review of your recent assignments, I have recommended you for reassignment to '+levels[p.to].name+'. Please confirm your acceptance at your convenience.',priority:true,promotion:p.from,read:p.read});
 c.mailbox=mailbox(c).filter(m=>m.promotion===undefined||c.promotions.some(p=>p.from===m.promotion&&(p.accepted||eligible(c,cases))));
 return mailbox(c)
}
export function unreadMail(c){return mailbox(c).filter(m=>m.folder==='inbox'&&!m.read).length}
export function moveMail(c,id,folder){const m=mailbox(c).find(x=>x.id===id);if(!m||!['inbox','archive','trash'].includes(folder))return false;m.folder=folder;return true}
export function readMail(c,id){const m=mailbox(c).find(x=>x.id===id);if(m){m.read=true;if(m.promotion!==undefined){const p=c.promotions?.find(p=>p.from===m.promotion);if(p)p.read=true}}return m}
export function searchMail(c,folder,q=''){const terms=q.trim().toLowerCase().split(/\s+/).filter(Boolean);return mailbox(c).filter(m=>m.folder===folder&&terms.every(t=>(m.from+' '+m.subject+' '+m.body).toLowerCase().includes(t))).slice().reverse()}
export function resetCaseMail(c,id){c.mailbox=mailbox(c).filter(m=>m.caseId!==id)}
