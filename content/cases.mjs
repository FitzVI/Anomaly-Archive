import {trainingCase} from './training-case.mjs?v=skeleton-1';
import {replacementUnit} from './replacement-unit.mjs?v=mission-02-story';
import {secondSwipe} from './second-swipe.mjs?v=mission-03';
const reviewResponse='Review the available records before drawing a definitive conclusion.';
const fixtureEvaluation={
 evidenceLabels:{inconclusive:'Not sufficient to establish this conclusion',unsupported:'Not sufficient to establish this conclusion'},
 responses:{partial:reviewResponse,inconclusive:reviewResponse,unsupported:reviewResponse}
};
const fixture=(id,title,code,minClearance=0)=>({id,title,training:true,minClearance,briefing:'Non-canon clearance test. Verify the inspection record for '+code+'.',guidance:'Search the directory using the inspection identifier.',evidence:[{id:'notice',title:'Inspection notice',body:code+' requires verification.',source:'initial'},{id:'register',title:'Inspection register '+code,body:'Inspection completed and recorded.',source:'search',keywords:code,category:'Facilities'}],conclusions:[{id:'verified',label:'Inspection verified'},{id:'unknown',label:'Insufficient evidence'}],actions:[{id:'file',label:'File review',outcome:'Review recorded.'}],correct:'verified',support:['register'],evaluation:fixtureEvaluation});
export const cases=[{...trainingCase,evidence:[...trainingCase.evidence,{id:'restricted-note',title:'Restricted training memorandum',body:'Clearance test record. No canonical story information.',source:'search',keywords:'SIM-42 restricted memorandum',minClearance:1,category:'Correspondence'}]},fixture('training-002','Inspection verification — training simulation','SIM-73'),fixture('training-003','Register verification — training simulation','SIM-84'),fixture('training-004','Restricted inspection — training simulation','SIM-95',1),replacementUnit,secondSwipe];
