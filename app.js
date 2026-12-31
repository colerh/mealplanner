// ── App shell: navigation, home, theme, backup, startup ─────────────────────

// ── Navigation ────────────────────────────────────────────────────────────────
// `section` picks the accent color: purple for fitness, amber for meals.
const TABS = {
  home:        { label: 'Home',        icon: 'home',      render: () => renderHome() },
  log:         { label: 'Workout',     icon: 'dumbbell',  section: 'fitness', render: () => {} }, // built once, keeps unsaved input
  health:      { label: 'Health',      icon: 'heart',     section: 'fitness', render: () => { healthViewDate = getTodayStr(); renderHealth(); } },
  muscle:      { label: 'Muscle Map',  icon: 'user',      section: 'fitness', render: () => renderMuscleMap() },
  progress:    { label: 'Progress',    icon: 'activity',  section: 'fitness', render: () => renderProgress() },
  goals:       { label: 'Goals',       icon: 'target',    section: 'fitness', render: () => renderGoals() },
  history:     { label: 'History',     icon: 'clock',     section: 'fitness', render: () => renderHistory() },
  templates:   { label: 'Templates',   icon: 'file-text', section: 'fitness', render: () => renderTemplates() },
  leaderboard: { label: 'Leaderboard', icon: 'trophy',    section: 'fitness', render: () => renderLeaderboard() },
  plan:        { label: 'Plan',        icon: 'calendar',  section: 'meals', render: () => renderPlanTab() },
  recipes:     { label: 'Recipes',     icon: 'book',      section: 'meals', render: () => renderRecipesTab() },
  pantry:      { label: 'Pantry',      icon: 'box',       section: 'meals', render: () => renderPantryTab() },
  shopping:    { label: 'Shopping',    icon: 'cart',      section: 'meals', render: () => renderShoppingTab() },
  tv:          { label: 'TV Mode',     icon: 'tv',        section: 'meals', render: () => renderTvTab() },
  settings:    { label: 'Settings',    icon: 'sliders',   render: () => renderSettingsTab() },
};
const MEAL_TABS = ['plan', 'recipes', 'pantry', 'shopping'];
const MENU_TABS = ['progress', 'goals', 'muscle', 'history', 'templates', 'leaderboard', 'tv', 'settings'];

let activeTab = 'home';
let lastMealTab = 'plan';

function buildNav() {
  const item = id => `<a class="nav-item" data-tab="${id}">${svgI(TABS[id].icon, 17)} ${TABS[id].label}</a>`;
  const group = section => Object.keys(TABS).filter(id => TABS[id].section === section).map(item).join('');
  document.getElementById('sidebar-items').innerHTML = `
    ${item('home')}
    <div class="nav-group" data-section="fitness"><div class="nav-group-label">Fitness</div>${group('fitness')}</div>
    <div class="nav-group" data-section="meals"><div class="nav-group-label">Meals</div>${group('meals')}</div>
    ${item('settings')}`;

  const bottom = (id, icon, label, attrs) => `<button class="nav-item" ${attrs}>${svgI(icon, 21)}<span>${label}</span></button>`;
  document.getElementById('bottom-nav').innerHTML =
    ['home', 'log', 'health'].map(id => bottom(id, TABS[id].icon, TABS[id].label, `data-tab="${id}"`)).join('')
    + bottom('meals', 'utensils', 'Meals', 'id="meals-btn"')
    + bottom('menu', 'menu', 'Menu', 'id="menu-btn"');

  document.getElementById('meals-subnav').innerHTML = MEAL_TABS.map(id => `<button class="subnav-btn" data-tab="${id}">${TABS[id].label}</button>`).join('');
  document.getElementById('menu-grid').innerHTML = MENU_TABS.map(id => `
    <button class="menu-item" data-tab="${id}" data-section="${TABS[id].section || ''}">
      <span class="menu-item-icon">${svgI(TABS[id].icon, 22, 'var(--accent)')}</span>
      <span class="menu-item-label">${TABS[id].label}</span>
    </button>`).join('');

  document.querySelectorAll('#sidebar [data-tab], #bottom-nav [data-tab], #meals-subnav [data-tab], #menu-grid [data-tab]')
    .forEach(el => el.addEventListener('click', () => showTab(el.dataset.tab)));
  document.getElementById('meals-btn').addEventListener('click', () => showTab(MEAL_TABS.includes(activeTab) ? 'plan' : lastMealTab));
  const overlay = document.getElementById('menu-overlay');
  document.getElementById('menu-btn').addEventListener('click', () => overlay.classList.add('open'));
  document.getElementById('menu-close').addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
}

function showTab(id) {
  if (activeTab === 'tv' && id !== 'tv') stopTvDashboard();
  const moved = activeTab !== id;
  activeTab = id;
  const isMeal = MEAL_TABS.includes(id);
  if (isMeal) lastMealTab = id;
  document.body.dataset.section = TABS[id].section || '';
  document.body.classList.toggle('has-subnav', isMeal);
  document.querySelectorAll('.tab-content').forEach(t => t.classList.toggle('active', t.id === 'tab-' + id));
  document.querySelectorAll('#sidebar [data-tab], #bottom-nav [data-tab], #meals-subnav [data-tab]')
    .forEach(n => n.classList.toggle('active', n.dataset.tab === id));
  document.getElementById('meals-btn').classList.toggle('active', isMeal);
  document.getElementById('menu-btn').classList.toggle('active', MENU_TABS.includes(id));
  document.getElementById('menu-overlay').classList.remove('open');
  TABS[id].render();
  if (moved) window.scrollTo(0, 0);
}
function refreshCurrentTab() { showTab(activeTab); }

// Redraw after a background sync brought in changes, unless that would throw
// away something half-typed or sit behind an open dialog.
function refreshAfterSync() {
  const busy = document.querySelector('.modal-overlay, .cookmode-overlay')
    || document.activeElement?.matches('input, textarea, select')
    || (activeTab === 'recipes' && ['form', 'import'].includes(recipeView.mode));
  if (!busy && (activeTab === 'home' || activeTab === 'settings' || TABS[activeTab].section === 'meals')) refreshCurrentTab();
}

// ── Home: today's meals ───────────────────────────────────────────────────────
function renderHomeMeals() {
  const el = document.getElementById('home-meals');
  const today = getTodayStr();
  const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));
  const mealPlan = getMealPlan(), templates = getMealTemplates();
  el.innerHTML = `
    <div class="section-header">
      <h2>Today's Meals</h2>
      <button class="btn btn-ghost btn-sm" id="home-goto-plan">Plan &rarr;</button>
    </div>
    ${getSettings().mealSlots.map(slot => slotRowHtml(today, slot, mealPlan, recipesById, templates, false)).join('')}`;
  attachSlotRowHandlers(el, renderHome);
  el.querySelector('#home-goto-plan').addEventListener('click', () => showTab('plan'));
}

// ── Theme ─────────────────────────────────────────────────────────────────────
function themeLabel() { return document.documentElement.dataset.theme === 'dark' ? '☀️ Light' : '🌙 Dark'; }
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('mealplanner_theme', theme);
  document.querySelectorAll('[data-theme-toggle]').forEach(btn => { btn.textContent = themeLabel(); });
  const statusBarMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (statusBarMeta) statusBarMeta.content = theme === 'dark' ? 'black-translucent' : 'default';
}

// ── Backup ────────────────────────────────────────────────────────────────────
// Left out on purpose: Kroger tokens and the sync code (a backup file gets
// shared around), plus per-device flags and the theme.
const FITNESS_KEYS = ['ironlog_profile', 'ironlog_logs', 'ironlog_health', 'ironlog_goals', 'ironlog_templates', 'ironlog_templates_seeded', 'ironlog_wagers', 'ironlog_log_draft'];
const MEAL_KEYS = [...SYNCED_KEYS];
const BACKUP_VERSION = 1;

function buildBackup() {
  const data = {};
  [...FITNESS_KEYS, ...MEAL_KEYS].forEach(k => {
    const raw = localStorage.getItem(k);
    if (raw !== null) data[k] = JSON.parse(raw);
  });
  return { app: 'ironforge', version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data };
}

async function exportBackup() {
  let json;
  try { json = JSON.stringify(buildBackup()); }
  catch (e) { console.error('Backup export:', e); toast('Export failed: some saved data is unreadable.', 'error'); return; }
  const name = `ironforge-backup-${getTodayStr()}.json`;

  // Installed phone apps handle the share sheet better than a file download
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare) {
    const file = new File([json], name, { type: 'application/json' });
    if (navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); toast('Backup exported.', 'success'); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
  }
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast('Backup exported.', 'success');
}

// Accepts this app's backups plus the older IronLog and MealPlanner formats.
// Returns { data, keys, label }: `keys` is everything the import replaces, so
// importing one app's old backup never touches the other's data.
function parseBackup(text) {
  let b;
  try { b = JSON.parse(text); } catch { throw new Error('That file is not a valid backup.'); }
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!isObj(b)) throw new Error('That file is not a valid backup.');

  let data, keys, label;
  if (b.app === 'ironforge' || b.app === 'ironlog') {
    if (!isObj(b.data)) throw new Error('That backup is damaged. Nothing was changed.');
    if (!(b.version <= BACKUP_VERSION)) throw new Error('That backup is from a newer version of the app.');
    keys = b.app === 'ironlog' ? FITNESS_KEYS : [...FITNESS_KEYS, ...MEAL_KEYS];
    label = b.app === 'ironlog' ? 'your workouts and health data' : 'everything';
    data = b.data;
  } else if (['recipes', 'pantry', 'mealPlan', 'shoppingList'].some(k => Array.isArray(b[k]))) {
    data = {};
    Object.entries(SYNC_FIELDS).forEach(([name, field]) => { if (b[name]) data[field.key] = b[name]; });
    keys = Object.keys(data); // the old format left some data out: don't erase what it doesn't mention
    label = 'your recipes, pantry, plan and shopping list';
  } else throw new Error('That is not an Iron Forge, IronLog or MealPlanner backup.');

  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s);
  const listOk = (k, itemOk = () => true) => data[k] === undefined || (Array.isArray(data[k]) && data[k].every(i => isObj(i) && itemOk(i)));
  const objOk = k => data[k] === undefined || isObj(data[k]);
  const str = v => typeof v === 'string' && v !== '';
  const ok = (data.ironlog_profile == null || (isObj(data.ironlog_profile) && str(data.ironlog_profile.name)))
    && listOk('ironlog_logs', l => isDate(l.date)) && listOk('ironlog_wagers')
    && listOk('ironlog_templates', t => Array.isArray(t.exercises))
    && objOk('ironlog_goals') && objOk('ironlog_log_draft')
    && objOk('ironlog_health') && Object.keys(data.ironlog_health || {}).every(isDate)
    && listOk('mealplanner_recipes', r => str(r.id) && str(r.title)) && listOk('mealplanner_pantry', p => str(p.ingredientName))
    && listOk('mealplanner_mealplan', e => isDate(e.date)) && listOk('mealplanner_shopping', i => str(i.ingredientName))
    && listOk('mealplanner_mealTemplates') && listOk('mealplanner_cookLog') && listOk('mealplanner_collections')
    && ['mealplanner_settings', 'mealplanner_aisleMap', 'mealplanner_pushPrefs'].every(objOk);
  if (!ok) throw new Error('That backup is damaged. Nothing was changed.');
  return { data, keys, label };
}

// IronLog used to store full-size camera photos; shrink them on the way in so
// both apps' data fits in one browser's storage.
async function shrinkOldPhotos(logs) {
  for (const log of logs || []) {
    if (typeof log.photo !== 'string' || log.photo.length < 400_000) continue;
    try { log.photo = await resizeImageFile(await (await fetch(log.photo)).blob(), 900, 0.7); } catch { /* keep the original */ }
  }
}

// Replaces `keys`; puts the old data back if anything doesn't fit
function restoreBackup(data, keys) {
  clearTimeout(_autoSaveTimer);
  clearTimeout(syncPushTimer);
  const before = keys.map(k => [k, localStorage.getItem(k)]);
  try {
    keys.forEach(k => localStorage.removeItem(k));
    keys.forEach(k => { if (data[k] != null) localStorage.setItem(k, JSON.stringify(data[k])); });
  } catch {
    keys.forEach(k => localStorage.removeItem(k));
    before.forEach(([k, v]) => { if (v !== null) localStorage.setItem(k, v); });
    throw new Error('Not enough storage for that backup. Nothing was changed.');
  }
}

async function importBackup(input) {
  const file = input.files?.[0];
  if (!file) return;
  try {
    const { data, keys, label } = parseBackup(await file.text());
    const count = (k, one, many) => data[k] ? `${data[k].length} ${data[k].length === 1 ? one : many}` : null;
    const contents = [count('ironlog_logs', 'logged workout day', 'logged workout days'), count('mealplanner_recipes', 'recipe', 'recipes')].filter(Boolean).join(' and ');
    if (!(await confirmDialog(`This replaces ${label} on this device with the backup${contents ? ` (${contents})` : ''}. This can't be undone.`))) return;
    await shrinkOldPhotos(data.ironlog_logs);
    restoreBackup(data, keys);
    location.reload();
  } catch (e) {
    console.error('Backup import:', e);
    toast(e.message, 'error');
  } finally { input.value = ''; }
}

function eraseAllData() {
  clearTimeout(_autoSaveTimer);
  clearTimeout(syncPushTimer);
  Object.keys(localStorage).filter(k => /^(ironlog|mealplanner)_/.test(k) && k !== 'mealplanner_theme').forEach(k => localStorage.removeItem(k));
  location.reload();
}

// ── Startup ───────────────────────────────────────────────────────────────────
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById('install-btn').style.display = '';
});

async function checkKrogerOAuthRedirect() {
  const params = new URLSearchParams(location.search);
  if (!params.has('code') && !params.has('error')) return;
  history.replaceState({}, '', location.pathname);
  const result = await handleKrogerOAuthRedirect(params);
  toast(result.ok ? 'Kroger account connected.' : `Kroger connect failed: ${result.error}`, result.ok ? 'success' : 'error');
  showTab('settings');
}

document.addEventListener('DOMContentLoaded', () => {
  buildNav();
  applyTheme(localStorage.getItem('mealplanner_theme') || 'light');
  document.addEventListener('click', e => {
    if (e.target.closest('[data-theme-toggle]')) applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  document.getElementById('install-btn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('install-btn').style.display = 'none';
  });

  initFitness();
  showTab('home');
  checkKrogerOAuthRedirect();
  syncInBackground();

  const offlineBanner = document.getElementById('offline-banner');
  const updateOnlineStatus = () => offlineBanner.classList.toggle('show', !navigator.onLine);
  window.addEventListener('online', () => { updateOnlineStatus(); syncInBackground(); connectFamily(); });
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(err => console.warn('sw register failed', err));
});
