export function newInvestigation(c){return {id:c.id,discovered:c.evidence.filter(e=>e.source==='initial').map(e=>e.id),reports:[],draft:{conclusion:'',action:'',evidence:[]}}}
export function canEdit(s,mode){return s.reports.length===0||mode==='corrective'}
export function prerequisitesMet(state,record){
 return (!record.requires||state.discovered.includes(record.requires))&&
  (!record.requiresAny||record.requiresAny.some(id=>state.discovered.includes(id)));
}
export function discover(c,s,id,source){
 const record=c.evidence.find(e=>e.id===id);
 if(!record||record.source!==source||!prerequisitesMet(s,record))return false;
 for(const found of [id,...(record.delivers||[])])if(!s.discovered.includes(found))s.discovered.push(found);
 return true;
}
export function search(c,q){q=q.trim().toLowerCase();return q?c.evidence.filter(e=>e.source==='search'&&[e.title,e.keywords].join(' ').toLowerCase().includes(q)):[]}
export function scoreReport(c,draft){
 const evidence=[...new Set(draft.evidence)].filter(id=>c.evidence.some(e=>e.id===id));
 const accurate=draft.conclusion===c.correct;
 const contradictions=c.evaluation?.contradictions?.[draft.conclusion]||[];
 return {evidence,accurate,support:accurate?evidence.filter(id=>c.support.includes(id)).length:0,contradictory:evidence.filter(id=>contradictions.includes(id)).length};
}
export function submit(c,s,mode,draft){
 if(!canEdit(s,mode)||!c.conclusions.some(x=>x.id===draft.conclusion)||!c.actions.some(x=>x.id===draft.action)||!Array.isArray(draft.evidence)||draft.evidence.some(id=>!s.discovered.includes(id)))return null;
 const report={conclusion:draft.conclusion,action:draft.action,...scoreReport(c,draft),outcome:c.actions.find(x=>x.id===draft.action).outcome};
 s.reports.push(report);return report;
}
