/* ==========================================================================
   Qube Industry Profile — Food Co.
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

  window.QUBE_PROFILES.food = {
    id: 'food',
    label: 'Food',
    orgName: 'Food Co.',
    orgCode: 'FC',
    description: 'Central kitchen batches plus quick-service restaurant station & hygiene checklists.',
    keyMeasure: { paramId: 'cs-fridge', name: 'Fridge temperature', unit: '°C' },
    actors: {
      currentUser: 'Tariq Hassan',
      currentRole: 'Quality Admin',
      currentEmail: 'tariq.hassan@foodco.com',
      currentInitials: 'TH',
      tester: 'Arjun Mendis',
      approver: 'Priya Ratnayake',
      qaManager: 'Sonia De Silva'
    },
    shiftSchedules: [
      { id: 'ss-ck-247', subOrgId: 'food-ck', name: 'Central Kitchen Three-Shift', pattern: 'Morning (06–14) · Evening (14–22) · Night (22–06)', status: 'Active' },
      { id: 'ss-rc-247', subOrgId: 'food-rest', name: 'Restaurant Operations Three-Shift', pattern: 'Morning (06–14) · Evening (14–22) · Night (22–06)', status: 'Active' },
      { id: 'ss-rc-day', subOrgId: 'food-rest', name: 'Restaurant Day & Evening', pattern: 'Morning (06–14) · Evening (14–22)', status: 'Active' }
    ],
    buildCoreState: function () {
      const parameters = [
        { id: 'pm-pcore', name: 'Patty core temperature', category: 'Thermal', dataType: 'Numeric', unit: '°C', lower: 74, upper: 85, target: 77, status: 'Active' },
        { id: 'pm-pwt', name: 'Patty weight', category: 'Mechanical', dataType: 'Numeric', unit: 'g', lower: 110, upper: 116, target: 113, status: 'Active' },
        { id: 'pm-foil', name: 'Fryer oil temperature', category: 'Thermal', dataType: 'Numeric', unit: '°C', lower: 170, upper: 180, target: 175, status: 'Active' },
        { id: 'pm-oqual', name: 'Oil quality (polar compounds)', category: 'Chemical', dataType: 'Numeric', unit: '%', lower: 0, upper: 25, target: 15, status: 'Active' },
        { id: 'pm-fridge', name: 'Fridge temperature', category: 'Thermal', dataType: 'Numeric', unit: '°C', lower: 1, upper: 4, target: 3, status: 'Active' },
        { id: 'pm-freeze', name: 'Freezer temperature', category: 'Thermal', dataType: 'Numeric', unit: '°C', lower: -22, upper: -18, target: -20, status: 'Active' },
        { id: 'pm-hot', name: 'Hot holding temperature', category: 'Thermal', dataType: 'Numeric', unit: '°C', lower: 63, upper: 80, target: 70, status: 'Active' },
        { id: 'pm-san', name: 'Sanitiser strength', category: 'Chemical', dataType: 'Numeric', unit: 'ppm', lower: 200, upper: 400, target: 300, status: 'Active' },
        { id: 'pm-hw', name: 'Hand-wash station stocked', category: 'Visual', dataType: 'Yes/No', unit: '—', lower: null, upper: null, target: null, expected: 'Yes', status: 'Active' },
        { id: 'pm-floor', name: 'Floor and surfaces clean', category: 'Visual', dataType: 'Yes/No', unit: '—', lower: null, upper: null, target: null, expected: 'Yes', status: 'Active' },
        { id: 'pm-toast', name: 'Bun toast colour', category: 'Visual', dataType: 'Image / File', unit: '—', lower: null, upper: null, target: null, status: 'Active' }
      ];

      const products = [
        {
          id: 'p-patty', name: 'Beef Patty 4 oz', ownerUnitId: 'food-ck', status: 'Active',
          variants: [
            {
              id: 'v-patty-std', name: 'Beef Patty 4 oz', sku: 'BP-4OZ', status: 'Active',
              assignedParams: [
                { paramId: 'pm-pcore', unit: '°C', lower: 74, upper: 85, target: 77 },
                { paramId: 'pm-pwt', unit: 'g', lower: 110, upper: 116, target: 113 },
                { paramId: 'pm-hot', unit: '°C', lower: 63, upper: 80, target: 70 }
              ]
            }
          ]
        },
        {
          id: 'p-chicken', name: 'Chicken Fillet', ownerUnitId: 'food-ck', status: 'Active',
          variants: [
            {
              id: 'v-chk-std', name: 'Chicken Fillet', sku: 'CF-120', status: 'Active',
              assignedParams: [
                { paramId: 'pm-pcore', unit: '°C', lower: 75, upper: 85, target: 78 },
                { paramId: 'pm-hot', unit: '°C', lower: 63, upper: 80, target: 70 }
              ]
            }
          ]
        },
        {
          id: 'p-bun', name: 'Bun', ownerUnitId: 'food-ck', status: 'Active',
          variants: [
            {
              id: 'v-bun-std', name: 'Bun', sku: 'BN-REG', status: 'Active',
              assignedParams: [
                { paramId: 'pm-toast', unit: '—', lower: null, upper: null, target: null }
              ]
            }
          ]
        },
        {
          id: 'p-fries', name: 'Fries', ownerUnitId: 'food-rest', status: 'Active',
          variants: [
            {
              id: 'v-fries-std', name: 'Fries', sku: 'FR-REG', status: 'Active',
              assignedParams: [
                { paramId: 'pm-foil', unit: '°C', lower: 170, upper: 180, target: 175 },
                { paramId: 'pm-oqual', unit: '%', lower: 0, upper: 25, target: 15 }
              ]
            }
          ]
        }
      ];

      const units = [
        {
          id: 'food-root', name: 'Food Co.', code: 'FC', type: 'Organisation', parentId: null, status: 'Active', location: 'Headquarters',
          directUsers: ['u1', 'u2'], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'food-ck', name: 'Central Kitchen', code: 'CK', type: 'Sub-organisation', parentId: 'food-root', status: 'Active', location: 'Central Commissary',
          directUsers: ['u1', 'u3', 'u5'], directProducts: ['p-patty', 'p-chicken', 'p-bun'], directModules: ['quality'], directShiftSchedule: 'ss-ck-247',
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'food-patty', name: 'Patty Line', code: 'PL', type: 'Unit', parentId: 'food-ck', status: 'Active', location: 'Central Kitchen — Zone A',
          directUsers: [], directProducts: ['p-patty', 'p-chicken'], directModules: [], directShiftSchedule: null,
          inheritMode: { products: false, users: true, shifts: true }
        },
        {
          id: 'food-bakery', name: 'Bun Bakery', code: 'BB', type: 'Unit', parentId: 'food-ck', status: 'Active', location: 'Central Kitchen — Zone B',
          directUsers: [], directProducts: ['p-bun'], directModules: [], directShiftSchedule: null,
          inheritMode: { products: false, users: true, shifts: true }
        },
        {
          id: 'food-rest', name: 'Restaurants (Colombo Region)', code: 'RC', type: 'Sub-organisation', parentId: 'food-root', status: 'Active', location: 'Colombo Region',
          directUsers: ['u1', 'u2', 'u3', 'u4', 'u5'], directProducts: ['p-fries'], directModules: ['quality'], directShiftSchedule: 'ss-rc-247',
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'food-o1', name: 'Outlet 01', code: 'O1', type: 'Unit', parentId: 'food-rest', status: 'Active', location: 'Colombo 03',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o1-grill', name: 'Grill', code: 'G1', type: 'Unit', parentId: 'food-o1', status: 'Active', location: 'Outlet 01 — Kitchen',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o1-fryer', name: 'Fryer', code: 'F1', type: 'Unit', parentId: 'food-o1', status: 'Active', location: 'Outlet 01 — Kitchen',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o1-cold', name: 'Cold Storage', code: 'C1', type: 'Unit', parentId: 'food-o1', status: 'Active', location: 'Outlet 01 — Back of House',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o1-front', name: 'Front Counter', code: 'FC1', type: 'Unit', parentId: 'food-o1', status: 'Active', location: 'Outlet 01 — Service Area',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o2', name: 'Outlet 02', code: 'O2', type: 'Unit', parentId: 'food-rest', status: 'Active', location: 'Colombo 07',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o2-grill', name: 'Grill', code: 'G2', type: 'Unit', parentId: 'food-o2', status: 'Active', location: 'Outlet 02 — Kitchen',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o2-fryer', name: 'Fryer', code: 'F2', type: 'Unit', parentId: 'food-o2', status: 'Active', location: 'Outlet 02 — Kitchen',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o2-cold', name: 'Cold Storage', code: 'C2', type: 'Unit', parentId: 'food-o2', status: 'Active', location: 'Outlet 02 — Back of House',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'food-o2-front', name: 'Front Counter', code: 'FC2', type: 'Unit', parentId: 'food-o2', status: 'Active', location: 'Outlet 02 — Service Area',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        }
      ];

      const users = [
        { id: 'u1', name: 'Tariq Hassan', email: 'tariq.hassan@foodco.com', empId: 'EMP-2001', role: 'Quality Admin', status: 'Active', units: ['food-root', 'food-ck', 'food-rest'] },
        { id: 'u2', name: 'Sonia De Silva', email: 'sonia.desilva@foodco.com', empId: 'EMP-2002', role: 'QA Manager', status: 'Active', units: ['food-root', 'food-rest'] },
        { id: 'u3', name: 'Arjun Mendis', email: 'arjun.mendis@foodco.com', empId: 'EMP-2003', role: 'Tester', status: 'Active', units: ['food-ck', 'food-rest'] },
        { id: 'u4', name: 'Fathima Nazeer', email: 'fathima.n@foodco.com', empId: 'EMP-2004', role: 'Tester', status: 'Active', units: ['food-rest'] },
        { id: 'u5', name: 'Priya Ratnayake', email: 'priya.r@foodco.com', empId: 'EMP-2005', role: 'Approver', status: 'Active', units: ['food-ck', 'food-rest'] }
      ];

      return {
        scope: 'all',
        units,
        unitTypes: [
          { id: 'ut1', name: 'Organisation', system: true, inUse: true },
          { id: 'ut2', name: 'Sub-organisation', system: true, inUse: true },
          { id: 'ut3', name: 'Unit', system: true, inUse: true },
          { id: 'ut4', name: 'Station', system: false, inUse: false }
        ],
        users,
        roles: JSON.parse(JSON.stringify(SHARED_ROLES)),
        parameters,
        products,
        modules: [
          { id: 'quality', name: 'Quality Management', desc: 'Food safety checklists, temperatures, and approvals', status: 'Active' },
          { id: 'energy', name: 'Energy Management', desc: 'Kitchen and cold-chain energy monitoring', status: 'Available' },
          { id: 'oee', name: 'OEE', desc: 'Overall Equipment Effectiveness', status: 'Available' },
          { id: 'shopfloor', name: 'Operations Management', desc: 'Shift handovers and active runs', status: 'Available' },
          { id: 'maintenance', name: 'Maintenance Management', desc: 'Preventive and corrective work orders', status: 'Available' },
          { id: 'early-warning', name: 'Early Warning System', desc: 'Cold-chain & temperature drift alerts', status: 'Available' },
          { id: 'reporting', name: 'Reporting & Analytics', desc: 'Compliance reports and trend charts', status: 'Available' }
        ]
      };
    },
    buildQualityState: function () {
      const D = window.QubeDates;
      const units = [
        { id: 'food-patty', name: 'Patty Line', parent: 'Central Kitchen' },
        { id: 'food-bakery', name: 'Bun Bakery', parent: 'Central Kitchen' },
        { id: 'food-o1-grill', name: 'Grill — Outlet 01', parent: 'Outlet 01' },
        { id: 'food-o1-fryer', name: 'Fryer — Outlet 01', parent: 'Outlet 01' },
        { id: 'food-o1-cold', name: 'Cold Storage — Outlet 01', parent: 'Outlet 01' },
        { id: 'food-o1-front', name: 'Front Counter — Outlet 01', parent: 'Outlet 01' },
        { id: 'food-o2-grill', name: 'Grill — Outlet 02', parent: 'Outlet 02' },
        { id: 'food-o2-fryer', name: 'Fryer — Outlet 02', parent: 'Outlet 02' },
        { id: 'food-o2-cold', name: 'Cold Storage — Outlet 02', parent: 'Outlet 02' },
        { id: 'food-o2-front', name: 'Front Counter — Outlet 02', parent: 'Outlet 02' }
      ];

      const products = [
        { id: 'p-patty', name: 'Beef Patty 4 oz', variants: ['Beef Patty 4 oz'] },
        { id: 'p-chicken', name: 'Chicken Fillet', variants: ['Chicken Fillet'] },
        { id: 'p-bun', name: 'Bun', variants: ['Bun'] },
        { id: 'p-fries', name: 'Fries', variants: ['Fries'] }
      ];

      const tests = [
        {
          id: 't-grill', name: 'Grill Check', scope: 'Non-Product', rev: 2, status: 'Active',
          params: [
            { id: 'gp-core', name: 'Patty core temperature', mode: 'Single', type: 'Numeric', unit: '°C', lsl: 74, target: 77, usl: 85, required: true },
            { id: 'gp-hot', name: 'Hot holding temperature', mode: 'Single', type: 'Numeric', unit: '°C', lsl: 63, target: 70, usl: 80, required: true },
            { id: 'gp-toast', name: 'Bun toast colour', mode: 'Single', type: 'Image', unit: '', lsl: null, target: null, usl: null, required: false }
          ]
        },
        {
          id: 't-fryer', name: 'Fryer Check', scope: 'Non-Product', rev: 2, status: 'Active',
          params: [
            { id: 'fr-temp', name: 'Fryer oil temperature', mode: 'Single', type: 'Numeric', unit: '°C', lsl: 170, target: 175, usl: 180, required: true },
            { id: 'fr-qual', name: 'Oil quality (polar compounds)', mode: 'Single', type: 'Numeric', unit: '%', lsl: 0, target: 15, usl: 25, required: true }
          ]
        },
        {
          id: 't-cold', name: 'Cold Storage Check', scope: 'Non-Product', rev: 3, status: 'Active',
          params: [
            { id: 'cs-fridge', name: 'Fridge temperature', mode: 'Single', type: 'Numeric', unit: '°C', lsl: 1, target: 3, usl: 4, required: true },
            { id: 'cs-freeze', name: 'Freezer temperature', mode: 'Single', type: 'Numeric', unit: '°C', lsl: -22, target: -20, usl: -18, required: true }
          ]
        },
        {
          id: 't-hyg', name: 'Hygiene Checklist', scope: 'Non-Product', rev: 4, status: 'Active',
          params: [
            { id: 'hy-san', name: 'Sanitiser strength', mode: 'Single', type: 'Numeric', unit: 'ppm', lsl: 200, target: 300, usl: 400, required: true },
            { id: 'hy-hw', name: 'Hand-wash station stocked', mode: 'Single', type: 'Yes/No', labels: ['Yes', 'No'], expected: 'Yes', unit: '', lsl: null, target: null, usl: null, required: true },
            { id: 'hy-flr', name: 'Floor and surfaces clean', mode: 'Single', type: 'Yes/No', labels: ['Yes', 'No'], expected: 'Yes', unit: '', lsl: null, target: null, usl: null, required: true }
          ]
        }
      ];

      const testGroups = [
        { id: 'tg-o1-grill-m', name: 'Outlet 01 — Grill (Morning)', unitId: 'food-o1-grill', testIds: ['t-grill'], status: 'Active' },
        { id: 'tg-o1-grill-e', name: 'Outlet 01 — Grill (Evening)', unitId: 'food-o1-grill', testIds: ['t-grill'], status: 'Active' },
        { id: 'tg-o1-fry-m', name: 'Outlet 01 — Fryer (Morning)', unitId: 'food-o1-fryer', testIds: ['t-fryer'], status: 'Active' },
        { id: 'tg-o1-fry-e', name: 'Outlet 01 — Fryer (Evening)', unitId: 'food-o1-fryer', testIds: ['t-fryer'], status: 'Active' },
        { id: 'tg-o1-cold-m', name: 'Outlet 01 — Cold Storage (Morning)', unitId: 'food-o1-cold', testIds: ['t-cold'], status: 'Active' },
        { id: 'tg-o1-cold-e', name: 'Outlet 01 — Cold Storage (Evening)', unitId: 'food-o1-cold', testIds: ['t-cold'], status: 'Active' },
        { id: 'tg-o1-front-m', name: 'Outlet 01 — Front Counter (Morning)', unitId: 'food-o1-front', testIds: ['t-hyg'], status: 'Active' },
        { id: 'tg-o1-front-e', name: 'Outlet 01 — Front Counter (Evening)', unitId: 'food-o1-front', testIds: ['t-hyg'], status: 'Active' },
        { id: 'tg-ck-patty-m', name: 'Central Kitchen — Patty Line (Morning)', unitId: 'food-patty', testIds: ['t-grill', 't-hyg'], status: 'Active' }
      ];

      // ONLY Central Kitchen has a run & batch. Restaurant units have NONE!
      const runs = [
        { id: 'r-fd1', unitId: 'food-patty', product: 'Beef Patty 4 oz', variant: 'Beef Patty 4 oz', started: D.shortFromMs(D.msAgo(140)), startedBy: 'Arjun Mendis', ended: null, status: 'Running' }
      ];

      const batches = [
        { id: 'PT-24090', unitId: 'food-patty', product: 'Beef Patty 4 oz', variant: 'Beef Patty 4 oz', started: D.shortFromMs(D.msAgo(150)), startedBy: 'Arjun Mendis', finished: null, status: 'Active', notes: 'Central Kitchen morning batch' }
      ];

      const fdLivePlan = D.msAgo(75), fdLiveStart = D.msAgo(58), fdLiveFirst = D.msAgo(50);
      const fdPendPlan = D.msAgo(120), fdPendStart = D.msAgo(98), fdPendFirst = D.msAgo(91), fdPendSub = D.msAgo(38);
      const fdRejPlan = D.msAgo(170), fdRejStart = D.msAgo(150), fdRejFirst = D.msAgo(144), fdRejSub = D.msAgo(105), fdRejDone = D.msAgo(82);
      const fdAppPlan = D.msAgo(210), fdAppStart = D.msAgo(192), fdAppFirst = D.msAgo(185), fdAppSub = D.msAgo(140), fdAppDone = D.msAgo(118);

      const instances = [
        {
          id: 'inst-fd-live', groupId: 'tg-o1-cold-e', groupName: 'Outlet 01 — Cold Storage (Evening)',
          unitId: 'food-o1-cold', date: D.todayFull(), shift: 'Evening Shift (14:00–22:00)',
          runId: null, batchId: null, status: 'In progress',
          startedBy: 'Arjun Mendis', plannedAtMs: fdLivePlan, startedAtMs: fdLiveStart, firstTestAtMs: fdLiveFirst,
          submittedBy: null, submittedAt: null, submittedAtMs: null, approvedAtMs: null, selfSubmitted: false, reviewerNote: '',
          executions: {
            't-cold': [
              {
                id: 'ex-fd-c2', num: 2, time: D.shortFromMs(D.msAgo(15)), by: 'Arjun Mendis', status: 'In progress', note: '',
                values: { 'cs-fridge': '', 'cs-freeze': -19.6 }
              },
              {
                id: 'ex-fd-c1', num: 1, time: D.shortFromMs(D.msAgo(44)), by: 'Arjun Mendis', status: 'Submitted', note: 'Walk-in chiller door gasket checked — cooling back down',
                values: { 'cs-fridge': 5.5, 'cs-freeze': -19.8 }
              }
            ]
          }
        },
        {
          id: 'inst-fd-pend', groupId: 'tg-o1-front-e', groupName: 'Outlet 01 — Front Counter (Evening)',
          unitId: 'food-o1-front', date: D.todayFull(), shift: 'Evening Shift (14:00–22:00)',
          runId: null, batchId: null, status: 'Pending approval',
          startedBy: 'Fathima Nazeer', plannedAtMs: fdPendPlan, startedAtMs: fdPendStart, firstTestAtMs: fdPendFirst,
          submittedBy: 'Fathima Nazeer', submittedAt: D.shortFromMs(fdPendSub), submittedAtMs: fdPendSub, approvedAtMs: null, selfSubmitted: false, reviewerNote: '',
          executions: {
            't-hyg': [
              {
                id: 'ex-fd-h1', num: 1, time: D.shortFromMs(D.msAgo(52)), by: 'Fathima Nazeer', status: 'Submitted', note: 'Hygiene checklist complete',
                values: { 'hy-san': 310, 'hy-hw': 'Yes', 'hy-flr': 'Yes' }
              }
            ]
          }
        },
        {
          id: 'inst-fd-rej', groupId: 'tg-o1-front-m', groupName: 'Outlet 01 — Front Counter (Morning)',
          unitId: 'food-o1-front', date: D.todayFull(), shift: 'Morning Shift (06:00–14:00)',
          runId: null, batchId: null, status: 'Rejected',
          startedBy: 'Fathima Nazeer', plannedAtMs: fdRejPlan, startedAtMs: fdRejStart, firstTestAtMs: fdRejFirst,
          submittedBy: 'Fathima Nazeer', submittedAt: D.shortFromMs(fdRejSub), submittedAtMs: fdRejSub, rejectedAtMs: fdRejDone, selfSubmitted: false,
          reviewerNote: 'Sanitiser strength at 165 ppm is below minimum — refill bucket and re-check.',
          executions: {
            't-hyg': [
              {
                id: 'ex-fd-hr1', num: 1, time: D.shortFromMs(D.msAgo(124)), by: 'Fathima Nazeer', status: 'Submitted', note: 'Morning counter sanitiser check',
                values: { 'hy-san': 165, 'hy-hw': 'Yes', 'hy-flr': 'Yes' }
              }
            ]
          }
        },
        {
          id: 'inst-fd-app', groupId: 'tg-o1-fry-m', groupName: 'Outlet 01 — Fryer (Morning)',
          unitId: 'food-o1-fryer', date: D.todayFull(), shift: 'Morning Shift (06:00–14:00)',
          runId: null, batchId: null, status: 'Approved',
          startedBy: 'Arjun Mendis', plannedAtMs: fdAppPlan, startedAtMs: fdAppStart, firstTestAtMs: fdAppFirst,
          submittedBy: 'Arjun Mendis', submittedAt: D.shortFromMs(fdAppSub), submittedAtMs: fdAppSub, approvedAtMs: fdAppDone, selfSubmitted: false, reviewerNote: 'Oil temperature and polar compounds within limits',
          executions: {
            't-fryer': [
              {
                id: 'ex-fd-fr1', num: 1, time: D.shortFromMs(D.msAgo(172)), by: 'Arjun Mendis', status: 'Submitted', note: 'Vat 1 & 2 checked before lunch rush',
                values: { 'fr-temp': 175.2, 'fr-qual': 14 }
              },
              {
                id: 'ex-fd-fr2', num: 2, time: D.shortFromMs(D.msAgo(152)), by: 'Arjun Mendis', status: 'Submitted', note: 'Midday check passed',
                values: { 'fr-temp': 176.0, 'fr-qual': 16 }
              }
            ]
          }
        }
      ];

      const reportConfigs = [
        { id: 'rc-fd1', name: 'Outlet Daily Food Safety Report', groupName: 'Outlet 01 — Fryer (Morning)', items: 4, classification: 'Internal', updatedBy: 'Tariq Hassan', updatedAt: D.dayFull(0) },
        { id: 'rc-fd2', name: 'Central Kitchen Batch Release PDF', groupName: 'Central Kitchen — Patty Line (Morning)', items: 5, classification: 'External / Audit', updatedBy: 'Sonia De Silva', updatedAt: D.dayFull(-3) }
      ];

      return { unitScope: 'all', units, products, shifts: JSON.parse(JSON.stringify(SHARED_SHIFTS)), tests, testGroups, runs, batches, instances, reportConfigs };
    }
  };
})();
