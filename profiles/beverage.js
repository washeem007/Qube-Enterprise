/* ==========================================================================
   Qube Industry Profile — Beverage Co.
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

  window.QUBE_PROFILES.beverage = {
    id: 'beverage',
    label: 'Beverage',
    orgName: 'Beverage Co.',
    orgCode: 'BC',
    description: 'Distillery & bottling lines with ABV, fill volume, torque, and packaging checks.',
    keyMeasure: { paramId: 'fp-vol', name: 'Fill volume', unit: 'ml' },
    actors: {
      currentUser: 'Nadia Fernando',
      currentRole: 'Quality Admin',
      currentEmail: 'nadia.fernando@beverageco.com',
      currentInitials: 'NF',
      tester: 'Kamal Perera',
      approver: 'Meera Wickramasinghe',
      qaManager: 'Rohan Silva'
    },
    shiftSchedules: [
      { id: 'ss-sa-247', subOrgId: 'bev-dist', name: 'Distillery 24/7 Three-Shift', pattern: 'Morning (06–14) · Evening (14–22) · Night (22–06)', status: 'Active' },
      { id: 'ss-sa-day', subOrgId: 'bev-dist', name: 'Distillery Day & Evening', pattern: 'Morning (06–14) · Evening (14–22)', status: 'Active' },
      { id: 'ss-sb-247', subOrgId: 'bev-bot', name: 'Bottling Plant 24/7 Three-Shift', pattern: 'Morning (06–14) · Evening (14–22) · Night (22–06)', status: 'Active' },
      { id: 'ss-sb-day', subOrgId: 'bev-bot', name: 'Bottling Plant Day Shift', pattern: 'Morning (06–14)', status: 'Active' }
    ],
    buildCoreState: function () {
      const parameters = [
        { id: 'pm-abv', name: 'Alcohol strength ABV', category: 'Chemical', dataType: 'Numeric', unit: '% vol', lower: 36.5, upper: 37.5, target: 37.0, status: 'Active' },
        { id: 'pm-vol', name: 'Fill volume', category: 'Mechanical', dataType: 'Numeric', unit: 'ml', lower: 745, upper: 755, target: 750, status: 'Active' },
        { id: 'pm-temp', name: 'Fill temperature', category: 'Thermal', dataType: 'Numeric', unit: '°C', lower: 15, upper: 22, target: 18, status: 'Active' },
        { id: 'pm-tq', name: 'Cap torque', category: 'Mechanical', dataType: 'Numeric', unit: 'N.m', lower: 1.2, upper: 2.0, target: 1.6, status: 'Active' },
        { id: 'pm-lbl', name: 'Label position offset', category: 'Visual', dataType: 'Numeric', unit: 'mm', lower: 0, upper: 2, target: 0, status: 'Active' },
        { id: 'pm-tds', name: 'Water TDS', category: 'Chemical', dataType: 'Numeric', unit: 'ppm', lower: 0, upper: 100, target: 50, status: 'Active' },
        { id: 'pm-seal', name: 'Seal intact', category: 'Visual', dataType: 'Yes/No', unit: '—', lower: null, upper: null, target: null, expected: 'Yes', status: 'Active' },
        { id: 'pm-code', name: 'Batch code legible', category: 'Traceability', dataType: 'Yes/No', unit: '—', lower: null, upper: null, target: null, expected: 'Yes', status: 'Active' },
        { id: 'pm-col', name: 'Colour matches reference', category: 'Visual', dataType: 'Yes/No', unit: '—', lower: null, upper: null, target: null, expected: 'Yes', status: 'Active' }
      ];

      const products = [
        {
          id: 'p-arrack', name: 'Premium Arrack', ownerUnitId: 'bev-bot', status: 'Active',
          variants: [
            {
              id: 'v-arr-750', name: 'Premium Arrack 750 ml', sku: 'PA-750', status: 'Active',
              assignedParams: [
                { paramId: 'pm-abv', unit: '% vol', lower: 36.5, upper: 37.5, target: 37.0 },
                { paramId: 'pm-vol', unit: 'ml', lower: 745, upper: 755, target: 750 },
                { paramId: 'pm-temp', unit: '°C', lower: 15, upper: 22, target: 18 },
                { paramId: 'pm-tq', unit: 'N.m', lower: 1.2, upper: 2.0, target: 1.6 },
                { paramId: 'pm-seal', unit: '—', lower: null, upper: null, target: null }
              ]
            },
            {
              id: 'v-arr-375', name: 'Premium Arrack 375 ml', sku: 'PA-375', status: 'Active',
              assignedParams: [
                { paramId: 'pm-abv', unit: '% vol', lower: 36.5, upper: 37.5, target: 37.0 },
                { paramId: 'pm-vol', unit: 'ml', lower: 372, upper: 378, target: 375 },
                { paramId: 'pm-temp', unit: '°C', lower: 15, upper: 22, target: 18 },
                { paramId: 'pm-tq', unit: 'N.m', lower: 1.2, upper: 2.0, target: 1.6 }
              ]
            }
          ]
        },
        {
          id: 'p-whisky', name: 'Blended Whisky', ownerUnitId: 'bev-bot', status: 'Active',
          variants: [
            {
              id: 'v-whk-700', name: 'Blended Whisky 700 ml', sku: 'BW-700', status: 'Active',
              assignedParams: [
                { paramId: 'pm-abv', unit: '% vol', lower: 39.5, upper: 40.5, target: 40.0 },
                { paramId: 'pm-vol', unit: 'ml', lower: 695, upper: 705, target: 700 },
                { paramId: 'pm-tq', unit: 'N.m', lower: 1.3, upper: 2.0, target: 1.6 }
              ]
            }
          ]
        },
        {
          id: 'p-rtd', name: 'Ready-to-Drink Can', ownerUnitId: 'bev-bot', status: 'Active',
          variants: [
            {
              id: 'v-rtd-330', name: 'Ready-to-Drink Can 330 ml', sku: 'RTD-330', status: 'Active',
              assignedParams: [
                { paramId: 'pm-vol', unit: 'ml', lower: 327, upper: 333, target: 330 },
                { paramId: 'pm-temp', unit: '°C', lower: 4, upper: 10, target: 7 },
                { paramId: 'pm-code', unit: '—', lower: null, upper: null, target: null }
              ]
            }
          ]
        }
      ];

      const units = [
        {
          id: 'bev-root', name: 'Beverage Co.', code: 'BC', type: 'Organisation', parentId: null, status: 'Active', location: 'Headquarters',
          directUsers: ['u1', 'u2'], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'bev-dist', name: 'Distillery (Site A)', code: 'SA', type: 'Sub-organisation', parentId: 'bev-root', status: 'Active', location: 'Site A',
          directUsers: ['u1', 'u3', 'u5'], directProducts: ['p-arrack', 'p-whisky'], directModules: ['quality'], directShiftSchedule: 'ss-sa-247',
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'bev-blend', name: 'Blending Area', code: 'BA', type: 'Unit', parentId: 'bev-dist', status: 'Active', location: 'Site A — Wing 1',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'bev-age', name: 'Aging Cellar', code: 'AC', type: 'Unit', parentId: 'bev-dist', status: 'Active', location: 'Site A — Cellar',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'bev-bot', name: 'Bottling Plant (Site B)', code: 'SB', type: 'Sub-organisation', parentId: 'bev-root', status: 'Active', location: 'Site B',
          directUsers: ['u1', 'u2', 'u3', 'u4', 'u5'], directProducts: ['p-arrack', 'p-whisky', 'p-rtd'], directModules: ['quality'], directShiftSchedule: 'ss-sb-247',
          inheritMode: { products: false, users: false, shifts: false }
        },
        {
          id: 'bev-l1', name: 'Bottling Line 1', code: 'L1', type: 'Unit', parentId: 'bev-bot', status: 'Active', location: 'Site B — Bay 1',
          directUsers: [], directProducts: ['p-arrack', 'p-whisky'], directModules: [], directShiftSchedule: null,
          inheritMode: { products: false, users: true, shifts: true }
        },
        {
          id: 'bev-l2', name: 'Bottling Line 2', code: 'L2', type: 'Unit', parentId: 'bev-bot', status: 'Active', location: 'Site B — Bay 2',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        },
        {
          id: 'bev-pack', name: 'Packing', code: 'PK', type: 'Unit', parentId: 'bev-bot', status: 'Active', location: 'Site B — Dispatch Bay',
          directUsers: [], directProducts: [], directModules: [], directShiftSchedule: null,
          inheritMode: { products: true, users: true, shifts: true }
        }
      ];

      const users = [
        { id: 'u1', name: 'Nadia Fernando', email: 'nadia.fernando@beverageco.com', empId: 'EMP-1001', role: 'Quality Admin', status: 'Active', units: ['bev-root', 'bev-dist', 'bev-bot'] },
        { id: 'u2', name: 'Rohan Silva', email: 'rohan.silva@beverageco.com', empId: 'EMP-1002', role: 'QA Manager', status: 'Active', units: ['bev-root', 'bev-bot'] },
        { id: 'u3', name: 'Kamal Perera', email: 'kamal.perera@beverageco.com', empId: 'EMP-1003', role: 'Tester', status: 'Active', units: ['bev-dist', 'bev-bot'] },
        { id: 'u4', name: 'Dinesh Jayasuriya', email: 'dinesh.j@beverageco.com', empId: 'EMP-1004', role: 'Tester', status: 'Active', units: ['bev-bot'] },
        { id: 'u5', name: 'Meera Wickramasinghe', email: 'meera.w@beverageco.com', empId: 'EMP-1005', role: 'Approver', status: 'Active', units: ['bev-dist', 'bev-bot'] }
      ];

      return {
        scope: 'all',
        units,
        unitTypes: [
          { id: 'ut1', name: 'Organisation', system: true, inUse: true },
          { id: 'ut2', name: 'Sub-organisation', system: true, inUse: true },
          { id: 'ut3', name: 'Unit', system: true, inUse: true },
          { id: 'ut4', name: 'Department', system: false, inUse: false }
        ],
        users,
        roles: JSON.parse(JSON.stringify(SHARED_ROLES)),
        parameters,
        products,
        modules: [
          { id: 'quality', name: 'Quality Management', desc: 'Quality parameters, tests, and approvals', status: 'Active' },
          { id: 'energy', name: 'Energy Management', desc: 'Electricity, steam, and water monitoring', status: 'Available' },
          { id: 'oee', name: 'OEE', desc: 'Overall Equipment Effectiveness', status: 'Available' },
          { id: 'shopfloor', name: 'Operations Management', desc: 'Shift handovers and active runs', status: 'Available' },
          { id: 'maintenance', name: 'Maintenance Management', desc: 'Preventive and corrective work orders', status: 'Available' },
          { id: 'early-warning', name: 'Early Warning System', desc: 'Out-of-range drift alerts', status: 'Available' },
          { id: 'reporting', name: 'Reporting & Analytics', desc: 'Compliance reports and trend charts', status: 'Available' }
        ]
      };
    },
    buildQualityState: function () {
      const D = window.QubeDates;
      const units = [
        { id: 'bev-blend', name: 'Blending Area', parent: 'Distillery (Site A)' },
        { id: 'bev-age', name: 'Aging Cellar', parent: 'Distillery (Site A)' },
        { id: 'bev-l1', name: 'Bottling Line 1', parent: 'Bottling Plant (Site B)' },
        { id: 'bev-l2', name: 'Bottling Line 2', parent: 'Bottling Plant (Site B)' },
        { id: 'bev-pack', name: 'Packing', parent: 'Bottling Plant (Site B)' }
      ];

      const products = [
        { id: 'p-arrack', name: 'Premium Arrack', variants: ['Premium Arrack 750 ml', 'Premium Arrack 375 ml'] },
        { id: 'p-whisky', name: 'Blended Whisky', variants: ['Blended Whisky 700 ml'] },
        { id: 'p-rtd', name: 'Ready-to-Drink Can', variants: ['Ready-to-Drink Can 330 ml'] }
      ];

      const tests = [
        {
          id: 't-blend', name: 'Blending Check', scope: 'Non-Product', rev: 2, status: 'Active',
          params: [
            { id: 'bp-abv', name: 'Alcohol strength ABV', mode: 'Single', type: 'Numeric', unit: '% vol', lsl: 36.5, target: 37.0, usl: 37.5, required: true },
            { id: 'bp-tds', name: 'Water TDS', mode: 'Single', type: 'Numeric', unit: 'ppm', lsl: 0, target: 50, usl: 100, required: true },
            { id: 'bp-col', name: 'Colour matches reference', mode: 'Single', type: 'Yes/No', labels: ['Yes', 'No'], expected: 'Yes', unit: '', lsl: null, target: null, usl: null, required: true }
          ]
        },
        {
          id: 't-fill', name: 'Filling Check', scope: 'Product', rev: 3, status: 'Active',
          params: [
            { id: 'fp-vol', name: 'Fill volume', mode: 'Multi (3)', type: 'Numeric', unit: 'ml', lsl: 745, target: 750, usl: 755, required: true },
            { id: 'fp-temp', name: 'Fill temperature', mode: 'Single', type: 'Numeric', unit: '°C', lsl: 15, target: 18, usl: 22, required: true },
            { id: 'fp-tq', name: 'Cap torque', mode: 'Single', type: 'Numeric', unit: 'N.m', lsl: 1.2, target: 1.6, usl: 2.0, required: true }
          ]
        },
        {
          id: 't-pack', name: 'Packaging Check', scope: 'Non-Product', rev: 2, status: 'Active',
          params: [
            { id: 'pp-lbl', name: 'Label position offset', mode: 'Single', type: 'Numeric', unit: 'mm', lsl: 0, target: 0, usl: 2, required: true },
            { id: 'pp-seal', name: 'Seal intact', mode: 'Single', type: 'Yes/No', labels: ['Yes', 'No'], expected: 'Yes', unit: '', lsl: null, target: null, usl: null, required: true },
            { id: 'pp-code', name: 'Batch code legible', mode: 'Single', type: 'Yes/No', labels: ['Yes', 'No'], expected: 'Yes', unit: '', lsl: null, target: null, usl: null, required: true }
          ]
        }
      ];

      const testGroups = [
        { id: 'tg-blend-m', name: 'Blending Area — Morning', unitId: 'bev-blend', testIds: ['t-blend'], status: 'Active' },
        { id: 'tg-l1-m', name: 'Bottling Line 1 — Morning', unitId: 'bev-l1', testIds: ['t-fill', 't-pack'], status: 'Active' },
        { id: 'tg-l1-e', name: 'Bottling Line 1 — Evening', unitId: 'bev-l1', testIds: ['t-fill', 't-pack'], status: 'Active' },
        { id: 'tg-pack-e', name: 'Packing — Evening', unitId: 'bev-pack', testIds: ['t-pack'], status: 'Active' }
      ];

      const runs = [
        { id: 'r-bv1', unitId: 'bev-l1', product: 'Premium Arrack', variant: 'Premium Arrack 750 ml', started: D.shortFromMs(D.msAgo(150)), startedBy: 'Kamal Perera', ended: null, status: 'Running' },
        { id: 'r-bv0', unitId: 'bev-l1', product: 'Blended Whisky', variant: 'Blended Whisky 700 ml', started: D.dayShort(-1, '14:10'), startedBy: 'Dinesh Jayasuriya', ended: D.dayShort(-1, '21:50'), status: 'Ended' }
      ];

      const batches = [
        { id: 'BV-24310', unitId: 'bev-l1', product: 'Premium Arrack', variant: 'Premium Arrack 750 ml', started: D.shortFromMs(D.msAgo(160)), startedBy: 'Kamal Perera', finished: null, status: 'Active', notes: 'Primary bottling batch' },
        { id: 'BV-24305', unitId: 'bev-l1', product: 'Blended Whisky', variant: 'Blended Whisky 700 ml', started: D.dayShort(-1, '14:00'), startedBy: 'Dinesh Jayasuriya', finished: D.dayShort(-1, '21:55'), status: 'Finished', notes: 'Completed on target' }
      ];

      const bvLivePlan = D.msAgo(88), bvLiveStart = D.msAgo(65), bvLiveFirst = D.msAgo(55);
      const bvPendPlan = D.msAgo(135), bvPendStart = D.msAgo(110), bvPendFirst = D.msAgo(102), bvPendSub = D.msAgo(42);
      const bvAppPlan = D.msAgo(205), bvAppStart = D.msAgo(185), bvAppFirst = D.msAgo(176), bvAppSub = D.msAgo(125), bvAppDone = D.msAgo(95);

      const instances = [
        {
          id: 'inst-bv-live', groupId: 'tg-l1-e', groupName: 'Bottling Line 1 — Evening',
          unitId: 'bev-l1', date: D.todayFull(), shift: 'Evening Shift (14:00–22:00)',
          runId: 'r-bv1', batchId: 'BV-24310', status: 'In progress',
          startedBy: 'Kamal Perera', plannedAtMs: bvLivePlan, startedAtMs: bvLiveStart, firstTestAtMs: bvLiveFirst,
          submittedBy: null, submittedAt: null, submittedAtMs: null, approvedAtMs: null, selfSubmitted: false, reviewerNote: '',
          executions: {
            't-fill': [
              {
                id: 'ex-bv-f2', num: 2, time: D.shortFromMs(D.msAgo(18)), by: 'Kamal Perera', status: 'In progress', note: '',
                values: { 'fp-vol': [750, 751, ''], 'fp-temp': 18.2, 'fp-tq': 1.6 }
              },
              {
                id: 'ex-bv-f1', num: 1, time: D.shortFromMs(D.msAgo(48)), by: 'Kamal Perera', status: 'Submitted', note: 'Filler head #3 slightly overfilling — adjusting valve',
                values: { 'fp-vol': [750, 752, 757], 'fp-temp': 18.5, 'fp-tq': 1.6 }
              }
            ],
            't-pack': [
              {
                id: 'ex-bv-p1', num: 1, time: D.shortFromMs(D.msAgo(34)), by: 'Kamal Perera', status: 'Submitted', note: 'Packaging checks clear',
                values: { 'pp-lbl': 0.8, 'pp-seal': 'Yes', 'pp-code': 'Yes' }
              }
            ]
          }
        },
        {
          id: 'inst-bv-pend', groupId: 'tg-pack-e', groupName: 'Packing — Evening',
          unitId: 'bev-pack', date: D.todayFull(), shift: 'Evening Shift (14:00–22:00)',
          runId: null, batchId: null, status: 'Pending approval',
          startedBy: 'Dinesh Jayasuriya', plannedAtMs: bvPendPlan, startedAtMs: bvPendStart, firstTestAtMs: bvPendFirst,
          submittedBy: 'Dinesh Jayasuriya', submittedAt: D.shortFromMs(bvPendSub), submittedAtMs: bvPendSub, approvedAtMs: null, selfSubmitted: false, reviewerNote: '',
          executions: {
            't-pack': [
              {
                id: 'ex-bv-pk1', num: 1, time: D.shortFromMs(D.msAgo(58)), by: 'Dinesh Jayasuriya', status: 'Submitted', note: 'Carton and label check complete',
                values: { 'pp-lbl': 0.9, 'pp-seal': 'Yes', 'pp-code': 'Yes' }
              }
            ]
          }
        },
        {
          id: 'inst-bv-app', groupId: 'tg-blend-m', groupName: 'Blending Area — Morning',
          unitId: 'bev-blend', date: D.todayFull(), shift: 'Morning Shift (06:00–14:00)',
          runId: null, batchId: null, status: 'Approved',
          startedBy: 'Kamal Perera', plannedAtMs: bvAppPlan, startedAtMs: bvAppStart, firstTestAtMs: bvAppFirst,
          submittedBy: 'Kamal Perera', submittedAt: D.shortFromMs(bvAppSub), submittedAtMs: bvAppSub, approvedAtMs: bvAppDone, selfSubmitted: false, reviewerNote: 'All parameters within limits',
          executions: {
            't-blend': [
              {
                id: 'ex-bv-bl1', num: 1, time: D.shortFromMs(D.msAgo(168)), by: 'Kamal Perera', status: 'Submitted', note: 'Tank 2 blend verified',
                values: { 'bp-abv': 37.0, 'bp-tds': 48, 'bp-col': 'Yes' }
              },
              {
                id: 'ex-bv-bl2', num: 2, time: D.shortFromMs(D.msAgo(140)), by: 'Kamal Perera', status: 'Submitted', note: 'Pre-transfer confirmation',
                values: { 'bp-abv': 37.1, 'bp-tds': 52, 'bp-col': 'Yes' }
              }
            ]
          }
        }
      ];

      const reportConfigs = [
        { id: 'rc-bv1', name: 'Blending Quality Report', groupName: 'Blending Area — Morning', items: 3, classification: 'Internal', updatedBy: 'Nadia Fernando', updatedAt: D.dayFull(0) },
        { id: 'rc-bv2', name: 'Bottling Line Release Report', groupName: 'Bottling Line 1 — Morning', items: 6, classification: 'External / Audit', updatedBy: 'Rohan Silva', updatedAt: D.dayFull(-2) }
      ];

      return { unitScope: 'all', units, products, shifts: JSON.parse(JSON.stringify(SHARED_SHIFTS)), tests, testGroups, runs, batches, instances, reportConfigs };
    }
  };
})();
