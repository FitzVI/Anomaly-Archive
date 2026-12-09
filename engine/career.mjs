import {assignmentUnlocked} from './progression.mjs?v=mission-02';
import {newInvestigation} from './investigation.mjs?v=mission-02';
export function migrateCareer(c){if(!c.investigations)c.investigations={};if(!c.readByCase)c.readByCase={};if(c.investigation){const id=c.investigation.id;if(!Object.hasOwn(c.investigations,id))c.investigations[id]=c.investigation;if(!Object.hasOwn(c.readByCase,id))c.readByCase[id]=c.readReports||0;delete c.investigation;delete c.readReports}return c}
export function stateFor(c,id){return Object.hasOwn(c.investigations,id)?c.investigations[id]:null}
export function activeCaseId(c){return Object.keys(c.investigations).find(id=>!stateFor(c,id).reports.length)||null}
export function accept(c,definition){if(!assignmentUnlocked(c,definition))return null;const existing=stateFor(c,definition.id);if(existing)return statusFor(c,definition.id)==='queued'?null:existing;if(activeCaseId(c))return null;return c.investigations[definition.id]=newInvestigation(definition)}
export function statusFor(c,id){const s=stateFor(c,id);return !s?'available':s.reports.length?'completed':id===activeCaseId(c)?'active':'queued'}
export function availableAssignments(c,cases){
 if(activeCaseId(c))return [];
 return cases.filter(definition=>!stateFor(c,definition.id)&&assignmentUnlocked(c,definition));
}
export function completedCount(c,cases){return cases.filter(d=>statusFor(c,d.id)==='completed').length}
export function unread(c,cases){return cases.reduce((n,d)=>n+Math.max(0,(stateFor(c,d.id)?.reports.length||0)-(c.readByCase[d.id]||0)),0)}
export function resetCase(c,id){if(!stateFor(c,id))return false;delete c.investigations[id];delete c.readByCase[id];return true}
