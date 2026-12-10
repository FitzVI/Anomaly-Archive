import {searchMail,readMail,moveMail,mailAttachments} from '../engine/mailbox.mjs?v=mission-mail';
import {renderDocument} from './documents.mjs?v=basin-door';
export function mountMailbox(root,c,persist,onPromotion,collectAttachment,caseForMail,openId){
 let folder='inbox',query='',selected=null;
 const target=openId&&c.mailbox.find(message=>message.id===openId&&message.folder==='inbox');
 if(target){
  selected=target.id;
  readMail(c,selected);
  persist();
 }
 const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
 const button=(label,parent,fn)=>{const b=el('button',label,parent);b.type='button';b.onclick=fn;return b};
 function draw(){root.replaceChildren();const nav=el('div','',root);nav.className='mail-tools';
 for(const f of ['inbox','archive','trash']){const b=button(f[0].toUpperCase()+f.slice(1),nav,()=>{folder=f;selected=null;draw()});b.setAttribute('aria-pressed',String(folder===f))}
 const search=el('input','',root);search.type='search';search.placeholder='Search correspondence';search.setAttribute('aria-label','Search correspondence');search.value=query;
 const area=el('div','',root);
 function results(){area.replaceChildren();const m=selected&&c.mailbox.find(x=>x.id===selected);
 if(m){const tools=el('div','',area);tools.className='mail-tools';button('Back',tools,()=>{selected=null;results()});for(const [f,label] of [['inbox','Restore'],['archive','Archive'],['trash','Delete']])if(f!==m.folder)button(label,tools,()=>{moveMail(c,m.id,f);persist();selected=null;results()});
 const article=el('article','',area);article.className='record mail-message'+(m.priority?' mail-priority':'');if(m.priority)el('strong','ATTENTION REQUIRED',article);el('h4',m.subject,article);el('p','From: '+m.from,article);el('p','Received: '+m.received+' IST',article);el('p',m.body,article);
 const attachments=mailAttachments(m,caseForMail(m.caseId));
 for(const attachment of attachments){
  const section=el('div','',article);
  const label=attachments.length===1?'Open attachment':'Open '+attachment.title;
  button(label,section,()=>{
   if(section.querySelector('.document-sheet'))return;
   const sheet=renderDocument(section,attachment);
   if(attachment.source!=='mail')return;
   const collected=c.investigations[m.caseId]?.discovered.includes(attachment.id);
   const collect=button(collected?'Added to evidence':'Collect as evidence',sheet,()=>{
    if(collectAttachment(m.caseId,attachment.id)){collect.disabled=true;collect.textContent='Added to evidence'}
   });
   collect.disabled=Boolean(collected);
  });
 }
 if(m.promotion!==undefined){const p=c.promotions.find(x=>x.from===m.promotion);if(p?.accepted)el('p','Reassignment accepted.',article);else button('Accept reassignment',article,()=>{if(confirm('Accept reassignment?')&&onPromotion()){persist();results()}})}
 return}
 const matches=searchMail(c,folder,query);if(!matches.length)el('p','No messages.',area);for(const item of matches){const b=button('',area,()=>{selected=item.id;readMail(c,item.id);persist();results()});b.className='mail-row'+(item.priority?' mail-priority':'')+(!item.read?' mail-unread':'');if(item.priority)el('strong','ATTENTION REQUIRED',b);el('span',item.from,b);el('strong',item.subject,b);el('small',item.received+' IST'+(!item.read?' · Unread':''),b)}
 }
 search.oninput=()=>{query=search.value;selected=null;results()};results()
 }draw()
 if(target){
  const heading=root.querySelector('.mail-message h4');
  heading.tabIndex=-1;
  heading.focus();
 }
}
