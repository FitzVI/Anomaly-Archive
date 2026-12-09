import {normalize} from './storage.mjs';
import {migrateCareer} from './career.mjs';
import {cases} from '../content/cases.mjs?v=skeleton-1';
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const strings=x=>Array.isArray(x)&&x.every(v=>typeof v==='string');
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const draft=x=>object(x)&&typeof x.conclusion==='string'&&typeof x.action==='string'&&strings(x.evidence);
const investigation=x=>object(x)&&safeId(x.id)&&strings(x.discovered)&&draft(x.draft)&&Array.isArray(x.reports)&&x.reports.every(r=>draft(r)&&typeof r.outcome==='string');
export function exportCareer(c){return JSON.stringify({format:'anomaly-archives-career',version:1,career:c},null,2)}
export function importCareer(text){
 if(typeof text!=='string'||text.length>2_000_000)throw Error('Save is too large.');
 const raw=JSON.parse(text);
 if(!object(raw))throw Error('Invalid career file.');
 if('format' in raw&&(raw.format!=='anomaly-archives-career'||raw.version!==1))throw Error('Unsupported save format or version.');
 const c=normalize('format' in raw?raw.career:raw);
 if(!c)throw Error('Unsupported career schema or mode.');
 if(c.investigation!==undefined&&!investigation(c.investigation))throw Error('Invalid legacy investigation.');
 if(c.investigations!==undefined&&(!object(c.investigations)||Object.entries(c.investigations).some(([id,s])=>!safeId(id)||!investigation(s)||id!==s.id)))throw Error('Invalid investigations.');
 if(c.readByCase!==undefined&&(!object(c.readByCase)||Object.entries(c.readByCase).some(([k,v])=>!safeId(k)||!integer(v))))throw Error('Invalid read history.');
 if(c.readReports!==undefined&&!integer(c.readReports))throw Error('Invalid legacy read history.');
 if(c.clearanceLevel!==undefined&&(!integer(c.clearanceLevel)||c.clearanceLevel>1))throw Error('Unsupported clearance.');
 if(c.clock!==undefined&&(!Number.isFinite(c.clock)||Math.abs(c.clock)>8.64e15))throw Error('Invalid clock.');
 if(c.promotions!==undefined&&(!Array.isArray(c.promotions)||c.promotions.some(p=>!object(p)||p.from!==0||p.to!==1||typeof p.read!=='boolean'||typeof p.accepted!=='boolean')))throw Error('Invalid promotion history.');
 if(c.mailbox!==undefined&&(!Array.isArray(c.mailbox)||c.mailbox.some(m=>!object(m)||!['id','from','subject','body','received'].every(k=>typeof m[k]==='string')||typeof m.read!=='boolean'||!['inbox','archive','trash'].includes(m.folder)||(m.promotion!==undefined&&m.promotion!==0)||(m.attachment!==undefined&&(!object(m.attachment)||typeof m.attachment.title!=='string'||typeof m.attachment.body!=='string')))))throw Error('Invalid correspondence.');
 const migrated=migrateCareer(c);
 if(Object.keys(migrated.investigations).some(id=>!cases.some(d=>d.id===id)))throw Error('Save contains an investigation unavailable in this build.');
 return migrated;
}
