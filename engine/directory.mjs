import {statusFor} from './career.mjs?v=010.1';
import {accessible} from './progression.mjs';
export const categories=['All records','Correspondence','Logistics','Facilities','Personnel','Surveillance'];
export function searchDirectory(records,query,category='All records'){const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);if(!terms.length)return [];return records.filter(r=>(category==='All records'||r.category===category)&&terms.every(t=>[r.id,r.title,r.department,r.keywords].join(' ').toLowerCase().includes(t)))}
export function buildDirectory(publicRecords,definition,state){const base=publicRecords.map(([title,body],i)=>({id:'PUB-00'+(i+1),title,body,department:'Public Operations',category:'Facilities',keywords:title+' '+body}));return [...base,...caseRecords(definition,state)]}
export function caseRecords(d,s){if(!s||s.id!==d.id)return [];return d.evidence.filter(e=>e.source==='search'&&(!e.requires||s.discovered.includes(e.requires))).map(e=>({...e,caseId:d.id,recordId:e.id,id:e.reference||d.id+'/'+e.id,category:e.category||'Facilities',department:e.origin||'Public Operations'}))}
export function careerDirectory(publicRecords,cases,career){return [...buildDirectory(publicRecords,{},null),...cases.flatMap(d=>accessible(career,d)&&statusFor(career,d.id)!=='queued'?caseRecords(d,career.investigations[d.id]).filter(e=>accessible(career,e)):[])]}
