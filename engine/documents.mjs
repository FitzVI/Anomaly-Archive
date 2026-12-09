export function documentModel(record){
 const format=['email','photo','video','route'].includes(record.format)?record.format:'document';
 return {
  format,title:record.title,body:record.body||'',reference:record.reference||record.id,
  origin:record.origin||record.department||'',fields:record.fields||[],
  media:format==='photo'||format==='video'?record.media:null,
  route:format==='route'?record.route:null
 };
}

export function safeMediaPath(path,format='photo'){
 if(typeof path!=='string')return false;
 const match=/^assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp|mp4)$/i.exec(path);
 return Boolean(match)&&(format==='video'?(match[1].toLowerCase()==='mp4'):(match[1].toLowerCase()!=='mp4'));
}
