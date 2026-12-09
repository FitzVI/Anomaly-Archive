import {timestamp} from './clock.mjs?v=skeleton-2';
import {evaluate} from './feedback.mjs?v=maintenance-1';
import {offer,levels,visibleCases,eligible} from './progression.mjs?v=mission-02';

export function mailbox(career){
 if(!Array.isArray(career.mailbox))career.mailbox=[];
 return career.mailbox;
}

function appendMail(career,message){
 const item={...message,received:timestamp(career),read:!!message.read,folder:'inbox'};
 mailbox(career).push(item);
 return item;
}

export function deliver(career,message){
 return mailbox(career).find(item=>item.id===message.id)||appendMail(career,message);
}

function reportEvaluation(career,definition,report,index,id){
 const result=evaluate(definition,report);
 const conclusion=definition.conclusions.find(option=>option.id===report.conclusion)?.label||report.conclusion;
 const action=definition.actions.find(option=>option.id===report.action)?.label||report.action;
 const evidence=report.evidence.map(id=>definition.evidence.find(record=>record.id===id)?.title||id);
 return {
  id,caseId:definition.id,from:levels[definition.minClearance||0].name+' Supervisor',
  subject:definition.title+' / Report '+(index+1)+' evaluation',
  body:result.fact+' · '+result.relevance+' · Evidence: '+result.evidence+'. '+result.response+' '+report.outcome,
  read:index<(career.readByCase?.[definition.id]||0),
  attachment:{title:'Submitted report '+(index+1),body:['Conclusion: '+conclusion,'Action: '+action,'Evidence: '+evidence.join(', ')].join('\n')}
 };
}

export function syncMail(career,cases){
 const delivered=new Map(mailbox(career).map(message=>[message.id,message]));
 const send=message=>{
  if(delivered.has(message.id))return;
  delivered.set(message.id,appendMail(career,message));
 };
 send({id:'welcome',from:'Employee Services',subject:'Welcome to IMDH',body:'Welcome to Public Operations. Familiarize yourself with the employee network before your first assignment.'});
 for(const definition of visibleCases(career,cases)){
  const state=career.investigations?.[definition.id];
  if(!state)continue;
  for(const message of definition.openingMail||[]){
   const id=definition.id+':'+message.id;
   const saved=delivered.get(id);
   // Keep the player's delivery and folder state when case briefing copy is updated.
   if(saved)saved.body=message.body;
   else send({...message,id,caseId:definition.id});
  }
  for(const [recordId,message] of Object.entries(definition.requestMail||{})){
   if(state.discovered.includes(recordId))send({...message,id:definition.id+':request:'+recordId,caseId:definition.id});
  }
  for(const [index,report] of state.reports.entries()){
   const id=definition.id+':report:'+index;
   if(!delivered.has(id))send(reportEvaluation(career,definition,report,index,id));
   if(definition.id==='training-001'&&index===0){
    send({
     id:id+':followup',caseId:definition.id,from:'Training Logistics Desk',subject:'Training follow-up',
     body:report.conclusion===definition.correct?'Your determination has been received. Thank you for reviewing the routing records.':'Your determination has been received. Further documentation may be available in the directory.'
    });
   }
  }
 }
 const promotions=offer(career,cases);
 const eligibleForPromotion=eligible(career,cases);
 const activePromotions=promotions.filter(promotion=>promotion.accepted||eligibleForPromotion);
 for(const promotion of activePromotions){
  send({
   id:'promotion:'+promotion.from,from:levels[promotion.from].name+' Supervisor',subject:'Notice of reassignment',
   body:'Following a review of your recent assignments, I have recommended you for reassignment to '+levels[promotion.to].name+'. Please confirm your acceptance at your convenience.',
   priority:true,promotion:promotion.from,read:promotion.read
  });
 }
 career.mailbox=mailbox(career).filter(message=>message.promotion===undefined||activePromotions.some(promotion=>promotion.from===message.promotion));
 return career.mailbox;
}

// Resolve case attachments from the current records so previously delivered mail can display new media.
export function mailAttachments(message,definition){
 const saved=message.attachment;
 if(!saved)return [];
 const record=definition?.evidence.find(item=>item.id===saved.id);
 if(!record)return [{...saved,format:'document'}];
 const related=(record.relatedAttachments||[]).map(id=>definition.evidence.find(item=>item.id===id)).filter(Boolean);
 return [record,...related];
}

export function caseMailNotices(career,definition){
 const notices=new Map();
 for(const message of definition.openingMail||[]){
  if(message.notice)notices.set(definition.id+':'+message.id,message.notice);
 }
 for(const [recordId,message] of Object.entries(definition.requestMail||{})){
  if(message.notice)notices.set(definition.id+':request:'+recordId,message.notice);
 }
 if(!notices.size)return [];
 return mailbox(career).filter(message=>message.folder==='inbox'&&!message.read&&notices.has(message.id))
  .map(message=>({id:message.id,text:notices.get(message.id)}));
}

export function unreadMail(career){
 return mailbox(career).filter(message=>message.folder==='inbox'&&!message.read).length;
}

export function moveMail(career,id,folder){
 const message=mailbox(career).find(item=>item.id===id);
 if(!message||!['inbox','archive','trash'].includes(folder))return false;
 message.folder=folder;
 return true;
}

export function readMail(career,id){
 const message=mailbox(career).find(item=>item.id===id);
 if(message){
  message.read=true;
  if(message.promotion!==undefined){
   const promotion=career.promotions?.find(item=>item.from===message.promotion);
   if(promotion)promotion.read=true;
  }
 }
 return message;
}

export function searchMail(career,folder,query=''){
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return mailbox(career).filter(message=>message.folder===folder&&terms.every(term=>
  (message.from+' '+message.subject+' '+message.body).toLowerCase().includes(term)
 )).reverse();
}

export function resetCaseMail(career,id){
 career.mailbox=mailbox(career).filter(message=>message.caseId!==id);
}
