import {accessible} from './progression.mjs';
import {newInvestigation} from './investigation.mjs';
export function migrateCareer(c){if(!c.investigations)c.investigations={};if(!c.readByCase)c.readByCase={};if(c.investigation){const id=c.investigation.id;if(!Object.hasOwn(c.investigations,id))c.investigations[id]=c.investigation;if(!Object.hasOwn(c.readByCase,id))c.readByCase[id]=c.readReports||0;delete c.investigation;delete c.readReports}return c}
export function stateFor(c,id){return Object.hasOwn(c.investigations,id)?c.investigations[id]:null}
export function activeCaseId(c){return Object.keys(c.investigations).find(id=>statusFor(c,id)==='active')||null}
export function accept(c,definition){const existing=stateFor(c,definition.id);if(existing)return existing;if(!accessible(c,definition)||activeCaseId(c))return null;return c.investigations[definition.id]=newInvestigation(definition)}
export function statusFor(c,id){const s=stateFor(c,id);return !s?'available':s.reports.length?'completed':'active'}
export function completedCount(c,cases){return cases.filter(d=>statusFor(c,d.id)==='completed').length}
export function unread(c,cases){return cases.reduce((n,d)=>n+Math.max(0,(stateFor(c,d.id)?.reports.length||0)-(c.readByCase[d.id]||0)),0)}
export function resetCase(c,id){if(!stateFor(c,id))return false;delete c.investigations[id];delete c.readByCase[id];return true}
