/* ==========================================================================
   Qube Quality Module — Profile-Driven State, Unified Shell (Linked to Core),
   Yes/No Flagging Engine, Trend SVG Renderer, & Pagination
   ========================================================================== */

function getQProfile() {
  if (window.QubeProfiles && window.QubeProfiles.getActive) return window.QubeProfiles.getActive();
  return null;
}
function getQActors() {
  const p = getQProfile();
  return (p && p.actors) || {
    currentUser: 'Admin User', currentRole: 'Quality Admin', currentEmail: 'admin@qube.local', currentInitials: 'AU',
    tester: 'Tester', approver: 'Approver', qaManager: 'QA Manager'
  };
}
function getQStorageKey() {
  return window.QubeProfiles ? window.QubeProfiles.getQualityStorageKey() : 'qube_quality_profile_v1_beverage';
}

function buildQualityState() {
  const p = getQProfile();
  if (p && typeof p.buildQualityState === 'function') return p.buildQualityState();
  return { unitScope: 'all', units: [], products: [], shifts: [], tests: [], testGroups: [], runs: [], batches: [], instances: [], reportConfigs: [] };
}

/* ==========================================================================
   Core Catalog Bridge (Reads live Core Products & Parameters from localStorage)
   ========================================================================== */

function getCoreProductsCatalog() {
  try {
    const k = window.QubeProfiles ? window.QubeProfiles.getCoreStorageKey() : 'qube_core_profile_v1_beverage';
    const raw = localStorage.getItem(k);
    if (raw) {
      const core = JSON.parse(raw);
      if (core && Array.isArray(core.products) && core.products.length) {
        return core.products
          .filter(p => p.status === 'Active')
          .map(p => ({
            id: p.id,
            name: p.name,
            variants: (p.variants || []).filter(v => v.status === 'Active').map(v => ({
              id: v.id,
              name: v.name,
              sku: v.sku,
              assignedParams: v.assignedParams || []
            }))
          }));
      }
    }
  } catch (e) { }
  const p = getQProfile();
  if (p && typeof p.buildCoreState === 'function') {
    return p.buildCoreState().products.filter(x => x.status === 'Active').map(x => ({
      id: x.id, name: x.name, variants: (x.variants || []).map(v => ({ id: v.id, name: v.name, sku: v.sku, assignedParams: v.assignedParams || [] }))
    }));
  }
  return [];
}

function getCoreManualParameters() {
  try {
    const k = window.QubeProfiles ? window.QubeProfiles.getCoreStorageKey() : 'qube_core_profile_v1_beverage';
    const raw = localStorage.getItem(k);
    if (raw) {
      const core = JSON.parse(raw);
      if (core && Array.isArray(core.parameters) && core.parameters.length) {
        return core.parameters.filter(p => p.status === 'Active');
      }
    }
  } catch (e) { }
  const p = getQProfile();
  if (p && typeof p.buildCoreState === 'function') {
    return p.buildCoreState().parameters.filter(x => x.status === 'Active');
  }
  return [];
}

const DERIVED_PARAM_CATALOG = [
  { id: 'dp1', name: 'Mean Deviation from Target', category: 'Thermal', outputType: 'Numeric', unit: '', decimals: 2 },
  { id: 'dp2', name: 'Average Sample Variance', category: 'Mechanical', outputType: 'Numeric', unit: '', decimals: 2 },
  { id: 'dp3', name: 'Range (Max − Min)', category: 'Mechanical', outputType: 'Numeric', unit: '', decimals: 2 },
  { id: 'dp4', name: 'Batch Release Verdict', category: 'Visual', outputType: 'Text', unit: '', decimals: 0 },
  { id: 'dp5', name: 'Compliance Grade', category: 'Thermal', outputType: 'Text', unit: '', decimals: 0 }
];

function getQState() {
  try { const raw = localStorage.getItem(getQStorageKey()); if (raw) return JSON.parse(raw); } catch (e) { }
  const fresh = buildQualityState(); saveQState(fresh); return fresh;
}
function saveQState(s) { try { localStorage.setItem(getQStorageKey(), JSON.stringify(s)); } catch (e) { } }
function resetQState() {
  try {
    if (window.QubeProfiles) window.QubeProfiles.resetCurrent();
    else localStorage.removeItem(getQStorageKey());
  } catch (e) { }
  showToast('Workspace data reset');
  setTimeout(() => window.location.reload(), 260);
}

function getQUnit(s, id) { return s.units.find(u => u.id === id) || { name: id, parent: (getQProfile()?.orgName || 'Org') }; }

function countOOSForInstance(s, inst) {
  if (inst.executions && Object.keys(inst.executions).length) {
    return getInstanceReadingDots(s, inst).filter(d => d.oos).length;
  }
  let oos = 0;
  Object.entries(inst.readings || {}).forEach(([tid, rec]) => {
    const test = s.tests.find(t => t.id === tid); if (!test) return;
    const numParam = test.params.find(p => p.type === 'Numeric'); if (!numParam) return;
    (rec.samples || []).forEach(v => {
      if (v === '' || v === null || v === undefined) return;
      const n = Number(v);
      if ((numParam.lsl !== null && n < numParam.lsl) || (numParam.usl !== null && n > numParam.usl)) oos++;
    });
  });
  return oos;
}

function qStatusPill(st) {
  const map = {
    'Active': 'pill-active', 'Running': 'pill-active', 'Approved': 'pill-active',
    'Draft': 'pill-draft', 'Pending approval': 'pill-draft',
    'In progress': 'pill-info',
    'Rejected': 'pill-danger',
    'Ended': 'pill-inactive', 'Finished': 'pill-inactive', 'Deactivated': 'pill-inactive'
  };
  return `<span class="pill ${map[st] || 'pill-inactive'}"><span class="pill-dot"></span>${st}</span>`;
}

function paginate(list, page, pageSize) {
  const total = list.length, pages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), pages), start = (p - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total, page: p, pages, from: total ? start + 1 : 0, to: Math.min(start + pageSize, total) };
}
function renderPagerHtml(pg, size, onPage, onSize) {
  const opts = size === 9 || size === 18 || size === 36 ? [9, 18, 36] : [10, 25, 50];
  return `<span class="tabular-nums">Showing <strong>${pg.from}&ndash;${pg.to}</strong> of <strong>${pg.total}</strong></span>
    <div class="pager">
      <select onchange="${onSize}(Number(this.value))">${opts.map(n => `<option value="${n}" ${size === n ? 'selected' : ''}>${n}/page</option>`).join('')}</select>
      <button class="btn btn-secondary btn-xs" ${pg.page <= 1 ? 'disabled' : ''} onclick="${onPage}(${pg.page - 1})">&lsaquo; Prev</button>
      <span class="tabular-nums" style="padding:0 4px;">${pg.page}/${pg.pages}</span>
      <button class="btn btn-secondary btn-xs" ${pg.page >= pg.pages ? 'disabled' : ''} onclick="${onPage}(${pg.page + 1})">Next &rsaquo;</button>
    </div>`;
}

function showToast(msg) {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id = 'toast-container'; c.className = 'toast-container'; document.body.appendChild(c); }
  const el = document.createElement('div'); el.className = 'toast';
  el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>${msg}</span>`;
  c.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.2s'; setTimeout(() => el.remove(), 200); }, 2300);
}

/* Clean Inline SVG Visual Primitives (Radial Ring, Micro-Sparkline, Spec Dots) */
function renderRingSvg(pct, color = '#10B981', size = 50, label = '') {
  const r = 19, c = 2 * Math.PI * r;
  const off = c - (Math.max(0, Math.min(100, pct)) / 100) * c;
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 48 48" style="flex-shrink:0;">
      <circle cx="24" cy="24" r="${r}" fill="none" stroke="var(--border)" stroke-width="4.5" />
      <circle cx="24" cy="24" r="${r}" fill="none" stroke="${color}" stroke-width="4.5"
              stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
              stroke-linecap="round" transform="rotate(-90 24 24)" />
      <text x="24" y="27.5" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-primary)">${label || Math.round(pct) + '%'}</text>
    </svg>
  `;
}

function renderSparkSvg(vals, lsl, usl, w = 110, h = 28) {
  if (!vals || !vals.length) return `<span style="font-size:11px; color:var(--text-muted);">No data</span>`;
  const all = vals.concat(lsl != null ? [lsl, usl] : []);
  const min = Math.min(...all) - 1, max = Math.max(...all) + 1;
  const y = v => 4 + ((max - v) / (max - min || 1)) * (h - 8);
  const x = i => vals.length === 1 ? w / 2 : 5 + (i / (vals.length - 1)) * (w - 10);
  const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block; flex-shrink:0;">
      ${lsl != null && usl != null ? `<rect x="2" y="${y(usl).toFixed(1)}" width="${w - 4}" height="${Math.max(2, y(lsl) - y(usl)).toFixed(1)}" fill="var(--chart-band)" rx="2" />` : ''}
      <polyline fill="none" stroke="var(--chart-line)" stroke-width="1.7" points="${pts}" />
      ${vals.map((v, i) => {
    const oos = lsl != null && (v < lsl || v > usl);
    return `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${oos ? 3.2 : 2.3}" fill="${oos ? '#EF4444' : 'var(--chart-dot)'}" />`;
  }).join('')}
    </svg>
  `;
}

function isYesNoParam(p) {
  return p && (p.type === 'Yes/No' || p.type === 'Boolean');
}
function isYesNoFlagged(val) {
  return val === 'No' || val === 'Not Okay';
}

function getInstanceReadingDots(s, inst) {
  const dots = [];
  Object.entries(inst.executions || {}).forEach(([tid, runs]) => {
    const t = s.tests.find(x => x.id === tid); if (!t) return;
    runs.forEach(r => {
      (t.params || []).forEach(p => {
        const v = (r.values || {})[p.id];
        if (p.type === 'Numeric') {
          const arr = Array.isArray(v) ? v : [v];
          arr.forEach(item => {
            if (item === '' || item == null) return;
            const n = Number(item);
            dots.push({ oos: (p.lsl != null && n < p.lsl) || (p.usl != null && n > p.usl), label: `${p.name}: ${n} ${p.unit}` });
          });
        } else if (isYesNoParam(p) && v) {
          dots.push({ oos: isYesNoFlagged(v), label: `${p.name}: ${v}` });
        }
      });
    });
  });
  return dots;
}

/* Scale-Proof Exception Audit Summary & Inline Visual Helpers */
function getInstanceAuditSummary(s, inst) {
  let totalReadings = 0, oosCount = 0;
  const oosItems = [];
  const grp = s.testGroups.find(g => g.id === inst.groupId);
  const testIds = grp ? grp.testIds : Object.keys(inst.executions || {});
  let completedTests = 0;

  testIds.forEach(tid => {
    const t = s.tests.find(x => x.id === tid); if (!t) return;
    const runs = (inst.executions || {})[tid] || [];
    if (runs.length) completedTests++;
    runs.forEach(r => {
      (t.params || []).forEach(p => {
        const v = (r.values || {})[p.id];
        if (p.type === 'Numeric') {
          const arr = Array.isArray(v) ? v : [v];
          arr.forEach((item, idx) => {
            if (item === '' || item == null) return;
            const n = Number(item);
            totalReadings++;
            const low = p.lsl != null && n < p.lsl;
            const high = p.usl != null && n > p.usl;
            if (low || high) {
              oosCount++;
              const delta = high ? `+${(n - p.usl).toFixed(1).replace(/\.0$/, '')} ${p.unit} above Max` : `-${(p.lsl - n).toFixed(1).replace(/\.0$/, '')} ${p.unit} below Min`;
              oosItems.push({
                testId: tid, execId: r.id, testName: t.name, runNum: r.num, time: r.time || '',
                paramName: arr.length > 1 ? `${p.name} (S${idx + 1})` : p.name,
                type: 'Numeric', value: n, unit: p.unit || '',
                lsl: p.lsl, usl: p.usl, deltaText: delta, note: r.note || ''
              });
            }
          });
        } else if (isYesNoParam(p) && v) {
          totalReadings++;
          if (isYesNoFlagged(v)) {
            oosCount++;
            oosItems.push({
              testId: tid, execId: r.id, testName: t.name, runNum: r.num, time: r.time || '',
              paramName: p.name, type: 'Yes/No', value: v, unit: '',
              lsl: null, usl: null, deltaText: 'Expected Yes (Flagged)', note: r.note || ''
            });
          }
        }
      });
    });
  });

  return {
    testCount: testIds.length, completedTests,
    totalReadings, okCount: totalReadings - oosCount, oosCount,
    passPct: totalReadings ? Math.round(((totalReadings - oosCount) / totalReadings) * 100) : 100,
    oosItems
  };
}

function renderToleranceGauge(val, lsl, usl, unit = '') {
  if (lsl == null || usl == null || val === '' || val == null || isNaN(Number(val))) return '';
  const n = Number(val);
  const span = Math.max(1, usl - lsl);
  const pad = span * 0.4;
  const min = lsl - pad, max = usl + pad;
  const pct = Math.max(4, Math.min(96, ((n - min) / (max - min)) * 100));
  const oos = n < lsl || n > usl;
  return `
    <div class="tol-bar-wrap" title="Min ${lsl} – Max ${usl} ${unit}">
      <span class="tol-bound tabular-nums">${lsl}</span>
      <div class="tol-track">
        <div class="tol-safe"></div>
        <div class="tol-dot ${oos ? 'oos' : ''}" style="left:${pct.toFixed(1)}%;"></div>
      </div>
      <span class="tol-bound tabular-nums">${usl}</span>
    </div>
  `;
}

function getApprovalChain(inst) {
  if (inst.approvalChain && inst.approvalChain.length) return inst.approvalChain;
  const actors = getQActors();
  const subBy = inst.submittedBy || actors.tester;
  const subAt = inst.submittedAt || inst.date;
  const s2Actor = actors.approver;
  const s2Role = inst.selfSubmitted ? 'Peer Approver (Required)' : 'Approver';
  if (inst.status === 'Approved') {
    return [
      { stage: 1, role: 'Submitted', actor: subBy, state: 'done', meta: subAt },
      { stage: 2, role: 'Approver', actor: actors.approver, state: 'done', meta: 'Verified' },
      { stage: 3, role: 'QA Manager', actor: actors.qaManager, state: 'done', meta: 'Signed off' },
      { stage: 4, role: 'Compliance Release', actor: 'PDF Report', state: 'done', meta: 'Archived in Reports' }
    ];
  }
  if (inst.status === 'Rejected') {
    return [
      { stage: 1, role: 'Submitted', actor: subBy, state: 'done', meta: subAt },
      { stage: 2, role: s2Role, actor: s2Actor, state: 'rejected', meta: inst.reviewerNote || 'Returned for re-check' },
      { stage: 3, role: 'QA Manager', actor: actors.qaManager, state: 'upcoming', meta: 'Paused' },
      { stage: 4, role: 'Compliance Release', actor: 'PDF Report', state: 'upcoming', meta: 'On hold' }
    ];
  }
  return [
    { stage: 1, role: 'Submitted', actor: subBy, state: 'done', meta: subAt },
    { stage: 2, role: s2Role, actor: s2Actor, state: 'current', meta: 'Waiting for review' },
    { stage: 3, role: 'QA Manager', actor: actors.qaManager, state: 'upcoming', meta: 'Next after Stage 2' },
    { stage: 4, role: 'Compliance Release', actor: 'PDF Report', state: 'upcoming', meta: 'Auto-generated' }
  ];
}

function renderApprovalMiniTrack(inst) {
  const chain = getApprovalChain(inst);
  return `
    <div class="ap-mini-track" onclick="event.stopPropagation()">
      ${chain.map((st, idx) => {
    const prefix = st.state === 'done' ? '&#10003;' : st.state === 'current' ? '&#9679; Next:' : st.state === 'rejected' ? '&#10005;' : '&#9675;';
    const lbl = st.state === 'current' ? `${st.role} (${st.actor.split(' (')[0]})` : st.role.split(' ')[0] + ' ' + (st.role.split(' ')[1] || '');
    return `${idx > 0 ? '<span class="ap-sep">&rsaquo;</span>' : ''}<span class="ap-chip ${st.state}">${prefix} ${lbl.trim()}</span>`;
  }).join('')}
    </div>
  `;
}

function toggleDrawer(btn, drawerId) {
  const el = document.getElementById(drawerId);
  if (!el) return;
  const open = !el.classList.contains('open');
  el.classList.toggle('open', open);
  btn.classList.toggle('open', open);
}

function renderHealthStrip(summary, drawerId) {
  if (!summary || !summary.totalReadings) {
    return `<div class="health-row"><div class="health-meta"><span class="cell-sub">No checks recorded yet</span></div><div class="health-track"></div></div>`;
  }
  const okPct = (summary.okCount / summary.totalReadings) * 100;
  const oosPct = (summary.oosCount / summary.totalReadings) * 100;
  const oosDrawerHtml = summary.oosCount ? `
    <div class="oos-drawer" id="${drawerId}" onclick="event.stopPropagation()">
      ${summary.oosItems.map(it => `
        <div class="oos-item">
          <div style="min-width:0;">
            <div style="font-size:12.5px; font-weight:700; color:var(--status-danger-text);">${it.paramName}</div>
            <div class="cell-sub">${it.testName} · #${it.runNum}${it.note ? ' · ' + it.note : ''}</div>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            ${it.type === 'Numeric' ? renderToleranceGauge(it.value, it.lsl, it.usl, it.unit) : ''}
            <span class="pill pill-danger tabular-nums" style="font-weight:700;">${it.value}${it.unit ? ' ' + it.unit : ''}</span>
          </div>
        </div>
      `).join('')}
    </div>
  ` : '';

  return `
    <div class="health-row" onclick="event.stopPropagation()">
      <div class="health-meta">
        <span class="tabular-nums" style="color:var(--text-secondary); font-weight:600;">
          ${summary.okCount}/${summary.totalReadings} passed
          <span style="color:var(--text-muted); font-weight:500;">(${summary.passPct}%)</span>
        </span>
        ${summary.oosCount
      ? `<button type="button" class="oos-toggle" onclick="toggleDrawer(this, '${drawerId}')">
               <span class="caret">&#9656;</span><span>${summary.oosCount} Flagged</span>
             </button>`
      : `<span style="color:var(--status-active-text); font-weight:600; font-size:12px;">&#10003; All passed</span>`}
      </div>
      <div class="health-track">
        <div class="health-ok" style="width:${okPct.toFixed(1)}%;"></div>
        ${oosPct ? `<div class="health-oos" style="width:${oosPct.toFixed(1)}%;"></div>` : ''}
      </div>
      ${oosDrawerHtml}
    </div>
  `;
}

/* Clean Inline SVG SPC Control Chart */
function renderSpcSvg(points, lsl, target, usl, unit) {
  const W = 520, H = 172, padL = 62, padR = 16, padT = 16, padB = 26;
  const vals = points.map(p => p.val).concat([lsl, usl]);
  const minV = Math.min(...vals) - (usl - lsl) * 0.25;
  const maxV = Math.max(...vals) + (usl - lsl) * 0.25;
  const y = v => padT + ((maxV - v) / (maxV - minV || 1)) * (H - padT - padB);
  const x = i => points.length <= 1 ? (padL + W - padR) / 2 : padL + (i / (points.length - 1)) * (W - padL - padR);

  const linePts = points.map((p, i) => `${x(i).toFixed(1)},${y(p.val).toFixed(1)}`).join(' ');
  return `
    <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;">
      <!-- Safe Band -->
      <rect x="${padL}" y="${y(usl).toFixed(1)}" width="${W - padL - padR}" height="${Math.max(2, y(lsl) - y(usl)).toFixed(1)}" fill="var(--chart-band)" />
      <!-- USL / Target / LSL lines -->
      <line x1="${padL}" x2="${W - padR}" y1="${y(usl).toFixed(1)}" y2="${y(usl).toFixed(1)}" stroke="var(--chart-limit, #DC2626)" stroke-dasharray="4 3" stroke-width="1.2" opacity="0.88" />
      <line x1="${padL}" x2="${W - padR}" y1="${y(target).toFixed(1)}" y2="${y(target).toFixed(1)}" stroke="var(--chart-target, #059669)" stroke-dasharray="3 3" stroke-width="1.15" opacity="0.88" />
      <line x1="${padL}" x2="${W - padR}" y1="${y(lsl).toFixed(1)}" y2="${y(lsl).toFixed(1)}" stroke="var(--chart-limit, #DC2626)" stroke-dasharray="4 3" stroke-width="1.2" opacity="0.88" />
      <text x="4" y="${(y(usl) + 3.5).toFixed(1)}" font-size="10" fill="var(--status-danger-text)" font-weight="600">Max ${usl}</text>
      <text x="4" y="${(y(target) + 3.5).toFixed(1)}" font-size="10" fill="var(--status-active-text)" font-weight="600">Tgt ${target}</text>
      <text x="4" y="${(y(lsl) + 3.5).toFixed(1)}" font-size="10" fill="var(--status-danger-text)" font-weight="600">Min ${lsl}</text>
      <!-- Series -->
      <polyline fill="none" stroke="var(--chart-line)" stroke-width="2" points="${linePts}" />
      ${points.map((p, i) => {
    const oos = p.val < lsl || p.val > usl;
    return `<circle cx="${x(i).toFixed(1)}" cy="${y(p.val).toFixed(1)}" r="4.5" fill="${oos ? 'var(--chart-limit, #DC2626)' : 'var(--chart-dot)'}" stroke="var(--bg-surface)" stroke-width="1.5"><title>${p.label}: ${p.val} ${unit}</title></circle>
                <text x="${x(i).toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="10" fill="var(--chart-axis, var(--text-secondary))">${p.label}</text>`;
  }).join('')}
    </svg>
  `;
}

const Q_ICONS = {
  overview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
  exec: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  approve: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
  runs: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  batches: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  tests: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  groups: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="6" rx="1"/><rect x="3" y="13" width="18" height="8" rx="1"/></svg>`,
  reports: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  shifts: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  sidebar: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
  chevron: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
  search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
};

function syncQThemeToggleUI(mode) {
  const isDark = mode === 'dark';
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.innerHTML = isDark ? Q_ICONS.sun : Q_ICONS.moon;
    btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', btn.title);
  }
}
window.__syncQubeThemeUI = syncQThemeToggleUI;
function toggleQubeTheme() {
  if (window.QubeTheme) window.QubeTheme.toggle();
}

function initQualityShell(activeNav, breadcrumbs) {
  const s = getQState();
  const actors = getQActors();
  const shell = document.getElementById('app-shell');
  let dockOpen = true;
  let dockWide = false;
  try {
    const savedDock = localStorage.getItem('qube_dock_open');
    dockOpen = savedDock === null ? true : savedDock === '1';
    dockWide = localStorage.getItem('qube_dock_wide') === '1';
  } catch (e) { }
  if (dockOpen) shell.classList.add('dock-open');
  if (dockWide) shell.classList.add('dock-wide');
  if (dockOpen || dockWide) shell.classList.add('dock-no-anim');

  if (!document.querySelector('link[rel="icon"]')) {
    const fav = document.createElement('link');
    fav.rel = 'icon'; fav.type = 'image/png'; fav.href = '../assets/qube-mark.png';
    document.head.appendChild(fav);
  }

  const pendingCnt = s.instances.filter(i => i.status === 'Pending approval').length;
  const activeRunsCnt = s.runs.filter(r => r.status === 'Running').length;

  const navItems = [
    { href: 'index.html', id: 'overview', label: 'Quality Overview', icon: Q_ICONS.overview, sepAfter: true },
    { href: 'execution.html', id: 'execution', label: 'Test Execution', icon: Q_ICONS.exec },
    { href: 'approvals.html', id: 'approvals', label: 'Test Approvals', icon: Q_ICONS.approve, badge: pendingCnt, alert: true },
    { href: 'runs.html', id: 'runs', label: 'Runs', icon: Q_ICONS.runs, badge: activeRunsCnt },
    { href: 'batches.html', id: 'batches', label: 'Batches', icon: Q_ICONS.batches, sepAfter: true },
    { href: 'tests.html', id: 'tests', label: 'Test Management', icon: Q_ICONS.tests },
    { href: 'test-groups.html', id: 'groups', label: 'Test Groups', icon: Q_ICONS.groups },
    { href: 'shifts.html', id: 'shifts', label: 'Shifts', icon: Q_ICONS.shifts },
    { href: 'reports.html', id: 'reports', label: 'Reports', icon: Q_ICONS.reports, sepAfter: true },
    { href: '../Qube-Core-Redesign/index.html', id: 'core-back', label: 'Enterprise Core', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>' }
  ];

  const expandIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>`;

  shell.insertAdjacentHTML('afterbegin', `
    <div class="qube-dock-wrap" aria-label="Quality Navigation">
      <button type="button" class="qube-q-btn" id="qube-dock-btn" aria-label="Toggle navigation menu" aria-expanded="${dockOpen}" title="Toggle menu">
        <img src="../assets/qube-mark.png" alt="QUBE" />
      </button>
      <nav class="qube-dock-pill" id="qube-dock-pill" style="--total:${navItems.length + 1};">
        ${navItems.map((it, i) => `
          <a href="${it.href}" class="dock-item ${activeNav === it.id ? 'active' : ''}" style="--i:${i};" data-tip="${it.label}" aria-label="${it.label}">
            ${it.icon}
            <span class="dock-label">${it.label}</span>
            ${it.badge ? `<span class="dock-badge ${it.alert ? 'alert' : ''}">${it.badge}</span>` : ''}
          </a>
          ${it.sepAfter ? '<div class="dock-sep"></div>' : ''}
        `).join('')}
        <button type="button" class="dock-item dock-expand-btn" id="qube-dock-expand" style="--i:${navItems.length};" data-tip="${dockWide ? 'Collapse menu' : 'Expand menu'}" aria-label="${dockWide ? 'Collapse navigation labels' : 'Expand navigation labels'}" aria-expanded="${dockWide}">
          ${expandIcon}
          <span class="dock-label">Collapse</span>
        </button>
      </nav>
    </div>
  `);

  const scopeUnit = s.unitScope === 'all' ? null : getQUnit(s, s.unitScope);
  const scopeLbl = scopeUnit ? scopeUnit.name : 'All Units';
  const crumbHtml = breadcrumbs.map((c, idx) => idx === breadcrumbs.length - 1
    ? `<span class="crumb-current">${c.label}</span>`
    : `<a href="${c.href}">${c.label}</a><span class="crumb-sep">/</span>`
  ).join('');

  shell.querySelector('.app-main-wrap').insertAdjacentHTML('afterbegin', `
    <header class="topbar">
      <div class="topbar-left">
        <nav class="breadcrumbs">${crumbHtml}</nav>
      </div>
      <div class="topbar-right">
        <button class="cmd-trigger" type="button" onclick="openQCmd()">
          <span style="display:inline-flex; align-items:center; gap:6px;">${Q_ICONS.search}<span>Quick jump...</span></span>
          <span class="kbd">Ctrl K</span>
        </button>

        <!-- Seamless Module Switcher (Core <-> Quality) -->
        <div class="dropdown">
          <button class="scope-btn" type="button"><span>Quality</span>${Q_ICONS.chevron}</button>
          <div class="dropdown-menu">
            <button class="dropdown-item" onclick="window.location.href='../Qube-Core-Redesign/index.html'"><span>Enterprise Core</span><span class="tag">Core</span></button>
            <button class="dropdown-item selected" onclick="window.location.href='index.html'"><span>Quality Management</span><span class="pill pill-active" style="font-size:10.5px;">Active</span></button>
          </div>
        </div>

        <!-- Global Unit Filter -->
        <div class="dropdown">
          <button class="scope-btn" type="button"><span class="scope-dot"></span><span>${scopeLbl}</span>${Q_ICONS.chevron}</button>
          <div class="dropdown-menu">
            <button class="dropdown-item ${s.unitScope === 'all' ? 'selected' : ''}" data-qscope="all"><span>All Units</span></button>
            ${s.units.map(u => `<button class="dropdown-item ${s.unitScope === u.id ? 'selected' : ''}" data-qscope="${u.id}"><span>${u.name}</span><span class="tag">${u.parent}</span></button>`).join('')}
          </div>
        </div>

        <button class="icon-btn theme-btn" id="theme-toggle-btn" type="button" onclick="toggleQubeTheme()" aria-label="Toggle color theme"></button>
        <div class="dropdown">
          <button class="avatar-btn" type="button" title="${actors.currentUser}">${actors.currentInitials}</button>
          <div class="dropdown-menu">
            <div class="dropdown-header"><div class="dh-title">${actors.currentUser}</div><div class="dh-sub">${actors.currentRole}</div></div>
            <button class="dropdown-item" onclick="window.location.href='../index.html'">Switch industry</button>
            <button class="dropdown-item" onclick="resetQState()">Reset workspace data</button>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item danger" onclick="showToast('Signed out')">Sign out</button>
          </div>
        </div>
      </div>
    </header>
  `);

  document.body.insertAdjacentHTML('beforeend', `
    <div class="overlay" id="qcmd-overlay" onclick="if(event.target===this) closeOverlay('qcmd-overlay')">
      <div class="cmd-modal">
        <div class="cmd-input-row">${Q_ICONS.search}<input id="qcmd-input" placeholder="Jump to any Quality page, test, or run..." oninput="renderQCmd()" /><span class="kbd">ESC</span></div>
        <div class="cmd-results" id="qcmd-results"></div>
      </div>
    </div>
  `);

  syncQThemeToggleUI(window.QubeTheme ? window.QubeTheme.get() : 'light');

  requestAnimationFrame(() => shell.classList.remove('dock-no-anim'));
  const dockBtn = document.getElementById('qube-dock-btn');
  if (dockBtn) {
    dockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = shell.classList.toggle('dock-open');
      dockBtn.setAttribute('aria-expanded', String(isOpen));
      try { localStorage.setItem('qube_dock_open', isOpen ? '1' : '0'); } catch (err) { }
    });
  }
  const expandBtn = document.getElementById('qube-dock-expand');
  if (expandBtn) {
    expandBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isWide = shell.classList.toggle('dock-wide');
      expandBtn.setAttribute('aria-expanded', String(isWide));
      expandBtn.setAttribute('data-tip', isWide ? 'Collapse menu' : 'Expand menu');
      expandBtn.setAttribute('aria-label', isWide ? 'Collapse navigation labels' : 'Expand navigation labels');
      try { localStorage.setItem('qube_dock_wide', isWide ? '1' : '0'); } catch (err) { }
    });
  }
  document.querySelectorAll('.topbar .dropdown > button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const p = btn.parentElement; const was = p.classList.contains('open');
      document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
      if (!was) p.classList.add('open');
    });
  });
  document.addEventListener('click', () => document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open')));
  document.querySelectorAll('[data-qscope]').forEach(btn => {
    btn.addEventListener('click', () => {
      const st = getQState(); st.unitScope = btn.dataset.qscope; saveQState(st);
      showToast(`Unit filter: ${btn.querySelector('span').textContent}`);
      setTimeout(() => window.location.reload(), 160);
    });
  });
}

function openOverlay(id) { const el = document.getElementById(id); if (el) el.classList.add('open'); }
function closeOverlay(id) { const el = document.getElementById(id); if (el) el.classList.remove('open'); }
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openQCmd(); }
  else if (e.key === 'Escape') document.querySelectorAll('.overlay.open').forEach(o => o.classList.remove('open'));
});

function openQCmd() {
  openOverlay('qcmd-overlay');
  const i = document.getElementById('qcmd-input'); i.value = ''; renderQCmd(); setTimeout(() => i.focus(), 40);
}
function renderQCmd() {
  const q = (document.getElementById('qcmd-input').value || '').toLowerCase();
  const pages = [
    { label: 'Quality Overview', tag: 'Quality', href: 'index.html' },
    { label: 'Test Execution', tag: 'Execution', href: 'execution.html' },
    { label: 'Test Approvals', tag: 'Execution', href: 'approvals.html' },
    { label: 'Runs', tag: 'Execution', href: 'runs.html' },
    { label: 'Batches', tag: 'Execution', href: 'batches.html' },
    { label: 'Test Management', tag: 'Config', href: 'tests.html' },
    { label: 'Test Groups', tag: 'Config', href: 'test-groups.html' },
    { label: 'Shifts', tag: 'Config', href: 'shifts.html' },
    { label: 'Reports', tag: 'Reporting', href: 'reports.html' },
    { label: 'Switch to Enterprise Core', tag: 'Core', href: '../Qube-Core-Redesign/index.html' }
  ].filter(p => !q || p.label.toLowerCase().includes(q));
  document.getElementById('qcmd-results').innerHTML = pages.map(p => `<button class="cmd-item" onclick="window.location.href='${p.href}'"><span>${p.label}</span><span class="tag">${p.tag}</span></button>`).join('');
}

