export const levels=[{name:'Public Operations',clearance:'Public',required:3},{name:'Special Investigations',clearance:'Special',required:4}];
export const rank=c=>Number.isInteger(c.clearanceLevel)&&levels[c.clearanceLevel]?c.clearanceLevel:0;
export const accessible=(c,d)=>rank(c)>=(d.minClearance||0);
export const assignmentUnlocked=(c,d)=>accessible(c,d)&&
 (!d.prerequisite||Boolean(c.investigations?.[d.id]||c.investigations?.[d.prerequisite]?.reports.length));
export const visibleCases=(c,cases)=>cases.filter(d=>assignmentUnlocked(c,d));
export function eligible(c,cases,config=levels){const n=rank(c);return !!config[n+1]&&cases.filter(d=>(d.minClearance||0)===n&&d.required!==false&&c.investigations?.[d.id]?.reports.length).length>=config[n].required}
export function offer(c,cases){const n=rank(c);c.promotions??=[];if(eligible(c,cases)&&!c.promotions.some(p=>p.from===n))c.promotions.push({from:n,to:n+1,read:false,accepted:false});return c.promotions}
export function acceptPromotion(c,cases){const p=offer(c,cases).find(p=>p.from===rank(c)&&!p.accepted);if(!p||!eligible(c,cases))return false;p.accepted=true;p.read=true;c.clearanceLevel=p.to;return true}
