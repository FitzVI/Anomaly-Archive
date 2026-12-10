import {documentModel,safeMediaPath} from '../engine/documents.mjs?v=mission-03';

const labels={
 email:'ARCHIVED CORRESPONDENCE',photo:'PHOTOGRAPHIC RECORD',video:'CCTV ARCHIVE',
 route:'TRANSIT MAP',document:'OFFICIAL RECORD'
};

function element(tag,txt,parent){
 const node=document.createElement(tag);
 node.textContent=txt;
 parent.append(node);
 return node;
}

function renderMedia(article,{format,media}){
 const isVideo=format==='video';
 const unavailable=isVideo?'Footage unavailable.':'Photograph unavailable.';
 if(safeMediaPath(media?.path,format)){
  const figure=element('figure','',article);
  const source=new URL('../'+media.path,import.meta.url);
  if(media.version)source.searchParams.set('v',media.version);
  const player=element(isVideo?'video':'img','',figure);
  if(isVideo){
   player.controls=true;
   player.playsInline=true;
   player.preload='none';
   player.setAttribute('aria-label',media.label||'Archived CCTV footage');
  }else{
   player.alt=media.alt||'Archived photograph';
  }
  player.onerror=()=>{
   player.hidden=true;
   element('p',unavailable,figure);
  };
  player.src=source;
  if(!isVideo){
   if(media.caption)element('figcaption',media.caption,figure);
   const link=element('a','Open full-size photograph',figure);
   link.href=source;
   link.target='_blank';
   link.rel='noopener';
  }
 }else{
  element('p',unavailable,article);
 }
 if(isVideo&&media?.transcript){
  const transcript=element('details','',article);
  element('summary','Read footage transcript',transcript);
  element('p',media.transcript,transcript);
 }
}

export function renderDocument(root,record){
 const model=documentModel(record);
 const article=element('article','',root);
 article.className='document-sheet';
 element('div','IMDH / '+labels[model.format],article).className='directory-meta';
 element('h4',model.title,article);
 const fields=element('dl','',article);
 for(const [label,value] of [['Reference',model.reference],['Origin',model.origin],...model.fields]){
  if(!value)continue;
  element('dt',label,fields);
  element('dd',value,fields);
 }
 if(model.format==='photo'||model.format==='video')renderMedia(article,model);
 if(model.route){
  const route=element('div','',article);
  route.className='document-route';
  element('strong',model.route.from,route);
  element('span',model.route.duration,route);
  element('strong',model.route.to,route);
 }
 if(model.body)element('p',model.body,article).className='document-body';
 return article;
}
