/* ==========================================================================
   Qube Enterprise Core — Profile-Driven Dataset & Shared Utilities
   Loads active industry profile from window.QubeProfiles (plain <script>)
   ========================================================================== */

function getActiveProfile() {
  if (window.QubeProfiles && window.QubeProfiles.getActive) return window.QubeProfiles.getActive();
  return null;
}
function getActiveOrgName() {
  const p = getActiveProfile();
  return p ? p.orgName : 'Qube Org';
}
function getActiveShiftSchedules() {
  const p = getActiveProfile();
  return (p && Array.isArray(p.shiftSchedules)) ? p.shiftSchedules : [];
}

const SHIFT_SCHEDULES = getActiveShiftSchedules();

function buildDefaultState() {
  const p = getActiveProfile();
  if (p && typeof p.buildCoreState === 'function') return p.buildCoreState();
  return { scope: 'all', units: [], unitTypes: [], users: [], roles: [], parameters: [], products: [], modules: [] };
}

const PERMISSION_GROUPS = [
  {
    group: 'Organisation & Hierarchy', items: [
      { id: 'org.view', label: 'View hierarchy & units' },
      { id: 'org.create', label: 'Create units' },
      { id: 'org.edit', label: 'Edit units & assignments' },
      { id: 'org.assign_modules', label: 'Assign modules' }
    ]
  },
  {
    group: 'Users & Access', items: [
      { id: 'user.view', label: 'View users' },
      { id: 'user.create', label: 'Create users' },
      { id: 'user.edit', label: 'Edit users & status' },
      { id: 'role.view', label: 'View roles' },
      { id: 'role.manage', label: 'Manage custom roles' }
    ]
  },
  {
    group: 'Catalogues', items: [
      { id: 'param.view', label: 'View parameters' },
      { id: 'param.manage', label: 'Manage parameters' },
      { id: 'prod.view', label: 'View products & variants' },
      { id: 'prod.manage', label: 'Manage products & variants' }
    ]
  },
  {
    group: 'Quality Operations', items: [
      { id: 'qual.exec', label: 'Execute quality tests' },
      { id: 'qual.approve', label: 'Approve test groups' }
    ]
  }
];

function getCoreStorageKey() {
  return window.QubeProfiles ? window.QubeProfiles.getCoreStorageKey() : 'qube_core_profile_v1_beverage';
}

function getState() {
  try {
    const raw = localStorage.getItem(getCoreStorageKey());
    if (raw) return JSON.parse(raw);
  } catch (e) { }
  const fresh = buildDefaultState();
  saveState(fresh);
  return fresh;
}
function saveState(state) {
  try { localStorage.setItem(getCoreStorageKey(), JSON.stringify(state)); } catch (e) { }
}
function resetState() {
  try {
    if (window.QubeProfiles) window.QubeProfiles.resetCurrent();
    else localStorage.removeItem(getCoreStorageKey());
  } catch (e) { }
  showToast('Workspace data reset');
  setTimeout(() => window.location.reload(), 260);
}

/* Strict Epic Attribute & Module Inheritance Engine */
function ensureUnitMeta(u) {
  if (!u) return u;
  const isSubOrRoot = u.type === 'Organisation' || u.type === 'Sub-organisation';
  if (!u.inheritMode) {
    u.inheritMode = { products: !isSubOrRoot, users: !isSubOrRoot, shifts: !isSubOrRoot };
  }
  if (isSubOrRoot) {
    u.inheritMode.products = false; u.inheritMode.users = false; u.inheritMode.shifts = false;
  }
  if (u.directShiftSchedule === undefined) u.directShiftSchedule = null;
  if (!Array.isArray(u.directProducts)) u.directProducts = [];
  if (!Array.isArray(u.directUsers)) u.directUsers = [];
  if (!Array.isArray(u.directModules)) u.directModules = [];
  return u;
}

function getUnitById(s, id) { return ensureUnitMeta(s.units.find(u => u.id === id)); }
function getChildUnits(s, pid) { return s.units.filter(u => u.parentId === pid).map(ensureUnitMeta); }
function getDescendants(s, pid) { return getChildUnits(s, pid).reduce((a, u) => a.concat([u], getDescendants(s, u.id)), []); }

function getOwningSubOrg(s, unitId) {
  let cur = getUnitById(s, unitId);
  while (cur) {
    if (cur.type === 'Sub-organisation') return cur;
    cur = cur.parentId ? getUnitById(s, cur.parentId) : null;
  }
  return null;
}

function getScopedProductsForUnit(s, unitId) {
  const sub = getOwningSubOrg(s, unitId);
  if (!sub) return [];
  return s.products.filter(p => p.ownerUnitId === sub.id);
}

function getScopedShiftSchedulesForUnit(s, unitId) {
  const sub = getOwningSubOrg(s, unitId);
  if (!sub) return [];
  return getActiveShiftSchedules().filter(ss => ss.subOrgId === sub.id && ss.status === 'Active');
}

/* Strict XOR Resolution for Users, Products, and Shift Schedule (AIN-AC-004..042) */
function resolveUnitAttr(s, unitId, attr) {
  const u = getUnitById(s, unitId);
  if (!u) return { mode: 'own', fromUnit: null, inherited: [], own: [], effective: [] };

  // Modules follow Module Inheritance Epic (MIN-AC-010..012): Root = none; Sub-org = Own; Unit = ALWAYS Owning Sub-org!
  if (attr === 'modules') {
    if (u.type === 'Organisation') return { mode: 'none', fromUnit: null, inherited: [], own: [], effective: [] };
    if (u.type === 'Sub-organisation') {
      const own = [...u.directModules];
      return { mode: 'own', fromUnit: u, inherited: [], own, effective: own };
    }
    const sub = getOwningSubOrg(s, u.id);
    const mods = sub ? [...sub.directModules] : [];
    return { mode: 'always-inherit', fromUnit: sub, inherited: mods.map(id => ({ id, fromName: sub ? sub.name : 'Sub-org' })), own: [], effective: mods };
  }

  // Root Organisation holds Users ONLY (AIN-AC-014)
  if (u.type === 'Organisation' && attr !== 'users') {
    return { mode: 'none', fromUnit: null, inherited: [], own: [], effective: [] };
  }

  // Sub-organisation ALWAYS owns its own assignments (AIN-AC-013)
  const getOwnArr = (node) => {
    if (attr === 'shifts') return node.directShiftSchedule ? [node.directShiftSchedule] : [];
    return attr === 'products' ? [...node.directProducts] : [...node.directUsers];
  };

  const inherits = Boolean(u.type === 'Unit' && u.parentId && u.inheritMode[attr]);
  if (!inherits) {
    const own = getOwnArr(u);
    return { mode: 'own', fromUnit: u, inherited: [], own, effective: own };
  }

  // Strict XOR Inherit: resolves to nearest ancestor that does NOT inherit this attribute
  let p = getUnitById(s, u.parentId);
  while (p && p.type === 'Unit' && p.parentId && p.inheritMode[attr]) {
    p = getUnitById(s, p.parentId);
  }
  const parentOwn = p ? getOwnArr(p) : [];
  const inherited = parentOwn.map(id => ({ id, fromName: p ? p.name : 'Parent', fromId: p ? p.id : null }));
  return { mode: 'inherit', fromUnit: p, inherited, own: [], effective: parentOwn };
}

function getEffectiveProducts(s, unitId) {
  const r = resolveUnitAttr(s, unitId, 'products');
  return { direct: r.own, inherited: r.inherited, mode: r.mode, fromUnit: r.fromUnit, effective: r.effective };
}
function getEffectiveUsers(s, unitId) {
  const r = resolveUnitAttr(s, unitId, 'users');
  return { direct: r.own, inherited: r.inherited, mode: r.mode, fromUnit: r.fromUnit, effective: r.effective };
}
function getEffectiveShifts(s, unitId) { return resolveUnitAttr(s, unitId, 'shifts'); }
function getEffectiveModules(s, unitId) { return resolveUnitAttr(s, unitId, 'modules'); }

function getCascadeImpact(s, unitId, attr) {
  const u = getUnitById(s, unitId);
  const affectedUnits = [];
  if (attr === 'modules') {
    // Module Inheritance Epic (MIN-AC-007): changing a Sub-org affects ALL units beneath it
    if (u && u.type === 'Sub-organisation') getDescendants(s, unitId).forEach(d => affectedUnits.push(d));
  } else {
    function walk(pid) {
      getChildUnits(s, pid).forEach(child => {
        if (child.type === 'Unit' && child.inheritMode[attr]) {
          affectedUnits.push(child);
          walk(child.id);
        }
      });
    }
    walk(unitId);
  }
  const peopleIds = new Set();
  affectedUnits.forEach(x => getEffectiveUsers(s, x.id).effective.forEach(id => peopleIds.add(id)));
  return { affectedUnits, affectedPeopleCount: peopleIds.size };
}

function getUnitGaps(s, unitId) {
  const u = getUnitById(s, unitId);
  if (!u) return [];
  const gaps = [];
  if (u.status === 'Draft') gaps.push({ key: 'status', label: 'Draft (not active)', tab: 'details' });
  if (!getEffectiveUsers(s, u.id).effective.length) gaps.push({ key: 'users', label: 'No users', tab: 'users' });
  if (u.type !== 'Organisation') {
    if (!getEffectiveProducts(s, u.id).effective.length) gaps.push({ key: 'products', label: 'No products', tab: 'products' });
    if (!getEffectiveShifts(s, u.id).effective.length) gaps.push({ key: 'shifts', label: 'No shift schedule', tab: 'shifts' });
    if (!getEffectiveModules(s, u.id).effective.length) gaps.push({ key: 'modules', label: 'No modules', tab: 'modules' });
  }
  return gaps;
}

function getUnitsUsingEntity(s, kind, entityId) {
  const direct = new Set(), inherited = new Set();
  let matchingProducts = [];
  if (kind === 'parameter') {
    matchingProducts = s.products.filter(p => (p.variants || []).some(v => (v.assignedParams || []).some(ap => ap.paramId === entityId)));
  }
  const matchProdIds = matchingProducts.map(p => p.id);

  s.units.forEach(raw => {
    const u = ensureUnitMeta(raw);
    if (kind === 'product') {
      const r = resolveUnitAttr(s, u.id, 'products');
      if (r.own.includes(entityId)) direct.add(u.id);
      else if (r.inherited.some(x => x.id === entityId)) inherited.add(u.id);
    } else if (kind === 'user') {
      const r = resolveUnitAttr(s, u.id, 'users');
      if (r.own.includes(entityId)) direct.add(u.id);
      else if (r.inherited.some(x => x.id === entityId)) inherited.add(u.id);
    } else if (kind === 'module') {
      const r = resolveUnitAttr(s, u.id, 'modules');
      if (r.own.includes(entityId)) direct.add(u.id);
      else if (r.inherited.some(x => x.id === entityId)) inherited.add(u.id);
    } else if (kind === 'parameter') {
      const r = resolveUnitAttr(s, u.id, 'products');
      if (r.own.some(pid => matchProdIds.includes(pid))) direct.add(u.id);
      else if (r.inherited.some(x => matchProdIds.includes(x.id))) inherited.add(u.id);
    }
  });
  return { direct, inherited, matchingProducts };
}

function summarizeUserAccess(s, user) {
  const role = s.roles.find(r => r.name === user.role);
  const perms = role ? role.permissions : [];
  const can = [];
  if (perms.includes('qual.exec')) can.push('run quality tests');
  if (perms.includes('qual.approve')) can.push('approve test results');
  if (perms.includes('prod.manage')) can.push('edit products & variants');
  if (perms.includes('param.manage')) can.push('edit parameters');
  if (perms.includes('org.edit') || perms.includes('org.create')) can.push('manage org units');
  if (perms.includes('user.create') || perms.includes('user.edit')) can.push('provision users');
  if (perms.includes('role.manage')) can.push('configure roles');
  if (!can.length) can.push('view assigned workspaces');
  const unitNames = (user.units || []).map(uid => getUnitById(s, uid)?.name).filter(Boolean);
  const where = unitNames.length ? `across ${unitNames.slice(0, 2).join(', ')}${unitNames.length > 2 ? ` (+${unitNames.length - 2} more)` : ''}` : 'with no units assigned yet';
  return `${user.status === 'Suspended' ? 'Suspended — cannot sign in. Previously could ' : 'Can '}${can.slice(0, 3).join(', ')}${can.length > 3 ? ` (+${can.length - 3} more)` : ''} ${where}.`;
}

function statusPill(st) {
  const s = st || 'Active';
  const cls = s === 'Active' ? 'pill-active' : s === 'Draft' ? 'pill-draft' : 'pill-inactive';
  return `<span class="pill ${cls}"><span class="pill-dot"></span>${s}</span>`;
}
function typeTag(t) {
  const cls = t === 'Organisation' ? 'tag-org' : t === 'Sub-organisation' ? 'tag-suborg' : 'tag-unit';
  return `<span class="tag ${cls}">${t}</span>`;
}

function showToast(msg) {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id = 'toast-container'; c.className = 'toast-container'; document.body.appendChild(c); }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>${msg}</span>`;
  c.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.2s'; setTimeout(() => el.remove(), 200); }, 2300);
}

/* Pagination helper */
function paginate(list, page, pageSize) {
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pages);
  const start = (safePage - 1) * pageSize;
  return {
    items: list.slice(start, start + pageSize),
    total, page: safePage, pages,
    from: total ? start + 1 : 0,
    to: Math.min(start + pageSize, total)
  };
}

function renderPagerHtml(pg, pageSize, onPageFn, onSizeFn) {
  const opts = (pageSize === 9 || pageSize === 18 || pageSize === 36) ? [9, 18, 36] : [10, 25, 50];
  return `
    <span class="tabular-nums">Showing <strong>${pg.from}&ndash;${pg.to}</strong> of <strong>${pg.total}</strong></span>
    <div class="pager">
      <select aria-label="Rows per page" onchange="${onSizeFn}(Number(this.value))">
        ${opts.map(n => `<option value="${n}" ${pageSize === n ? 'selected' : ''}>${n} / page</option>`).join('')}
      </select>
      <button class="btn btn-secondary btn-xs" type="button" ${pg.page <= 1 ? 'disabled' : ''} onclick="${onPageFn}(${pg.page - 1})">&lsaquo; Prev</button>
      <span class="tabular-nums" style="padding:0 4px;">${pg.page} / ${pg.pages}</span>
      <button class="btn btn-secondary btn-xs" type="button" ${pg.page >= pg.pages ? 'disabled' : ''} onclick="${onPageFn}(${pg.page + 1})">Next &rsaquo;</button>
    </div>
  `;
}

const ICONS = {
  overview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
  hierarchy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m0 0H5v4m7-4h7v4"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  roles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  parameters: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`,
  products: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
  modules: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13v8m-4-4h8"/></svg>`,
  sidebar: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>`,
  chevron: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
  search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  external: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  factory: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h1m-1 4h1m-1 4h1"/></svg>`,
  thermometer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>`,
  flask: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 3h6m-5 0v5.5L4.5 18a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 8.5V3"/></svg>`,
  wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  barcode: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 5v14M7 5v14M11 5v14M16 5v14M21 5v14"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  gauge: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
  shieldCheck: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  barChart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
};

function syncThemeToggleUI(mode) {
  const isDark = mode === 'dark';
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', btn.title);
  }
}
window.__syncQubeThemeUI = syncThemeToggleUI;
function toggleQubeTheme() {
  if (window.QubeTheme) window.QubeTheme.toggle();
}

function initShell(activeNav, breadcrumbs) {
  const state = getState();
  const prof = getActiveProfile();
  const orgName = getActiveOrgName();
  const actor = (prof && prof.actors) || { currentUser: 'Admin User', currentRole: 'Quality Admin', currentEmail: 'admin@qube.local', currentInitials: 'AU' };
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

  const navItems = [
    { href: 'index.html', id: 'overview', label: 'Overview', icon: ICONS.overview },
    { href: 'hierarchy.html', id: 'hierarchy', label: 'Hierarchy Management', icon: ICONS.hierarchy },
    { href: 'users.html', id: 'users', label: 'User Management', icon: ICONS.users },
    { href: 'roles.html', id: 'roles', label: 'Roles & Permissions', icon: ICONS.roles, sepAfter: true },
    { href: 'parameters.html', id: 'parameters', label: 'Parameter Management', icon: ICONS.parameters },
    { href: 'products.html', id: 'products', label: 'Product Management', icon: ICONS.products },
    { href: 'modules.html', id: 'modules', label: 'Module Management', icon: ICONS.modules }
  ];

  const expandIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>`;

  shell.insertAdjacentHTML('afterbegin', `
    <div class="qube-dock-wrap" aria-label="Primary Navigation">
      <button type="button" class="qube-q-btn" id="qube-dock-btn" aria-label="Toggle navigation menu" aria-expanded="${dockOpen}" title="Toggle menu">
        <img src="../assets/qube-mark.png" alt="QUBE" />
      </button>
      <nav class="qube-dock-pill" id="qube-dock-pill" style="--total:${navItems.length + 1};">
        ${navItems.map((it, i) => `
          <a href="${it.href}" class="dock-item ${activeNav === it.id ? 'active' : ''}" style="--i:${i};" data-tip="${it.label}" aria-label="${it.label}">
            ${it.icon}
            <span class="dock-label">${it.label}</span>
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

  const activeScopeUnit = state.scope === 'all' ? null : getUnitById(state, state.scope);
  const scopeLabel = activeScopeUnit ? activeScopeUnit.name : `${orgName} (All)`;
  const normCrumbs = (breadcrumbs || []).map((c, idx) => idx === 0 && c.label === 'CCBSL' ? { ...c, label: orgName } : c);
  const crumbHtml = normCrumbs.map((c, idx) => idx === normCrumbs.length - 1
    ? `<span class="crumb-current">${c.label}</span>`
    : `<a href="${c.href}">${c.label}</a><span class="crumb-sep">/</span>`
  ).join('');

  shell.querySelector('.app-main-wrap').insertAdjacentHTML('afterbegin', `
    <header class="topbar">
      <div class="topbar-left">
        <nav class="breadcrumbs" aria-label="Breadcrumb">${crumbHtml}</nav>
      </div>
      <div class="topbar-right">
        <button class="cmd-trigger" type="button" onclick="openCmdPalette()">
          <span style="display:inline-flex; align-items:center; gap:6px;">${ICONS.search}<span>Quick jump...</span></span>
          <span class="kbd">Ctrl K</span>
        </button>
        <div class="dropdown">
          <button class="scope-btn" type="button"><span>Core</span>${ICONS.chevron}</button>
          <div class="dropdown-menu">
            <button class="dropdown-item selected" onclick="window.location.href='index.html'"><span>Enterprise Core</span><span class="pill pill-active" style="font-size:10.5px;">Active</span></button>
            <button class="dropdown-item" onclick="window.location.href='../Qube-Quality-Redesign/index.html'"><span>Quality Management</span>${ICONS.external}</button>
          </div>
        </div>
        <div class="dropdown">
          <button class="scope-btn" type="button"><span class="scope-dot"></span><span>${scopeLabel}</span>${ICONS.chevron}</button>
          <div class="dropdown-menu">
            <button class="dropdown-item ${state.scope === 'all' ? 'selected' : ''}" data-scope="all"><span>${orgName} (All Units)</span><span class="tag">Root</span></button>
            ${state.units.filter(u => u.type === 'Sub-organisation').map(u => `<button class="dropdown-item ${state.scope === u.id ? 'selected' : ''}" data-scope="${u.id}"><span>${u.name}</span><span class="tag tag-suborg">Sub-org</span></button>`).join('')}
          </div>
        </div>
        <button class="icon-btn theme-btn" id="theme-toggle-btn" type="button" onclick="toggleQubeTheme()" aria-label="Toggle color theme"></button>
        <div class="dropdown">
          <button class="avatar-btn" type="button" title="${actor.currentUser}">${actor.currentInitials}</button>
          <div class="dropdown-menu">
            <div class="dropdown-header"><div class="dh-title">${actor.currentUser}</div><div class="dh-sub">${actor.currentEmail}</div></div>
            <button class="dropdown-item" onclick="window.location.href='../index.html'">Switch industry</button>
            <button class="dropdown-item" onclick="resetState()">Reset workspace data</button>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item danger" onclick="showToast('Signed out')">Sign out</button>
          </div>
        </div>
      </div>
    </header>
  `);

  document.body.insertAdjacentHTML('beforeend', `
    <div class="overlay" id="cmd-overlay" onclick="if(event.target===this) closeOverlay('cmd-overlay')">
      <div class="cmd-modal">
        <div class="cmd-input-row">${ICONS.search}<input id="cmd-input" placeholder="Search units, products, parameters, users..." oninput="renderCmdResults()" /><span class="kbd">ESC</span></div>
        <div class="cmd-results" id="cmd-results"></div>
      </div>
    </div>
  `);

  syncThemeToggleUI(window.QubeTheme ? window.QubeTheme.get() : 'light');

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
      const parent = btn.parentElement;
      const wasOpen = parent.classList.contains('open');
      document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
      if (!wasOpen) parent.classList.add('open');
    });
  });
  document.addEventListener('click', () => document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open')));
  document.querySelectorAll('[data-scope]').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = getState(); s.scope = btn.dataset.scope; saveState(s);
      showToast(`Scope: ${btn.querySelector('span').textContent}`);
      setTimeout(() => window.location.reload(), 160);
    });
  });
}

function openOverlay(id) { const el = document.getElementById(id); if (el) el.classList.add('open'); }
function closeOverlay(id) { const el = document.getElementById(id); if (el) el.classList.remove('open'); }
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdPalette(); }
  else if (e.key === 'Escape') document.querySelectorAll('.overlay.open').forEach(o => o.classList.remove('open'));
});

function openCmdPalette() {
  openOverlay('cmd-overlay');
  const inp = document.getElementById('cmd-input'); inp.value = ''; renderCmdResults();
  setTimeout(() => inp.focus(), 40);
}
function renderCmdResults() {
  const q = (document.getElementById('cmd-input').value || '').toLowerCase();
  const s = getState();
  const actions = [
    { label: '+ Add Hierarchy Unit', tag: 'Action', href: 'hierarchy.html?action=add' },
    { label: '+ Add Product (Multi-Variant Wizard)', tag: 'Action', href: 'products.html?action=add' },
    { label: '+ Add User', tag: 'Action', href: 'users.html?action=add' },
    { label: '+ Add Parameter', tag: 'Action', href: 'parameters.html?action=add' },
    { label: 'Compare 2–3 Roles Side-by-Side', tag: 'Action', href: 'roles.html?action=compare' },
    { label: 'Open Quality Management Module', tag: 'Module', href: '../Qube-Quality-Redesign/index.html' }
  ];
  const pages = [
    { label: 'Overview', tag: 'Tab', href: 'index.html' },
    { label: 'Hierarchy Management', tag: 'Tab', href: 'hierarchy.html' },
    { label: 'User Management', tag: 'Tab', href: 'users.html' },
    { label: 'Roles & Permissions', tag: 'Tab', href: 'roles.html' },
    { label: 'Parameter Management', tag: 'Tab', href: 'parameters.html' },
    { label: 'Product Management', tag: 'Tab', href: 'products.html' },
    { label: 'Module Management', tag: 'Tab', href: 'modules.html' }
  ];
  const filt = arr => arr.filter(x => !q || x.label.toLowerCase().includes(q)).slice(0, 6);
  const groups = [
    { name: 'Quick Actions', items: filt(actions) },
    { name: 'Pages', items: filt(pages) },
    { name: 'Hierarchy Units', items: filt(s.units.map(u => ({ label: u.name, tag: u.type, href: `hierarchy.html?unit=${u.id}` }))) },
    { name: 'Products', items: filt(s.products.map(p => ({ label: p.name, tag: `${p.variants.length}v`, href: `products.html?product=${p.id}` }))) },
    { name: 'Users', items: filt(s.users.map(u => ({ label: u.name, tag: u.role, href: `users.html?user=${u.id}` }))) }
  ].filter(g => g.items.length);

  document.getElementById('cmd-results').innerHTML = groups.map(g => `
    <div class="cmd-group-lbl">${g.name}</div>
    ${g.items.map(i => `<button class="cmd-item" type="button" onclick="window.location.href='${i.href}'"><span>${i.label}</span><span class="tag">${i.tag}</span></button>`).join('')}
  `).join('') || `<div style="padding:18px; text-align:center; color:var(--text-muted);">No matching actions or items</div>`;
}
