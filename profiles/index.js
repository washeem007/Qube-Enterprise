/* ==========================================================================
   Qube Industry Profile Registry & Safe localStorage Manager
   Loaded via <script> tags so everything runs cleanly from file://
   ========================================================================== */
(function () {
  const PROFILE_KEY = 'qube_active_industry_v1';
  const THEME_KEY = 'qube_theme_v1';
  const CORE_KEY_PREFIX = 'qube_core_profile_v2_';
  const QUAL_KEY_PREFIX = 'qube_quality_profile_v5_';

  const LEGACY_KEYS = [
    'qube_quality_profile_v4_beverage', 'qube_quality_profile_v4_food', 'qube_quality_profile_v4_pharma',
    'qube_quality_profile_v3_beverage', 'qube_quality_profile_v3_food', 'qube_quality_profile_v3_pharma',
    'qube_quality_profile_v2_beverage', 'qube_quality_profile_v2_food', 'qube_quality_profile_v2_pharma',
    'qube_core_profile_v1_beverage', 'qube_core_profile_v1_food', 'qube_core_profile_v1_pharma',
    'qube_quality_profile_v1_beverage', 'qube_quality_profile_v1_food', 'qube_quality_profile_v1_pharma',
    'qube_enterprise_scale_v7', 'qube_enterprise_scale_v6', 'qube_enterprise_scale_v5', 'qube_enterprise_scale_v4',
    'qube_quality_v5', 'qube_quality_v4', 'qube_quality_v3'
  ];

  function safeGet(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) {}
  }
  function safeRemove(k) {
    try { localStorage.removeItem(k); } catch (e) {}
  }

  function listProfiles() {
    const map = window.QUBE_PROFILES || {};
    return ['beverage', 'food', 'pharma'].map(id => map[id]).filter(Boolean);
  }

  function getActiveProfileId() {
    const saved = safeGet(PROFILE_KEY);
    if (saved && window.QUBE_PROFILES && window.QUBE_PROFILES[saved]) return saved;
    return 'beverage';
  }

  function getActiveProfile() {
    const id = getActiveProfileId();
    return (window.QUBE_PROFILES && window.QUBE_PROFILES[id]) || listProfiles()[0];
  }

  function getCoreStorageKey(id) {
    return CORE_KEY_PREFIX + (id || getActiveProfileId());
  }

  function getQualityStorageKey(id) {
    return QUAL_KEY_PREFIX + (id || getActiveProfileId());
  }

  function clearAllProfileStorage() {
    ['beverage', 'food', 'pharma'].forEach(id => {
      safeRemove(CORE_KEY_PREFIX + id);
      safeRemove(QUAL_KEY_PREFIX + id);
    });
    LEGACY_KEYS.forEach(safeRemove);
  }

  function selectProfile(id) {
    if (!window.QUBE_PROFILES || !window.QUBE_PROFILES[id]) return;
    // Wipe all cached data so switching industry leaves ZERO cross-industry leftovers
    clearAllProfileStorage();
    safeSet(PROFILE_KEY, id);
    const prof = window.QUBE_PROFILES[id];
    safeSet(getCoreStorageKey(id), JSON.stringify(prof.buildCoreState()));
    safeSet(getQualityStorageKey(id), JSON.stringify(prof.buildQualityState()));
  }

  function resetCurrentProfile() {
    const id = getActiveProfileId();
    const prof = getActiveProfile();
    if (!prof) return;
    clearAllProfileStorage();
    safeSet(PROFILE_KEY, id);
    safeSet(getCoreStorageKey(id), JSON.stringify(prof.buildCoreState()));
    safeSet(getQualityStorageKey(id), JSON.stringify(prof.buildQualityState()));
  }

  function getTheme() {
    const t = safeGet(THEME_KEY);
    return t === 'dark' ? 'dark' : 'light';
  }
  function applyTheme(t) {
    const mode = t === 'dark' ? 'dark' : 'light';
    try {
      document.documentElement.setAttribute('data-theme', mode);
      document.documentElement.style.colorScheme = mode;
      document.documentElement.style.background = mode === 'dark' ? '#111720' : '';
    } catch (e) {}
    return mode;
  }
  function setTheme(t) {
    const mode = applyTheme(t);
    safeSet(THEME_KEY, mode);
    if (typeof window.__syncQubeThemeUI === 'function') window.__syncQubeThemeUI(mode);
    return mode;
  }
  function toggleTheme() {
    return setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  // Dynamic relative date helpers so workspace dates always match the current day
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dateAtOffset(offsetDays) {
    const d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    return d;
  }
  function dayFull(offsetDays) {
    const d = dateAtOffset(offsetDays || 0);
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  function dayShort(offsetDays, timeStr) {
    const d = dateAtOffset(offsetDays || 0);
    const base = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    return timeStr ? `${base}, ${timeStr}` : base;
  }
  function nowTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function msAgo(minutes) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 5, 0, 0).getTime();
    const target = now.getTime() - (Number(minutes) || 0) * 60000;
    return Math.max(startOfToday, target);
  }
  function shortFromMs(ms) {
    const d = new Date(ms);
    return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function fullFromMs(ms) {
    const d = new Date(ms);
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  window.QubeDates = {
    dayFull,
    dayShort,
    todayFull: () => dayFull(0),
    nowShort: () => dayShort(0, nowTime()),
    nowTime,
    msAgo,
    shortFromMs,
    fullFromMs
  };

  // Apply immediately on script load to avoid light flash on navigation
  applyTheme(getTheme());

  window.QubeTheme = {
    get: getTheme,
    set: setTheme,
    toggle: toggleTheme,
    apply: applyTheme
  };

  window.QubeProfiles = {
    PROFILE_KEY,
    list: listProfiles,
    getActiveId: getActiveProfileId,
    getActive: getActiveProfile,
    getCoreStorageKey,
    getQualityStorageKey,
    select: selectProfile,
    resetCurrent: resetCurrentProfile,
    safeGet,
    safeSet,
    safeRemove
  };
})();
