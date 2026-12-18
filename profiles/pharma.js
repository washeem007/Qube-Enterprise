/* ==========================================================================
   Qube Industry Profile — Pharma Co.
   Plain JS profile (works via file:// with <script>, zero fetch/JSON)
   ========================================================================== */
(function () {
  window.QUBE_PROFILES = window.QUBE_PROFILES || {};

  const SHARED_SHIFTS = [
    { id: 'sh-morn', name: 'Morning Shift', start: '06:00', end: '14:00', status: 'Active' },
    { id: 'sh-eve', name: 'Evening Shift', start: '14:00', end: '22:00', status: 'Active' },
    { id: 'sh-night', name: 'Night Shift', start: '22:00', end: '06:00', status: 'Active' }
  ];

  const SHARED_ROLES = [
    {
      id: 'quality_admin', name: 'Quality Admin', protected: true,
      permissions: ['org.view','org.create','org.edit','org.assign_modules','user.view','user.create','user.edit','role.view','role.manage','param.view','param.manage','prod.view','prod.manage','qual.exec','qual.approve']
    },
    {
      id: 'qa_manager', name: 'QA Manager', protected: false,
      permissions: ['org.view','org.edit','user.view','user.create','user.edit','role.view','param.view','param.manage','prod.view','prod.manage','qual.approve']
    },
    {
      id: 'tester', name: 'Tester', protected: false,
      permissions: ['org.view','param.view','prod.view','qual.exec']
    },
    {
      id: 'approver', name: 'Approver', protected: false,
      permissions: ['org.view','param.view','prod.view','qual.approve']
    }
  ];

  window.QUBE_PROFILES.pharma = {
    id: 'pharma',
    label: 'Pharmaceutical',
    orgName: 'Pharma Co.',
    orgCode: 'PC',
    description: 'Solid dose tablet compression, analytical lab testing, cleanroom & blister checks.',
    keyMeasure: { paramId: 'tp-wt', name: 'Tablet weight', unit: 'mg' },
    actors: {
      currentUser: 'Elena Karunaratne',
      currentRole: 'Quality Admin',
      currentEmail: 'elena.k@pharmaco.com',
      currentInitials: 'EK',
      tester: 'Harsha Bandara',
      approver: 'Vikram Gunawardena',
      qaManager: 'Dr. Sanjay Wijesekera'
    },
    shiftSchedules: [
      { id: 'ss-sd-247', subOrgId: 'ph-solid', name: 'Solid Dose 24/7 Three-Shift', pattern: 'Morning (06–14) · Evening (14–22) · Night (22–06)', status: 'Active' },
      { id: 'ss-ql-247', subOrgId: 'ph-lab', name: 'Quality Lab Three-Shift', pattern: 'Morning (06–14) · Evening (14–22) · Night (22–06)', status: 'Active' },
      { id: 'ss-ql-day', subOrgId: 'ph-lab', name: 'Quality Lab Day & Evening', pattern: 'Morning (06–14) · Evening (14–22)', status: 'Active' }
    ],
    buildCoreState: function () {
      const parameters = [
        { id: 'pm-twt', name: 'Tablet weight', category: 'Mechanical', dataType: 'Numeric', unit: 'mg', lower: 490, upper: 510, target: 500, status: 'Active' },
        { id: 'pm-hard', name: 'Hardness', category: 'Mechanical', dataType: 'Numeric', unit: 'N', lower: 80, upper: 120, target: 100, status: 'Active' },
        { id: 'pm-thk', name: 'Thickness', category: 'Mechanical', dataType: 'Numeric', unit: 'mm', lower: 4.8, upper: 5.2, target: 5.0, status: 'Active' },
        { id: 'pm-fri', name: 'Friability', category: 'Mechanical', dataType: 'Numeric', unit: '%', lower: 0, upper: 1.0, target: 0.4, status: 'Active' },
        { id: 'pm-dis', name: 'Disintegration time', category: 'Chemical', dataType: 'Numeric', unit: 'min', lower: 0, upper: 15, target: 8, status: 'Active' },
        { id: 'pm-lod', name: 'Moisture (LOD)', category: 'Chemical', dataType: 'Numeric', unit: '%', lower: 1.0, upper: 3.0, target: 2.0, status: 'Active' },
        { id: 'pm-rtemp', name: 'Room temperature', category: 'Thermal', dataType: 'Numeric', unit: '°C', lower: 15, upper: 25, target: 20, status: 'Active' },
        { id: 'pm-rhum', name: 'Room humidity', category: 'Thermal', dataType: 'Numeric', unit: '%', lower: 30, upper: 60, target: 45, status: 'Active' },
        { id: 'pm-bseal', name: 'Blister seal intact', category: 'Visual', dataType: 'Yes/No', unit: '—', lower: null, upper: null, target: null, expected: 'Yes', status: 'Active' },
        { id: 'pm-print', name: 'Batch, expiry and label printed correctly', category: 'Traceability', dataType: 'Yes/No', unit: '—', lower: null, upper: null, target: null, expected: 'Yes', status: 'Active' }
      ];

      const products = [
        {
          id: 'p-para', name: 'Paracetamol 500 mg tablet', ownerUnitId: 'ph-solid', status: 'Active',
          variants: [
            {
              id: 'v-para-b10', name: 'Blister of 10', sku: 'PAR-500-B10', status: 'Active',
              assignedParams: [
                { paramId: 'pm-twt', unit: 'mg', lower: 490, upper: 510, target: 500 },
                { paramId: 'pm-hard', unit: 'N', lower: 80, upper: 120, target: 100 },
                { paramId: 'pm-thk', unit: 'mm', lower: 4.8, upper: 5.2, target: 5.0 },
                { paramId: 'pm-bseal', unit: '—', lower: null, upper: null, target: null },
                { paramId: 'pm-print', unit: '—', lower: null, upper: null, target: null }
              ]
            },
            {
              id: 'v-para-bt100', name: 'Bottle of 100', sku: 'PAR-500-BT100', status: 'Active',
              assignedParams: [
                { paramId: 'pm-twt', unit: 'mg', lower: 490, upper: 510, target: 500 },
                { paramId: 'pm-hard', unit: 'N', lower: 85, upper: 120, target: 102 },
                { paramId: 'pm-thk', unit: 'mm', lower: 4.8, upper: 5.2, target: 5.0 },
                { paramId: 'pm-print', unit: '—', lower: null, upper: null, target: null }
              ]
            }
          ]
        },
        {
          id: 'p-amox', name: 'Amoxicillin 500 mg capsule', ownerUnitId: 'ph-solid', status: 'Active',
          variants: [
            {
              id: 'v-amox-b10', name: 'Blister of 10', sku: 'AMX-500-B10', status: 'Active',
              assignedParams: [
                { paramId: 'pm-dis', unit: 'min', lower: 0, upper: 15, target: 8 },
                { paramId: 'pm-lod', unit: '%', lower: 1.0, upper: 3.0, target: 2.0 },
                { paramId: 'pm-bseal', unit: '—', lower: null, upper: null, target: null }
              ]
            }
          ]
        }
      ];

      const units = [
        {
          id: 'ph-root', name: 'Pharma Co.', code: 'PC', type: 'Organisation', parentId: null, status: 'Active', location: 'Headquarters',
          directUsers: ['u1', 'u2'], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'ph-solid', name: 'Solid Dose Plant', code: 'SD', type: 'Sub-organisation', parentId: 'ph-root', status: 'Active', location: 'Plant 1 — GMP Block',
          directUsers: ['u1', 'u2', 'u3', 'u4', 'u5'], directProducts: ['p-para', 'p-amox'], directModules: ['quality'], directShiftSchedule: 'ss-sd-247',
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'ph-gran', name: 'Granulation', code: 'GR', type: 'Unit', parentId: 'ph-solid', status: 'Active', location: 'Cleanroom Suite 1',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'ph-comp2', name: 'Compression Line 2', code: 'C2', type: 'Unit', parentId: 'ph-solid', status: 'Active', location: 'Cleanroom Suite 2',
          directUsers: [], directProducts: ['p-para'], directModules: [], directShiftSchedule: null,
          inheritMode: { products: false, users: true, shifts: true }
        },
        {
          id: 'ph-coat', name: 'Coating', code: 'CT', type: 'Unit', parentId: 'ph-solid', status: 'Active', location: 'Cleanroom Suite 3',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'ph-blist', name: 'Blister Packing', code: 'BP', type: 'Unit', parentId: 'ph-solid', status: 'Active', location: 'Secondary Packaging Suite',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'ph-lab', name: 'Quality Lab', code: 'QL', type: 'Sub-organisation', parentId: 'ph-root', status: 'Active', location: 'Analytical QC Wing',
          directUsers: ['u1', 'u3', 'u5'], directProducts: ['p-para', 'p-amox'], directModules: ['quality'], directShiftSchedule: 'ss-ql-247',
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'ph-bench1', name: 'Lab Bench 1', code: 'LB1', type: 'Unit', parentId: 'ph-lab', status: 'Active', location: 'QC Lab — Physical Testing',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        }
      ];

      const users = [
        { id: 'u1', name: 'Elena Karunaratne', email: 'elena.k@pharmaco.com', empId: 'EMP-3001', role: 'Quality Admin', status: 'Active', units: ['ph-root', 'ph-solid', 'ph-lab'] },
        { id: 'u2', name: 'Dr. Sanjay Wijesekera', email: 'sanjay.w@pharmaco.com', empId: 'EMP-3002', role: 'QA Manager', status: 'Active', units: ['ph-root', 'ph-solid'] },
        { id: 'u3', name: 'Harsha Bandara', email: 'harsha.b@pharmaco.com', empId: 'EMP-3003', role: 'Tester', status: 'Active', units: ['ph-solid', 'ph-lab'] },
        { id: 'u4', name: 'Anjali Senanayake', email: 'anjali.s@pharmaco.com', empId: 'EMP-3004', role: 'Tester', status: 'Active', units: ['ph-solid'] },
        { id: 'u5', name: 'Vikram Gunawardena', email: 'vikram.g@pharmaco.com', empId: 'EMP-3005', role: 'Approver', status: 'Active', units: ['ph-solid', 'ph-lab'] }
      ];

      return {
        scope: 'all',
        units,
        unitTypes: [
          { id: 'ut1', name: 'Organisation', system: true, inUse: true },
          { id: 'ut2', name: 'Sub-organisation', system: true, inUse: true },
          { id: 'ut3', name: 'Unit', system: true, inUse: true },
          { id: 'ut4', name: 'Cleanroom Suite', system: false, inUse: false }
        ],
        users,
        roles: JSON.parse(JSON.stringify(SHARED_ROLES)),
        parameters,
        products,
        modules: [
          { id: 'quality', name: 'Quality Management', desc: 'In-process GMP controls, lab checks, and batch approvals', status: 'Active' },
          { id: 'energy', name: 'Energy Management', desc: 'HVAC and cleanroom utility monitoring', status: 'Available' },
          { id: 'oee', name: 'OEE', desc: 'Overall Equipment Effectiveness', status: 'Available' },
          { id: 'shopfloor', name: 'Operations Management', desc: 'Shift handovers and active runs', status: 'Available' },
          { id: 'maintenance', name: 'Maintenance Management', desc: 'Calibration and preventive maintenance', status: 'Available' },
          { id: 'early-warning', name: 'Early Warning System', desc: 'Environmental & weight drift alerts', status: 'Available' },
          { id: 'reporting', name: 'Reporting & Analytics', desc: 'Compliance reports and trend charts', status: 'Available' }
        ]
      };
    },
    buildQualityState: function () {
      const D = window.QubeDates;
      const units = [
        { id: 'ph-gran', name: 'Granulation', parent: 'Solid Dose Plant' },
        { id: 'ph-comp2', name: 'Compression Line 2', parent: 'Solid Dose Plant' },
        { id: 'ph-coat', name: 'Coating', parent: 'Solid Dose Plant' },
        { id: 'ph-blist', name: 'Blister Packing', parent: 'Solid Dose Plant' },
        { id: 'ph-bench1', name: 'Lab Bench 1', parent: 'Quality Lab' }
      ];

      const products = [
        { id: 'p-para', name: 'Paracetamol 500 mg tablet', variants: ['Blister of 10', 'Bottle of 100'] },
        { id: 'p-amox', name: 'Amoxicillin 500 mg capsule', variants: ['Blister of 10'] }
      ];

      const tests = [
        {
          id: 't-phys', name: 'Tablet Physical Check', scope: 'Product', rev: 3, status: 'Active',
          params: [
            { id: 'tp-wt', name: 'Tablet weight', mode: 'Multi (3)', type: 'Numeric', unit: 'mg', lsl: 490, target: 500, usl: 510, required: true },
            { id: 'tp-hard', name: 'Hardness', mode: 'Single', type: 'Numeric', unit: 'N', lsl: 80, target: 100, usl: 120, required: true },
            { id: 'tp-thk', name: 'Thickness', mode: 'Single', type: 'Numeric', unit: 'mm', lsl: 4.8, target: 5.0, usl: 5.2, required: true }
          ]
        },
        {
          id: 't-lab', name: 'Lab Check', scope: 'Non-Product', rev: 2, status: 'Active',
          params: [
            { id: 'lb-fri', name: 'Friability', mode: 'Single', type: 'Numeric', unit: '%', lsl: 0, target: 0.4, usl: 1.0, required: true },
            { id: 'lb-dis', name: 'Disintegration time', mode: 'Single', type: 'Numeric', unit: 'min', lsl: 0, target: 8, usl: 15, required: true },
            { id: 'lb-lod', name: 'Moisture (LOD)', mode: 'Single', type: 'Numeric', unit: '%', lsl: 1.0, target: 2.0, usl: 3.0, required: true }
          ]
        },
        {
          id: 't-room', name: 'Room Conditions', scope: 'Non-Product', rev: 2, status: 'Active',
          params: [
            { id: 'rm-temp', name: 'Room temperature', mode: 'Single', type: 'Numeric', unit: '°C', lsl: 15, target: 20, usl: 25, required: true },
            { id: 'rm-hum', name: 'Room humidity', mode: 'Single', type: 'Numeric', unit: '%', lsl: 30, target: 45, usl: 60, required: true }
          ]
        },
        {
          id: 't-pack', name: 'Packing Check', scope: 'Non-Product', rev: 2, status: 'Active',
          params: [
            { id: 'pk-seal', name: 'Blister seal intact', mode: 'Single', type: 'Yes/No', labels: ['Yes', 'No'], expected: 'Yes', unit: '', lsl: null, target: null, usl: null, required: true },
            { id: 'pk-print', name: 'Batch, expiry and label printed correctly', mode: 'Single', type: 'Yes/No', labels: ['Yes', 'No'], expected: 'Yes', unit: '', lsl: null, target: null, usl: null, required: true }
          ]
        }
      ];

      const testGroups = [
        { id: 'tg-c2-m', name: 'Compression Line 2 — Morning', unitId: 'ph-comp2', testIds: ['t-phys', 't-room'], status: 'Active' },
        { id: 'tg-c2-e', name: 'Compression Line 2 — Evening', unitId: 'ph-comp2', testIds: ['t-phys', 't-room'], status: 'Active' },
        { id: 'tg-lab-m', name: 'Lab Bench 1 — Morning', unitId: 'ph-bench1', testIds: ['t-lab', 't-room'], status: 'Active' },
        { id: 'tg-bp-e', name: 'Blister Packing — Evening', unitId: 'ph-blist', testIds: ['t-pack', 't-room'], status: 'Active' }
      ];

      const runs = [
        { id: 'r-ph1', unitId: 'ph-comp2', product: 'Paracetamol 500 mg tablet', variant: 'Blister of 10', started: D.shortFromMs(D.msAgo(155)), startedBy: 'Harsha Bandara', ended: null, status: 'Running' },
        { id: 'r-ph0', unitId: 'ph-comp2', product: 'Amoxicillin 500 mg capsule', variant: 'Blister of 10', started: D.dayShort(-1, '06:10'), startedBy: 'Anjali Senanayake', ended: D.dayShort(-1, '13:50'), status: 'Ended' }
      ];

      const batches = [
        { id: 'B-24117', unitId: 'ph-comp2', product: 'Paracetamol 500 mg tablet', variant: 'Blister of 10', started: D.shortFromMs(D.msAgo(165)), startedBy: 'Harsha Bandara', finished: null, status: 'Active', notes: 'Active compression batch' },
        { id: 'B-24112', unitId: 'ph-comp2', product: 'Amoxicillin 500 mg capsule', variant: 'Blister of 10', started: D.dayShort(-1, '06:00'), startedBy: 'Anjali Senanayake', finished: D.dayShort(-1, '13:55'), status: 'Finished', notes: 'Released by QA' }
      ];

      const phLivePlan = D.msAgo(92), phLiveStart = D.msAgo(70), phLiveFirst = D.msAgo(60);
      const phPendPlan = D.msAgo(145), phPendStart = D.msAgo(118), phPendFirst = D.msAgo(110), phPendSub = D.msAgo(46);
      const phAppPlan = D.msAgo(215), phAppStart = D.msAgo(190), phAppFirst = D.msAgo(178), phAppSub = D.msAgo(122), phAppDone = D.msAgo(84);

      const instances = [
        {
          id: 'inst-ph-live', groupId: 'tg-c2-e', groupName: 'Compression Line 2 — Evening',
          unitId: 'ph-comp2', date: D.todayFull(), shift: 'Evening Shift (14:00–22:00)',
          runId: 'r-ph1', batchId: 'B-24117', status: 'In progress',
          startedBy: 'Harsha Bandara', plannedAtMs: phLivePlan, startedAtMs: phLiveStart, firstTestAtMs: phLiveFirst,
          submittedBy: null, submittedAt: null, submittedAtMs: null, approvedAtMs: null, selfSubmitted: false, reviewerNote: '',
          executions: {
            't-phys': [
              {
                id: 'ex-ph-p2', num: 2, time: D.shortFromMs(D.msAgo(16)), by: 'Harsha Bandara', status: 'In progress', note: '',
                values: { 'tp-wt': [501, 499, ''], 'tp-hard': 102, 'tp-thk': 5.0 }
              },
              {
                id: 'ex-ph-p1', num: 1, time: D.shortFromMs(D.msAgo(52)), by: 'Harsha Bandara', status: 'Submitted', note: 'Station 4 weight exceeded 510 mg — die fill adjusted',
                values: { 'tp-wt': [500, 503, 513], 'tp-hard': 99, 'tp-thk': 5.0 }
              }
            ],
            't-room': [
              {
                id: 'ex-ph-r1', num: 1, time: D.shortFromMs(D.msAgo(40)), by: 'Harsha Bandara', status: 'Submitted', note: 'Cleanroom differential pressure normal',
                values: { 'rm-temp': 20.4, 'rm-hum': 44 }
              }
            ]
          }
        },
        {
          id: 'inst-ph-pend', groupId: 'tg-bp-e', groupName: 'Blister Packing — Evening',
          unitId: 'ph-blist', date: D.todayFull(), shift: 'Evening Shift (14:00–22:00)',
          runId: null, batchId: null, status: 'Pending approval',
          startedBy: 'Anjali Senanayake', plannedAtMs: phPendPlan, startedAtMs: phPendStart, firstTestAtMs: phPendFirst,
          submittedBy: 'Anjali Senanayake', submittedAt: D.shortFromMs(phPendSub), submittedAtMs: phPendSub, approvedAtMs: null, selfSubmitted: false, reviewerNote: '',
          executions: {
            't-pack': [
              {
                id: 'ex-ph-pk1', num: 1, time: D.shortFromMs(D.msAgo(64)), by: 'Anjali Senanayake', status: 'Submitted', note: 'Blister leak test and print check verified',
                values: { 'pk-seal': 'Yes', 'pk-print': 'Yes' }
              }
            ],
            't-room': [
              {
                id: 'ex-ph-pk2', num: 1, time: D.shortFromMs(D.msAgo(58)), by: 'Anjali Senanayake', status: 'Submitted', note: '',
                values: { 'rm-temp': 20.1, 'rm-hum': 45 }
              }
            ]
          }
        },
        {
          id: 'inst-ph-app', groupId: 'tg-lab-m', groupName: 'Lab Bench 1 — Morning',
          unitId: 'ph-bench1', date: D.todayFull(), shift: 'Morning Shift (06:00–14:00)',
          runId: null, batchId: null, status: 'Approved',
          startedBy: 'Harsha Bandara', plannedAtMs: phAppPlan, startedAtMs: phAppStart, firstTestAtMs: phAppFirst,
          submittedBy: 'Harsha Bandara', submittedAt: D.shortFromMs(phAppSub), submittedAtMs: phAppSub, approvedAtMs: phAppDone, selfSubmitted: false, reviewerNote: 'Analytical results within specification',
          executions: {
            't-lab': [
              {
                id: 'ex-ph-lb1', num: 1, time: D.shortFromMs(D.msAgo(156)), by: 'Harsha Bandara', status: 'Submitted', note: 'Composite sample of 20 tablets tested',
                values: { 'lb-fri': 0.35, 'lb-dis': 7.5, 'lb-lod': 1.9 }
              }
            ],
            't-room': [
              {
                id: 'ex-ph-lb2', num: 1, time: D.shortFromMs(D.msAgo(148)), by: 'Harsha Bandara', status: 'Submitted', note: '',
                values: { 'rm-temp': 20.0, 'rm-hum': 43 }
              }
            ]
          }
        }
      ];

      const reportConfigs = [
        { id: 'rc-ph1', name: 'Certificate of Analysis — Solid Dose', groupName: 'Lab Bench 1 — Morning', items: 5, classification: 'External / Audit', updatedBy: 'Dr. Sanjay Wijesekera', updatedAt: D.dayFull(0) },
        { id: 'rc-ph2', name: 'In-Process Compression Summary', groupName: 'Compression Line 2 — Morning', items: 5, classification: 'Confidential', updatedBy: 'Elena Karunaratne', updatedAt: D.dayFull(-2) }
      ];

      return { unitScope: 'all', units, products, shifts: JSON.parse(JSON.stringify(SHARED_SHIFTS)), tests, testGroups, runs, batches, instances, reportConfigs };
    }
  };
})();
