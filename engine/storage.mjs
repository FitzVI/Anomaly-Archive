export const key='anomaly-archives.prototype.career.v1';
export function normalize(data){
 if(!data||typeof data!=='object'||!['corrective','permanent'].includes(data.mode))return null;
 if(data.schemaVersion!==undefined&&data.schemaVersion!==1)return null;
 return {...data,schemaVersion:1,notes:typeof data.notes==='string'?data.notes:''};
}
export function read(storage){try{return normalize(JSON.parse(storage().getItem(key)))}catch{return null}}
export function save(storage,career){try{const data=normalize(career);if(!data)return false;storage().setItem(key,JSON.stringify(data));return true}catch{return false}}
export function createCareer(mode){return normalize({mode})}
