// Public, non-canon training fixture. Not the commercial case or its solution.
export const trainingCase={
 id:'training-001',title:'The Missing Shipment — training simulation',
 training:true,guidance:'Supervisor: Open Databases and search the shipment identifier in your cargo manifest. Collect matching records, then return to Evidence and Requests.',
 briefing:'A training facility reports a missing equipment shipment. Reconcile the records and recommend a response.',
 evidence:[
 {id:'complaint',title:'Facility complaint',body:'Training depot reports that shipment SIM-42 has not arrived.',source:'initial'},
 {id:'manifest',title:'Cargo manifest',body:'Shipment ID: SIM-42. Twelve pump assemblies, destination Depot A.\n\nTo trace this shipment, open Databases and search for SIM-42.',source:'initial'},
 {id:'delivery',title:'Delivery confirmation',body:'SIM-42 marked delivered by automated scanner.',source:'initial'},
 {id:'email-dispatch',title:'Email record — Dispatch correspondence',format:'email',category:'Correspondence',reference:'EML-0184',origin:'Depot A / Receiving',fields:[['From','Depot A receiving desk'],['To','Central dispatch'],['Subject','SIM-42 delivery query']],body:'Our receiving team has not logged this shipment. Please verify the destination against the dispatch register before we escalate the discrepancy.',source:'search',keywords:'SIM-42 email correspondence dispatch receiving depot A'},
 {id:'routing',title:'Routing record',category:'Logistics',reference:'LOG-0043',origin:'Central Dispatch',body:'SIM-42 was assigned to Depot B after a routing entry error.',source:'search',keywords:'SIM-42 depot routing'},
 {id:'receipt',title:'Depot B receipt',body:'Depot B confirms receipt of twelve pump assemblies labeled SIM-42.',source:'request',requires:'routing'}
 ],
 conclusions:[{id:'error',label:'Routing error'},{id:'theft',label:'Theft'},{id:'unknown',label:'Insufficient evidence'}],
 actions:[{id:'recover',label:'Arrange cargo recovery',outcome:'A recovery request has been issued.'},{id:'refer',label:'Refer for further investigation',outcome:'The matter has been referred for review.'},{id:'close',label:'Close without further action',outcome:'No recovery action has been initiated.'}],
 evaluation:{contradictions:{theft:['routing','receipt']},responses:{
 sufficient:'Your documentation establishes the routing discrepancy and confirms receipt.',
 contradictory:'The attached records point toward a routing discrepancy rather than substantiating theft. Reconsider your determination.',
 unsupported:'The attached records do not establish theft. Review the shipment documentation before drawing a definitive conclusion.'
 }},
 correct:'error',support:['routing','receipt']
};
