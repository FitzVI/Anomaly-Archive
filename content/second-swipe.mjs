const route = {
  id: 'route', title: 'Ordel transit route', reference: 'ORD-RT-018',
  format: 'route', source: 'search', category: 'Logistics', origin: 'Transit Desk',
  keywords: 'M-184 North Quay Basin Exchange route map travel Ordel',
  route: { from: 'North Quay', to: 'Basin Exchange', duration: '18 min minimum' },
  body: 'The quickest authorized route between the two staff access points takes 18 minutes.'
};

const accessLog = {
  id: 'log', title: 'Maintenance credential access log', reference: 'ORD-AC-031', source: 'initial',
  origin: 'Station Security',
  fields: [
    ['Credential', 'M-184'],
    ['08:11:06 IST', 'North Quay service room · Access granted'],
    ['08:14:22 IST', 'Basin Exchange staff corridor · Access granted']
  ],
  body: 'Compare the Ordel transit route and archived cameras NQ-04 and BX-02. The access log and both cameras were checked against the same time service. The largest recorded difference was one second.'
};

const northQuay = {
  id: 'north', title: 'North Quay CCTV footage', reference: 'NQ-04',
  format: 'video', source: 'search', category: 'Surveillance', origin: 'Station Security',
  keywords: 'M-184 North Quay service room CCTV camera NQ-04',
  fields: [['Location', 'North Quay service room'], ['Window', '08:14:30–08:14:34 IST']],
  body: 'The site supervisor identified the worker in this clip as the technician assigned credential M-184.',
  media: {
    path: 'assets/mission-03/north-quay.mp4',
    label: 'North Quay service room camera',
    transcript: 'The assigned technician is at the service cabinet throughout the clip.'
  }
};

const basinExchange = {
  id: 'basin', title: 'Basin Exchange CCTV footage', reference: 'BX-02',
  format: 'video', source: 'search', category: 'Surveillance', origin: 'Station Security',
  keywords: 'M-184 Basin Exchange staff corridor CCTV camera BX-02',
  fields: [['Location', 'Basin Exchange staff corridor'], ['Window', '08:14:15–08:14:30 IST']],
  media: {
    path: 'assets/mission-03/basin-exchange.mp4',
    version: 'door-motion',
    label: 'Basin Exchange staff corridor camera',
    transcript: 'At 08:14:22 IST the reader light turns green for one second. The door cracks inward just after the light changes, then closes. Nobody passes through the doorway.'
  }
};

export const secondSwipe = {
  id: 'intro-second-swipe',
  title: 'The Second Swipe',
  prerequisite: 'intro-replacement-unit',
  required: false,
  briefing: 'Station Security flagged the same maintenance credential at two stations. Both entries say access was granted. Determine what the second entry establishes and recommend what Operations should do.',
  guidance: 'Read the access log under Evidence. Search the Central Records Directory for M-184 to find the route map and camera records.',
  evidence: [accessLog, route, northQuay, basinExchange],
  reportPrompts: {
    finding: 'What can you verify about the second access entry?',
    evidence: 'Attach the access log, route map and camera records that support your finding.',
    action: 'What should Operations do about the disputed entry?',
    actionLabel: 'Recommended action'
  },
  conclusions: [
    { id: 'entered', label: 'The technician entered Basin Exchange.' },
    { id: 'unverified', label: 'The door opened briefly, but the footage shows no one entering.' },
    { id: 'copied', label: 'Someone used a copied credential to enter.' }
  ],
  actions: [
    { id: 'confirm', label: 'Mark the entry as confirmed.', outcome: 'Operations receives the entry as confirmed.' },
    { id: 'review', label: 'Preserve the records and refer the disputed event to Station Security.', outcome: 'Station Security retains the records for follow-up. The cause remains open.' },
    { id: 'discard', label: 'Recommend removing the duplicate entry.', outcome: 'Operations receives a request to remove the disputed entry.' }
  ],
  correct: 'unverified',
  support: ['log', 'route', 'north', 'basin'],
  supportGroups: [['log'], ['route'], ['north'], ['basin']],
  feedback: [
    'You documented the timing discrepancy and showed that the door opened without anyone entering.',
    'Attach the access log to establish what each reader recorded.',
    'Attach the route map to establish the minimum travel time.',
    'Attach the North Quay footage to establish where the technician was.',
    'Attach the Basin Exchange footage to establish what happened at the door.'
  ],
  actionFeedback: {
    confirm: 'The footage shows the door opening, but nobody passes through.',
    review: 'Preserving the conflicting records gives Station Security a basis for further investigation.',
    discard: 'Keep the disputed entry available for comparison with the footage.'
  }
};
