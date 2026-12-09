export function assignmentStatus(career){return !career.investigation?'available':career.investigation.reports.length?'completed':'active'}
import { scoreReport } from './investigation.mjs?v=skeleton-1';
export function evaluate(c,r){
 const {accurate,support,contradictory,evidence}=scoreReport(c,r), rule=c.evaluation||{};
 const unknown=r.conclusion===(rule.inconclusive||'unknown');
 const sufficient=accurate&&support>=(rule.minimumSupport??c.support.length);
 const fact=accurate?'Correct':unknown?'Inconclusive':'Requires review';
 const relevance=evidence.length?'Relevant records attached ('+evidence.length+')':'No records attached';
 const result=accurate?(sufficient?'Sufficient':support?'Partial':'Insufficient'):unknown?'Context for further review':contradictory?'Contradicts selected conclusion':'Does not establish selected conclusion';
 const responseKey=accurate?(sufficient?'sufficient':'partial'):unknown?'inconclusive':contradictory?'contradictory':'unsupported';
 const defaults={sufficient:'Your documentation supports the determination.',partial:'Your determination requires stronger supporting records.',inconclusive:'Further review is appropriate when the available records do not establish a cause.',contradictory:'The attached records contradict the selected conclusion. Reconsider your determination.',unsupported:'Review the available records before drawing a definitive conclusion.'};
 return {fact,relevance,evidence:rule.evidenceLabels?.[responseKey]||result,response:rule.responses?.[responseKey]||defaults[responseKey]};
}
export function unreadCount(career){return Math.max(0,(career.investigation?.reports.length||0)-(career.readReports||0))}

export function resetTraining(career){if(career.investigation?.id!=='training-001')return false;delete career.investigation;delete career.readReports;return true}
