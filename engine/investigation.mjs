export function newInvestigation(c){return {id:c.id,discovered:c.evidence.filter(e=>e.source==='initial').map(e=>e.id),reports:[],draft:{conclusion:'',action:'',evidence:[]}}}
export function canEdit(s,mode){return s.reports.length===0||mode==='corrective'}
export function discover(c,s,id,source){const e=c.evidence.find(e=>e.id===id);if(!e||e.source!==source||(e.requires&&!s.discovered.includes(e.requires)))return false;if(!s.discovered.includes(id))s.discovered.push(id);return true}
export function search(c,q){q=q.trim().toLowerCase();return q?c.evidence.filter(e=>e.source==='search'&&[e.title,e.keywords].join(' ').toLowerCase().includes(q)):[]}
export function submit(c,s,mode,draft){
 if(!canEdit(s,mode)||!c.conclusions.some(x=>x.id===draft.conclusion)||!c.actions.some(x=>x.id===draft.action)||!Array.isArray(draft.evidence)||draft.evidence.some(id=>!s.discovered.includes(id)))return null;
 const evidence=[...new Set(draft.evidence)];
 const report={conclusion:draft.conclusion,action:draft.action,evidence,accurate:draft.conclusion===c.correct,support:draft.conclusion===c.correct?evidence.filter(id=>c.support.includes(id)).length:0,contradictory:draft.conclusion==='theft'?evidence.filter(id=>c.support.includes(id)).length:0,outcome:c.actions.find(x=>x.id===draft.action).outcome};
 s.reports.push(report);return report;
}
