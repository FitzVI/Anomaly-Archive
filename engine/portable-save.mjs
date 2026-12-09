import {normalize} from './storage.mjs?v=maintenance-1';
import {migrateCareer} from './career.mjs?v=mission-02';
import {accessible} from './progression.mjs?v=mission-02';
import {maxClock} from './clock.mjs?v=skeleton-2';
import {cases} from '../content/cases.mjs?v=mission-02-photos';
export const maxSaveBytes=2_000_000;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const strings=x=>Array.isArray(x)&&x.every(v=>typeof v==='string');
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const draft=x=>object(x)&&typeof x.conclusion==='string'&&typeof x.action==='string'&&strings(x.evidence);
const investigation=x=>object(x)&&safeId(x.id)&&strings(x.discovered)&&draft(x.draft)&&Array.isArray(x.reports)&&x.reports.every(r=>draft(r)&&typeof r.outcome==='string');
export function exportCareer(c){return JSON.stringify({format:'anomaly-archives-career',version:1,career:c},null,2)}
export function importCareer(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>maxSaveBytes)throw Error('Save is too large.');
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
 if(c.clock!==undefined&&(!Number.isFinite(c.clock)||Math.abs(c.clock)>maxClock))throw Error('Invalid clock.');
 if(c.promotions!==undefined&&(!Array.isArray(c.promotions)||c.promotions.some(p=>!object(p)||p.from!==0||p.to!==1||typeof p.read!=='boolean'||typeof p.accepted!=='boolean')))throw Error('Invalid promotion history.');
 if(c.mailbox!==undefined&&(!Array.isArray(c.mailbox)||c.mailbox.some(m=>!object(m)||!['id','from','subject','body','received'].every(k=>typeof m[k]==='string')||typeof m.read!=='boolean'||!['inbox','archive','trash'].includes(m.folder)||(m.promotion!==undefined&&m.promotion!==0)||(m.attachment!==undefined&&(!object(m.attachment)||typeof m.attachment.title!=='string'||typeof m.attachment.body!=='string')))))throw Error('Invalid correspondence.');
 const migrated=migrateCareer(c);
 for(const [id,state] of Object.entries(migrated.investigations)){
  const definition=cases.find(d=>d.id===id);
  if(!definition)throw Error('Save contains an investigation unavailable in this build.');
  if(!accessible(migrated,definition))throw Error('Save contains an investigation outside this career’s clearance.');
  const discovered=new Set(state.discovered);
  const evidence=new Set(definition.evidence.filter(record=>accessible(migrated,record)).map(record=>record.id));
  if(state.discovered.some(record=>!evidence.has(record)))throw Error('Save contains incompatible discovered evidence.');
  const conclusions=new Set(definition.conclusions.map(option=>option.id));
  const actions=new Set(definition.actions.map(option=>option.id));
  const hasEvidence=report=>report.evidence.every(record=>discovered.has(record));
  const {draft,reports}=state;
  if((draft.conclusion&&!conclusions.has(draft.conclusion))||(draft.action&&!actions.has(draft.action))||!hasEvidence(draft))
   throw Error('Save contains an incompatible report draft.');
  if(reports.some(report=>!conclusions.has(report.conclusion)||!actions.has(report.action)||!hasEvidence(report)))
   throw Error('Save contains an incompatible submitted report.');
 }
 return migrated;
}
