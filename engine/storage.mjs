export const key='anomaly-archives.prototype.career.v1';
export function normalize(data){
 if(!data||typeof data!=='object'||!['corrective','permanent'].includes(data.mode))return null;
 if(data.schemaVersion!==undefined&&data.schemaVersion!==1)return null;
 return {...data,schemaVersion:1,notes:typeof data.notes==='string'?data.notes:''};
}
export function read(storage){try{return normalize(JSON.parse(storage().getItem(key)))}catch{return null}}
export function save(storage,career){try{const data=normalize(career);if(!data)return false;storage().setItem(key,JSON.stringify(data));return true}catch{return false}}
export function createCareer(mode){return normalize({mode})}

// Keep the exact snapshot this tab opened or last wrote. Compare it before every
// write so a stale tab cannot replace a career that has changed elsewhere.
export function createSaveSession(storage, withLock=write=>write()){
 let snapshot;
 let career=null;
 try{
  snapshot=storage().getItem(key);
  career=normalize(JSON.parse(snapshot));
 }catch{
  // Keep invalid JSON as the snapshot so it can be explicitly replaced.
 }
 return {
  career,
  async write(next){
   try{
    const data=normalize(next);
    if(!data||snapshot===undefined)return 'unavailable';
    const serialized=JSON.stringify(data);
    return await withLock(()=>{
     const store=storage();
     if(store.getItem(key)!==snapshot)return 'conflict';
     if(serialized!==snapshot){
      store.setItem(key,serialized);
      snapshot=serialized;
     }
     return 'saved';
    });
   }catch{
    return 'unavailable';
   }
  }
 };
}
