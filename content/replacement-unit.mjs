const worksheet = {
  id: 'worksheet', reference: 'COM-E2-0540', title: 'Operational test worksheet', source: 'search',
  keywords: '4127 ACU-4127 East Concourse Bay E2 operational test commissioning', origin: 'Station Testing',
  fields: [['Time', '05:40 IST'], ['Asset', 'ACU-4127'], ['Location', 'East Concourse / Bay E2'], ['Result', 'Pass']],
  body: 'Unit ACU-4127 was tested in place. The worksheet covers the unit identified above.'
};

const photo = {
  id: 'installation-photo', reference: 'PHOTO-E2-0641', title: 'Installation photo transcription', source: 'mail',
  origin: 'Station Maintenance', fields: [['Time', '06:41 IST'], ['Plate', 'ACU-4172'], ['Wall marker', 'EAST CONCOURSE / BAY E2']],
  body: 'The equipment plate and the wall marker are both visible in the frame. The plate is photographed from the aisle beside the installed unit.'
};

const handoff = {
  id: 'swap-handoff', reference: 'SHOP-E2-0632', title: 'Emergency swap handoff', source: 'request',
  requiresAny: ['installation-photo', 'registry-spare'], delivers: ['retest'],
  origin: 'Station Maintenance', fields: [['Time', '06:32 IST'], ['Removed', 'ACU-4127'], ['Installed', 'ACU-4172'], ['Location', 'East Concourse / Bay E2']],
  body: 'ACU-4127 went out of service at 06:05. We fitted the fleet spare at 06:32. The passed worksheet in the station packet was signed before the replacement.'
};

const retest = {
  id: 'retest', reference: 'QUEUE-E2-0712', title: 'Retest queue entry', source: 'followup',
  origin: 'Station Testing', fields: [['Time', '07:12 IST'], ['Asset', 'ACU-4172'], ['Status', 'Queued']],
  body: 'The newly installed unit is still awaiting its operational test. No accepted result is attached to this entry.'
};

export const replacementUnit = {
  id: 'intro-replacement-unit',
  title: 'The Replacement Unit',
  location: {planet: 'Ordel', site: 'Harbor Transit Terminal'},
  prerequisite: 'training-001',
  required: false,
  reportPrompts: {
    finding: 'Did the installed unit pass its operational test? Choose the finding that matches the records.',
    evidence: 'Choose records that identify the installed unit and show which unit the test result covers. Only checked records go into your report.',
    action: 'Decide whether the east concourse can reopen now or should stay closed while the station verifies the unit.'
  },
  briefing: 'Station Operations requests clearance to reopen the east concourse. Its test packet contains a serial discrepancy. Determine which unit is installed, whether the test result applies, and what clearance Public Operations can issue. The west concourse remains in service.',
  guidance: 'The packet and the optional supervisor hint are in Communications. Compare the station records against the Central Records Directory.',
  openingMail: [
    {
      id: 'reopening-request', from: 'Station Operations', subject: 'East Concourse reopening request',
      body: 'The east concourse is ready for your review. We believe the equipment serial in the photograph was transposed when the reopening packet was assembled. The west concourse remains open. Please confirm whether we can resume normal service.',
      attachment: photo
    },
    {
      id: 'supervisor-note', from: 'Public Operations Supervisor', subject: 'Supervisor note — optional hint',
      body: 'If the documents disagree, identify which one shows a unit physically in the bay. Compare when it was recorded with the time on the operational test worksheet.'
    }
  ],
  requestMail: {
    'swap-handoff': {
      from: 'Station Maintenance', subject: 'Response — East Concourse swap',
      body: 'Here is the maintenance handoff you requested. The testing desk has also supplied the queue entry for the replacement unit.',
      attachment: retest
    }
  },
  evidence: [
    {
      id: 'reopening-packet', reference: 'OPS-E2-0705', title: 'Reopening packet', source: 'initial',
      origin: 'Station Operations', fields: [['Time', '07:05 IST'], ['Listed asset', 'ACU-4127'], ['Submitted certification', 'COM-E2-0540']],
      body: 'East Concourse clearance requested for the morning service cycle. The asset entry identifies ACU-4127 and links to its passing operational test worksheet. Operations believes the photograph shows a clerical transposition.'
    },
    photo,
    {
      id: 'registry-original', reference: 'REG-4127', title: 'Asset registry — ACU-4127', source: 'search',
      keywords: 'ACU-4127 ACU-4172 serial registry air circulation Bay E2', origin: 'IMDH Asset Registry',
      fields: [['Asset', 'ACU-4127'], ['Class', 'Air-circulation unit'], ['Listed location', 'East Concourse / Bay E2']],
      body: 'The posted record still lists 4127 as assigned to Bay E2.'
    },
    {
      id: 'registry-spare', reference: 'REG-4172', title: 'Asset registry — ACU-4172', source: 'search',
      keywords: 'ACU-4127 ACU-4172 serial registry air circulation spare Bay E2', origin: 'IMDH Asset Registry',
      fields: [['Asset', 'ACU-4172'], ['Class', 'Air-circulation unit'], ['Listed status', 'Fleet spare']],
      body: '4127 and 4172 are separately registered units of the same class. Station Maintenance holds any emergency transfer paperwork before posting.'
    },
    worksheet, handoff, retest
  ],
  conclusions: [
    {id: 'typo', label: 'The unit matches the packet. The discrepancy is a typo.'},
    {id: 'replacement', label: 'A replacement is installed. The pass belongs to the previous unit.'},
    {id: 'unknown', label: 'The records are insufficient to resolve the discrepancy.'}
  ],
  actions: [
    {id: 'hold', label: 'Keep the East Concourse closed until the unit passes its operational test', outcome: 'Station Operations keeps the east concourse closed and requests a corrected test packet.'},
    {id: 'refer', label: 'Refer for immediate on-site verification', outcome: 'Clearance remains on hold. A witnessed serial check and test result are requested.'},
    {id: 'clear', label: 'Accept the packet and clear the east concourse', outcome: 'Station Operations can schedule reopening. The supervisor flags that the test result applies to a different asset.'}
  ],
  correct: 'replacement',
  support: ['installation-photo', 'swap-handoff', 'worksheet', 'retest'],
  supportGroups: [['installation-photo', 'swap-handoff'], ['worksheet', 'retest']],
  feedback: [
    'You documented the installed unit and which unit the pass covers.',
    'The report needs evidence of which unit was installed.',
    'The report needs a record showing which unit passed or whether the replacement is still awaiting its test.'
  ],
  actionFeedback: {
    hold: 'Holding clearance keeps the reopening decision tied to a valid result.',
    refer: 'Independent verification is an acceptable response to a disputed packet.',
    clear: 'The prior pass does not establish that the replacement is ready for service.'
  }
};
