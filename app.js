// ── Icon system (Lucide, MIT) ─────────────────────────────────────────────────
const IC = {
  book:     '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z"/><path d="M4 19.5V6.5"/>',
  box:      '<path d="M21 8 12 3 3 8l9 5 9-5Z"/><path d="M3 8v9l9 5 9-5V8"/><path d="M12 13v9"/>',
  cart:     '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h2l2.4 12.2a2 2 0 0 0 2 1.6H18a2 2 0 0 0 2-1.6L21.5 7H5.5"/>',
  calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  check:    '<polyline points="20 6 9 17 4 12"/>',
  x:        '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
};
function svgI(name, size = 16, color = 'currentColor') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true">${IC[name] || ''}</svg>`;
}

// ── Storage ───────────────────────────────────────────────────────────────────
// Keys included in cross-device sync (see the SYNC section below). Kroger
// tokens and the per-device theme are deliberately excluded — tokens because
// the sync store has no real access control, theme because it's a per-device
// preference, not app data.
const SYNCED_KEYS = new Set(['mealplanner_recipes', 'mealplanner_pantry', 'mealplanner_mealplan', 'mealplanner_shopping', 'mealplanner_settings', 'mealplanner_aisleMap', 'mealplanner_mealTemplates', 'mealplanner_pushPrefs', 'mealplanner_cookLog', 'mealplanner_collections']);
let suppressSyncPush = false;
let syncDirty = false; // true when this device has local edits not yet pushed

const ls = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => {
    localStorage.setItem(k, JSON.stringify(v));
    if (SYNCED_KEYS.has(k) && !suppressSyncPush) { syncDirty = true; scheduleSyncPush(); }
  },
};

const getRecipes  = () => ls.get('mealplanner_recipes') || [];
const setRecipes  = v  => ls.set('mealplanner_recipes', v);
const getPantry   = () => ls.get('mealplanner_pantry') || [];
const setPantry   = v  => ls.set('mealplanner_pantry', v);
const getMealPlan = () => ls.get('mealplanner_mealplan') || [];
const setMealPlan = v  => ls.set('mealplanner_mealplan', v);
const getShopping = () => ls.get('mealplanner_shopping') || [];
const setShopping = v  => ls.set('mealplanner_shopping', v);
const getSettings = () => ({ mealSlots: ['breakfast', 'lunch', 'dinner'], weekStartsOn: 1, krogerLocationId: null, krogerLocationLabel: null, ...(ls.get('mealplanner_settings') || {}) });
const setSettings = v  => ls.set('mealplanner_settings', v);
const getKrogerTokens  = () => ls.get('mealplanner_kroger_tokens');
const setKrogerTokens  = v  => ls.set('mealplanner_kroger_tokens', v);
const clearKrogerTokens = () => localStorage.removeItem('mealplanner_kroger_tokens');
const getKrogerAppToken = () => ls.get('mealplanner_kroger_app_token');
const setKrogerAppToken = v  => ls.set('mealplanner_kroger_app_token', v);

// ── Aisle / section grouping ─────────────────────────────────────────────────
// Store-agnostic (not tied to any one retailer's catalog). A learned map of
// ingredient name -> aisle key is kept so the app gets smarter about your
// shopping list layout over time instead of needing a live store catalog.
const AISLE_ORDER = ['produce', 'dairy', 'meat', 'bakery', 'frozen', 'pantry', 'beverages', 'household', 'other'];
const AISLE_LABELS = {
  produce: '🥦 Produce', dairy: '🥛 Dairy & Eggs', meat: '🥩 Meat & Seafood',
  bakery: '🍞 Bakery', frozen: '🧊 Frozen', pantry: '🥫 Pantry',
  beverages: '🥤 Beverages', household: '🧻 Household', other: '🏷️ Other',
};
const AISLE_KEYWORDS = {
  produce: ['lettuce', 'spinach', 'kale', 'apple', 'banana', 'onion', 'garlic', 'potato', 'tomato', 'carrot', 'pepper', 'cucumber', 'avocado', 'lemon', 'lime', 'broccoli', 'celery', 'mushroom', 'berry', 'berries', 'fruit', 'vegetable', 'herb', 'cilantro', 'parsley', 'basil', 'ginger'],
  dairy: ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'egg', 'sour cream', 'half and half', 'cottage cheese'],
  meat: ['chicken', 'beef', 'pork', 'turkey', 'bacon', 'sausage', 'steak', 'ground beef', 'fish', 'salmon', 'shrimp', 'tilapia', 'tuna', 'ham', 'lamb'],
  bakery: ['bread', 'bagel', 'bun', 'roll', 'tortilla', 'baguette', 'muffin', 'croissant', 'pita'],
  frozen: ['frozen', 'ice cream', 'popsicle'],
  beverages: ['soda', 'juice', 'water', 'coffee', 'tea', 'wine', 'beer', 'sparkling'],
  household: ['paper towel', 'napkin', 'toilet paper', 'detergent', 'soap', 'trash bag', 'foil', 'plastic wrap', 'dish soap', 'sponge', 'cleaner'],
  pantry: ['flour', 'sugar', 'rice', 'pasta', 'bean', 'oil', 'vinegar', 'sauce', 'spice', 'salt', 'pepper', 'cereal', 'oats', 'can ', 'canned', 'broth', 'stock', 'nut', 'honey', 'syrup', 'baking'],
};
function guessAisle(name) {
  const lower = (name || '').toLowerCase();
  for (const aisle of AISLE_ORDER) {
    const words = AISLE_KEYWORDS[aisle];
    if (words && words.some(w => lower.includes(w))) return aisle;
  }
  return 'other';
}
const getAisleMap = () => ls.get('mealplanner_aisleMap') || {};
const setAisleMap = v => ls.set('mealplanner_aisleMap', v);
function resolveAisle(name) {
  const key = normalizeIngredientName(name);
  const map = getAisleMap();
  if (map[key]) return map[key];
  const guess = guessAisle(name);
  map[key] = guess;
  setAisleMap(map);
  return guess;
}
function setIngredientAisle(name, aisle) {
  const map = getAisleMap();
  map[normalizeIngredientName(name)] = aisle;
  setAisleMap(map);
}

// ── Expiration suggestions ───────────────────────────────────────────────────
// Rough, editable defaults for "how many days from now this probably goes
// bad," guessed from the item's name — a convenience starting point (e.g.
// right after a barcode scan), not food-safety guidance. Only perishables
// get a guess; pantry/household/other items don't spoil on any predictable
// schedule, so no default is suggested for those.
const EXPIRY_KEYWORD_DAYS = [
  // Dairy & eggs
  ['egg', 28], ['butter', 60], ['sour cream', 14], ['cottage cheese', 7],
  ['cream cheese', 14], ['half and half', 7], ['shredded cheese', 10],
  ['cheese', 21], ['yogurt', 14], ['cream', 7], ['milk', 7],
  // Meat & seafood (fresh, short)
  ['bacon', 7], ['sausage', 7], ['deli', 5], ['ham', 5],
  ['ground beef', 2], ['ground turkey', 2], ['chicken', 2], ['turkey', 2],
  ['steak', 4], ['pork', 4], ['beef', 4], ['lamb', 4],
  ['shrimp', 2], ['salmon', 2], ['tilapia', 2], ['tuna', 2], ['fish', 2],
  // Bakery
  ['tortilla', 14], ['pita', 7], ['bagel', 5], ['bun', 5], ['roll', 5],
  ['croissant', 3], ['muffin', 4], ['bread', 5],
  // Produce
  ['berry', 4], ['berries', 4], ['lettuce', 5], ['spinach', 5], ['kale', 5],
  ['herb', 5], ['cilantro', 5], ['parsley', 5], ['basil', 5], ['mushroom', 5],
  ['avocado', 4], ['tomato', 5], ['cucumber', 7], ['pepper', 10], ['broccoli', 7],
  ['celery', 14], ['carrot', 21], ['lemon', 14], ['lime', 14],
  ['banana', 5], ['apple', 21], ['potato', 30], ['onion', 30], ['garlic', 60],
  // Frozen (freezing massively extends shelf life — rough ballpark only)
  ['frozen', 90], ['ice cream', 60], ['popsicle', 90],
];
function suggestExpiryDays(name) {
  const lower = (name || '').toLowerCase();
  const hit = EXPIRY_KEYWORD_DAYS.find(([kw]) => lower.includes(kw));
  if (hit) return hit[1];
  switch (guessAisle(name)) {
    case 'dairy': return 10;
    case 'meat': return 3;
    case 'bakery': return 6;
    case 'produce': return 7;
    case 'frozen': return 90;
    default: return null;
  }
}
function suggestExpiryDate(name) {
  const days = suggestExpiryDays(name);
  return days == null ? null : toISODate(addDays(new Date(), days));
}

// ── Recurring meal templates ─────────────────────────────────────────────────
// A day-of-week + meal-slot -> recipe pairing (e.g. "Taco Tuesday") that gets
// auto-suggested on matching empty slots in the week view.
const DOW_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const getMealTemplates = () => ls.get('mealplanner_mealTemplates') || [];
const setMealTemplates = v => ls.set('mealplanner_mealTemplates', v);

// ── Cook log ──────────────────────────────────────────────────────────────────
// One entry per time a recipe gets marked cooked (from Cook Mode or the quick
// "Mark as Cooked" button) — backs the cook-count badge/bias, the leftovers
// prompt, and the weekly recap's "cooked N recipes" stat.
const getCookLog = () => ls.get('mealplanner_cookLog') || [];
const setCookLog = v => ls.set('mealplanner_cookLog', v);
function logRecipeCooked(recipeId, dateISO) {
  const log = getCookLog();
  log.push({ id: uuid(), recipeId, date: dateISO || getTodayStr() });
  setCookLog(log);
}
function cookCount(recipeId) { return getCookLog().filter(e => e.recipeId === recipeId).length; }

// ── Weekly recap ──────────────────────────────────────────────────────────────
// Shown on the Today view on Sundays: how many recipes got cooked, and what
// share of the shopping items added this week actually got checked off.
// Dismissal is a per-device UI preference, not app data, so it stays out of
// SYNCED_KEYS / ls and lives in plain localStorage.
function weeklyRecapStats() {
  const sinceISO = toISODate(addDays(new Date(), -6));
  const cookedCount = getCookLog().filter(e => e.date >= sinceISO).length;
  const itemsThisWeek = getShopping().filter(i => i.addedAt && i.addedAt.slice(0, 10) >= sinceISO);
  const usedPct = itemsThisWeek.length ? Math.round(100 * itemsThisWeek.filter(i => i.checked).length / itemsThisWeek.length) : null;
  return { cookedCount, usedPct, itemCount: itemsThisWeek.length };
}
function recapDismissedForWeek(weekKey) {
  try { return localStorage.getItem('mealplanner_recap_dismissed') === weekKey; } catch { return false; }
}
function dismissRecapForWeek(weekKey) {
  try { localStorage.setItem('mealplanner_recap_dismissed', weekKey); } catch {}
}

// ── Recipe collections ───────────────────────────────────────────────────────
// Custom folders ("Holiday", "Quick weeknight") on top of tags, for browsing
// rather than filtering by attribute.
const getCollections = () => ls.get('mealplanner_collections') || [];
const setCollections = v => ls.set('mealplanner_collections', v);
function createCollection(name) {
  const all = getCollections();
  const col = { id: uuid(), name: name.trim() };
  all.push(col);
  setCollections(all);
  return col;
}
function deleteCollection(id) {
  setCollections(getCollections().filter(c => c.id !== id));
  setRecipes(getRecipes().map(r => r.collectionIds?.includes(id) ? { ...r, collectionIds: r.collectionIds.filter(c => c !== id) } : r));
}
function toggleRecipeInCollection(collectionId, recipeId) {
  const recipe = getRecipe(recipeId);
  if (!recipe) return;
  const ids = new Set(recipe.collectionIds || []);
  ids.has(collectionId) ? ids.delete(collectionId) : ids.add(collectionId);
  saveRecipe({ ...recipe, collectionIds: Array.from(ids) });
}

function uuid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function saveRecipe(recipe) {
  const all = getRecipes();
  const idx = all.findIndex(r => r.id === recipe.id);
  if (idx >= 0) all[idx] = recipe; else all.unshift(recipe);
  setRecipes(all);
}
function deleteRecipe(id) {
  setRecipes(getRecipes().filter(r => r.id !== id));
  setMealPlan(getMealPlan().filter(e => e.recipeId !== id));
}
function getRecipe(id) { return getRecipes().find(r => r.id === id) || null; }

function savePantryItem(item) {
  const all = getPantry();
  const idx = all.findIndex(p => p.ingredientName.toLowerCase() === item.ingredientName.toLowerCase());
  if (idx >= 0) all[idx] = item; else all.push(item);
  setPantry(all);
}
function deletePantryItem(name) { setPantry(getPantry().filter(p => p.ingredientName !== name)); }
function restockAllPantry() { setPantry(getPantry().map(p => ({ ...p, status: 'have', lastUpdated: new Date().toISOString() }))); }
function pantryStatus(name) {
  const item = getPantry().find(p => p.ingredientName.toLowerCase() === name.toLowerCase());
  return item ? item.status : null;
}

// ── Pantry expiration ────────────────────────────────────────────────────────
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date(new Date().toDateString());
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target - today) / 86400000);
}
function expiryInfo(item) {
  if (!item.expiresOn) return { label: '+ Set expiration', cls: 'dim', soon: false };
  const days = daysUntil(item.expiresOn);
  const dateLabel = fmtDateLabel(new Date(item.expiresOn + 'T00:00:00'));
  if (days < 0) return { label: `Expired ${dateLabel}`, cls: 'expired', soon: true };
  if (days === 0) return { label: 'Expires today', cls: 'soon', soon: true };
  if (days <= 3) return { label: `Expires in ${days}d`, cls: 'soon', soon: true };
  return { label: `Expires ${dateLabel}`, cls: '', soon: false };
}

function setMealPlanEntry(date, mealSlot, recipeId) {
  const all = getMealPlan().filter(e => !(e.date === date && e.mealSlot === mealSlot));
  if (recipeId) all.push({ date, mealSlot, recipeId });
  setMealPlan(all);
}

// ── Date helpers ────────────────────────────────────────────────────────────
function pad2(n) { return String(n).padStart(2, '0'); }
function toISODate(d) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function getTodayStr() { return toISODate(new Date()); }
function startOfWeek(date, weekStartsOn = 1) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
function addDays(date, n) { const d = new Date(date); d.setDate(d.getDate() + n); return d; }
function fmtDayLabel(date) { return date.toLocaleDateString(undefined, { weekday: 'short' }); }
function fmtDateLabel(date) { return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }

// ── Ingredient text parsing ─────────────────────────────────────────────────
const UNICODE_FRACTIONS = { '¼': .25, '½': .5, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125, '⅜': .375, '⅝': .625, '⅞': .875 };
const KNOWN_UNITS = [
  'cups', 'cup', 'c', 'tablespoons', 'tablespoon', 'tbsp', 'tbs', 'tb',
  'teaspoons', 'teaspoon', 'tsp', 'ts', 'ounces', 'ounce', 'oz', 'fl oz',
  'pounds', 'pound', 'lbs', 'lb', 'grams', 'gram', 'g', 'kilograms', 'kilogram', 'kg',
  'milliliters', 'milliliter', 'ml', 'liters', 'liter', 'l',
  'cloves', 'clove', 'cans', 'can', 'packages', 'package', 'pkg',
  'pinch', 'pinches', 'dash', 'dashes', 'slices', 'slice', 'sticks', 'stick',
  'bunches', 'bunch', 'heads', 'head', 'large', 'medium', 'small', 'whole',
  'quarts', 'quart', 'qt', 'pints', 'pint', 'pt',
].sort((a, b) => b.length - a.length);
const UNIT_PATTERN = KNOWN_UNITS.join('|');

function parseNumberToken(token) {
  token = token.trim();
  if (!token) return null;
  if (UNICODE_FRACTIONS[token] !== undefined) return UNICODE_FRACTIONS[token];
  const mixed = token.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = token.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const num = Number(token);
  return Number.isFinite(num) ? num : null;
}

function parseIngredientLine(line) {
  let text = String(line || '').trim().replace(/\s+/g, ' ');
  if (!text) return { amount: '', unit: '', name: '' };
  text = text.replace(/(\d)([¼½¾⅓⅔⅛⅜⅝⅞])/, '$1 $2');
  const amountRegex = new RegExp(`^((?:\\d+\\s+\\d+\\/\\d+)|(?:\\d+\\/\\d+)|(?:\\d*\\.\\d+)|(?:\\d+)|[${Object.keys(UNICODE_FRACTIONS).join('')}])\\s*`);
  const amountMatch = text.match(amountRegex);
  let amount = '', rest = text;
  if (amountMatch) {
    const parsed = parseNumberToken(amountMatch[1]);
    if (parsed !== null) { amount = parsed; rest = text.slice(amountMatch[0].length); }
  }
  const unitMatch = rest.match(new RegExp(`^(${UNIT_PATTERN})\\b\\.?\\s*`, 'i'));
  let unit = '';
  if (unitMatch) { unit = unitMatch[1].toLowerCase(); rest = rest.slice(unitMatch[0].length); }
  rest = rest.replace(/^,\s*/, '').replace(/^of\s+/i, '').trim();
  return { amount, unit, name: rest };
}

function normalizeIngredientName(name) {
  return String(name || '').toLowerCase().trim().replace(/^\d+\s*/, '').replace(/[.,]+$/, '').replace(/\s+/g, ' ');
}

// ── Recipe scaling ────────────────────────────────────────────────────────────
// Display-only — never mutates the stored recipe. Handles whole numbers,
// simple fractions ("1/2") and mixed numbers ("1 1/2"); anything else
// (ranges, "a pinch", etc.) is left unscaled since there's no safe number to
// scale it by.
function parseAmountToNumber(str) {
  if (!str) return null;
  const s = String(str).trim();
  const mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = s.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const num = parseFloat(s);
  return Number.isFinite(num) ? num : null;
}
function formatScaledAmount(num) {
  const whole = Math.floor(num);
  const frac = num - whole;
  const NICE_FRACTIONS = [[0.125, '⅛'], [0.25, '¼'], [0.333, '⅓'], [0.5, '½'], [0.667, '⅔'], [0.75, '¾'], [0.875, '⅞']];
  for (const [val, sym] of NICE_FRACTIONS) {
    if (Math.abs(frac - val) < 0.04) return whole > 0 ? `${whole} ${sym}` : sym;
  }
  if (frac < 0.04) return String(whole);
  if (frac > 0.96) return String(whole + 1);
  return String(Math.round(num * 100) / 100);
}
function scaledIngredientLine(ing, factor) {
  const num = parseAmountToNumber(ing.amount);
  const amountDisplay = (num != null && Math.abs(factor - 1) > 0.001) ? formatScaledAmount(num * factor) : (ing.amount || '');
  return [amountDisplay, ing.unit, ing.name].filter(Boolean).join(' ');
}
function parseBaseServings(servings) {
  const match = String(servings || '').match(/\d+(\.\d+)?/);
  return match ? parseFloat(match[0]) : null;
}

// ── Pantry ↔ recipe matching ──────────────────────────────────────────────────
// "have" and "low" both count as "available" for matching purposes — low just
// means running out, not that there's none to cook with. "out" and anything
// never added to the pantry count as missing.
function havePantryNameSet() {
  return new Set(getPantry().filter(p => p.status !== 'out').map(p => normalizeIngredientName(p.ingredientName)));
}
function missingIngredientsForRecipe(recipe, haveSet) {
  return (recipe.ingredients || []).filter(i => i.name && !haveSet.has(normalizeIngredientName(i.name)));
}
// Used by the "use it up" nudge: which saved recipes call for a given pantry
// ingredient, so an about-to-expire item can suggest something to cook.
function recipesUsingIngredient(name) {
  const key = normalizeIngredientName(name);
  if (!key) return [];
  return getRecipes().filter(r => (r.ingredients || []).some(i => normalizeIngredientName(i.name) === key));
}

function formatQuantity(amount, unit) {
  const parts = [];
  if (amount !== '' && amount !== null && amount !== undefined) parts.push(String(Math.round(amount * 100) / 100));
  if (unit) parts.push(unit);
  return parts.join(' ');
}

// Strips prep/descriptor noise ("egg, lightly beaten" -> "egg") before
// hitting Kroger's product search — recipe ingredient text is written for
// humans, not a product catalog search box, and prep words hurt match quality.
const INGREDIENT_SEARCH_STOPWORDS = [
  'lightly beaten', 'well beaten', 'beaten', 'finely chopped', 'coarsely chopped',
  'roughly chopped', 'chopped', 'finely diced', 'diced', 'minced', 'thinly sliced',
  'sliced thin', 'sliced', 'grated', 'shredded', 'melted', 'softened',
  'at room temperature', 'room temperature', 'peeled and deveined', 'peeled',
  'deveined', 'seeded', 'cored', 'crushed', 'drained and rinsed', 'drained',
  'rinsed', 'packed', 'divided', 'to taste', 'for garnish', 'if desired',
  'optional', 'finely', 'coarsely', 'roughly', 'freshly', 'thinly', 'julienned',
  'cubed', 'halved', 'quartered', 'trimmed', 'washed', 'cleaned', 'boneless',
  'skinless', 'unsalted', 'salted',
].sort((a, b) => b.length - a.length);

function cleanIngredientSearchTerm(name) {
  let s = String(name || '').toLowerCase();
  s = s.replace(/\([^)]*\)/g, ' '); // drop parenthetical asides
  s = s.split(',')[0]; // "egg, lightly beaten" -> "egg" — prep notes almost always follow a comma
  INGREDIENT_SEARCH_STOPWORDS.forEach(w => { s = s.replace(new RegExp(`\\b${w}\\b`, 'g'), ' '); });
  s = s.replace(/\s+/g, ' ').trim();
  return s || String(name || '').trim();
}

// ── UI helpers ────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast show ${type}`.trim();
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

function openModal(innerHtml, { onMount } = {}) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `<div class="modal">${innerHtml}</div>`;
  const close = () => overlay.remove();
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.body.appendChild(overlay);
  if (onMount) onMount(overlay.querySelector('.modal'), close);
  return close;
}

function confirmDialog(message) {
  return new Promise(resolve => {
    openModal(`
      <h3>Confirm</h3>
      <p style="color:var(--text2);font-size:13px;margin-bottom:18px">${escapeHtml(message)}</p>
      <div class="btn-row">
        <button class="btn btn-outline flex-1" data-a="cancel">Cancel</button>
        <button class="btn btn-danger flex-1" data-a="ok">Confirm</button>
      </div>
    `, {
      onMount(modal, close) {
        modal.querySelector('[data-a=cancel]').addEventListener('click', () => { close(); resolve(false); });
        modal.querySelector('[data-a=ok]').addEventListener('click', () => { close(); resolve(true); });
      },
    });
  });
}

function promptModal(title, placeholder = '') {
  return new Promise(resolve => {
    openModal(`
      <h3>${escapeHtml(title)}</h3>
      <div class="field"><input type="text" id="prompt-input" placeholder="${escapeHtml(placeholder)}"></div>
      <div class="btn-row">
        <button class="btn btn-outline flex-1" data-a="cancel">Cancel</button>
        <button class="btn btn-primary flex-1" data-a="ok">OK</button>
      </div>
    `, {
      onMount(modal, close) {
        const input = modal.querySelector('#prompt-input');
        input.focus();
        const submit = val => { close(); resolve(val); };
        modal.querySelector('[data-a=cancel]').addEventListener('click', () => submit(null));
        modal.querySelector('[data-a=ok]').addEventListener('click', () => submit(input.value.trim() || null));
        input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(input.value.trim() || null); });
      },
    });
  });
}

// ── Tabs ────────────────────────────────────────────────────────────────────
let activeTab = 'plan';
function showTab(id) {
  if (activeTab === 'tv' && id !== 'tv') stopTvDashboard();
  activeTab = id;
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + id)?.classList.add('active');
  document.querySelectorAll('#sidebar .nav-item[data-tab], #bottom-nav .nav-item[data-tab]').forEach(n =>
    n.classList.toggle('active', n.dataset.tab === id));
  document.getElementById('menu-overlay')?.classList.remove('open');
  if (id === 'plan')     renderPlanTab();
  if (id === 'recipes')  renderRecipesTab();
  if (id === 'pantry')   renderPantryTab();
  if (id === 'shopping') renderShoppingTab();
  if (id === 'settings') renderSettingsTab();
  if (id === 'tv')       renderTvTab();
}
function refreshCurrentTab() { showTab(activeTab); }
function openMenu() { document.getElementById('menu-overlay').classList.add('open'); }

// ── RECIPES ───────────────────────────────────────────────────────────────────
let recipeView = { mode: 'list', id: null, draft: null };

function renderRecipesTab() {
  const tab = document.getElementById('tab-recipes');
  if (recipeView.mode === 'detail')      return renderRecipeDetail(tab, recipeView.id);
  if (recipeView.mode === 'form')        return renderRecipeForm(tab, recipeView.id, recipeView.draft);
  if (recipeView.mode === 'import')      return renderRecipeImport(tab);
  renderRecipeList(tab);
}

function goToRecipeList()               { recipeView = { mode: 'list', id: null, draft: null }; renderRecipesTab(); }
function goToRecipeDetail(id)           { recipeView = { mode: 'detail', id, draft: null }; renderRecipesTab(); }
function goToRecipeForm(id, draft)      { recipeView = { mode: 'form', id: id || null, draft: draft || null }; renderRecipesTab(); }
function goToRecipeImport()             { recipeView = { mode: 'import', id: null, draft: null }; renderRecipesTab(); }

function renderRecipeList(tab) {
  const recipes = getRecipes();
  const tags = Array.from(new Set(recipes.flatMap(r => r.tags || []))).sort();
  let query = '', activeTag = '', activeCollection = '', showMakeable = false;

  function collectionsRowHtml() {
    const collections = getCollections();
    return `<div class="btn-row" style="margin-bottom:12px">
      ${collections.map(c => `<button class="btn btn-ghost btn-sm col-filter" data-col="${c.id}">📁 ${escapeHtml(c.name)}</button>`).join('')}
      <button class="btn btn-ghost btn-sm" id="new-collection-chip">+ Collection</button>
    </div>`;
  }

  tab.innerHTML = `
    <div class="top-bar">
      <h1 style="margin:0">Recipes</h1>
      <button class="btn btn-primary btn-sm" id="add-recipe-btn">+ Add</button>
    </div>
    <div class="search-bar"><input type="search" id="recipe-search" placeholder="Search recipes or ingredients..."></div>
    <div class="btn-row" style="margin-bottom:12px">
      <button class="btn btn-outline btn-sm" id="makeable-toggle">🍳 What can I make?</button>
    </div>
    ${tags.length ? `<div class="btn-row" style="margin-bottom:12px">${tags.map(t => `<button class="btn btn-ghost btn-sm tag-filter" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}</div>` : ''}
    <div id="collections-row">${collectionsRowHtml()}</div>
    <div id="recipe-results"></div>
  `;

  const resultsEl = tab.querySelector('#recipe-results');
  function wireCollectionChips() {
    tab.querySelectorAll('.col-filter').forEach(btn => btn.addEventListener('click', () => {
      activeCollection = activeCollection === btn.dataset.col ? '' : btn.dataset.col;
      tab.querySelectorAll('.col-filter').forEach(b => b.classList.toggle('btn-primary', b.dataset.col === activeCollection));
      draw();
    }));
    tab.querySelector('#new-collection-chip').addEventListener('click', async () => {
      const name = await promptModal('New Collection', 'e.g. Holiday');
      if (!name) return;
      createCollection(name);
      tab.querySelector('#collections-row').innerHTML = collectionsRowHtml();
      wireCollectionChips();
    });
  }

  function draw() {
    const haveSet = showMakeable ? havePantryNameSet() : null;
    let filtered = recipes.filter(r => {
      if (activeTag && !(r.tags || []).includes(activeTag)) return false;
      if (activeCollection && !(r.collectionIds || []).includes(activeCollection)) return false;
      if (!query) return true;
      const hay = [r.title, ...(r.tags || []), ...(r.ingredients || []).map(i => i.name)].join(' ').toLowerCase();
      return hay.includes(query.toLowerCase());
    });
    let missingByRecipe = null;
    if (showMakeable) {
      missingByRecipe = new Map();
      filtered = filtered.filter(r => {
        const missing = missingIngredientsForRecipe(r, haveSet);
        if (missing.length > 2) return false;
        missingByRecipe.set(r.id, missing);
        return true;
      }).sort((a, b) => missingByRecipe.get(a.id).length - missingByRecipe.get(b.id).length);
    }
    if (!filtered.length) {
      resultsEl.innerHTML = showMakeable
        ? `<div class="empty-state"><div class="big">🍳</div>Nothing makeable with what's on hand right now.<br>Try restocking, or turn this filter off to browse everything.</div>`
        : `<div class="empty-state"><div class="big">🍳</div>No recipes yet.<br>Add one to get started.</div>`;
      return;
    }
    resultsEl.innerHTML = filtered.map(r => {
      const missing = missingByRecipe?.get(r.id);
      const count = cookCount(r.id);
      const metaParts = [r.servings ? `${escapeHtml(String(r.servings))} servings` : 'Recipe'];
      if ((r.tags || []).length) metaParts.push(escapeHtml(r.tags.slice(0, 2).join(', ')));
      if (count) metaParts.push(`Cooked ${count}x`);
      return `
      <div class="recipe-card" data-id="${r.id}">
        ${r.photoUrl ? `<img class="recipe-thumb" src="${escapeHtml(r.photoUrl)}" alt="" onerror="this.outerHTML='<div class=&quot;recipe-thumb&quot;>🍽️</div>'">` : `<div class="recipe-thumb">🍽️</div>`}
        <div class="recipe-card-body">
          <div class="title">${r.favorite ? '⭐ ' : ''}${escapeHtml(r.title)}</div>
          <div class="meta">${metaParts.join(' · ')}</div>
          ${missing ? `<div class="text-dim text-small mt-8">${missing.length ? `Missing: ${missing.map(i => escapeHtml(i.name)).join(', ')}` : 'You have everything! 🎉'}</div>` : ''}
        </div>
        <div class="recipe-card-stat">
          <div class="num">${(r.ingredients || []).length}</div>
          <div class="label">Ingr.</div>
        </div>
      </div>
    `;
    }).join('');
    resultsEl.querySelectorAll('.recipe-card').forEach(card => card.addEventListener('click', () => goToRecipeDetail(card.dataset.id)));
  }

  tab.querySelector('#recipe-search').addEventListener('input', e => { query = e.target.value; draw(); });
  tab.querySelectorAll('.tag-filter').forEach(btn => btn.addEventListener('click', () => {
    activeTag = activeTag === btn.dataset.tag ? '' : btn.dataset.tag;
    tab.querySelectorAll('.tag-filter').forEach(b => b.classList.toggle('btn-primary', b.dataset.tag === activeTag));
    draw();
  }));
  tab.querySelector('#makeable-toggle').addEventListener('click', () => {
    showMakeable = !showMakeable;
    tab.querySelector('#makeable-toggle').classList.toggle('btn-primary', showMakeable);
    draw();
  });
  wireCollectionChips();
  tab.querySelector('#add-recipe-btn').addEventListener('click', showAddRecipeChoice);
  draw();
}

function showAddRecipeChoice() {
  openModal(`
    <h3>Add Recipe</h3>
    <div class="btn-row" style="flex-direction:column">
      <button class="btn btn-primary btn-block" data-a="url">Import from URL</button>
      <button class="btn btn-outline btn-block" data-a="manual">Add Manually</button>
    </div>
  `, {
    onMount(modal, close) {
      modal.querySelector('[data-a=url]').addEventListener('click', () => { close(); goToRecipeImport(); });
      modal.querySelector('[data-a=manual]').addEventListener('click', () => { close(); goToRecipeForm(); });
    },
  });
}

// ── Duplicate-recipe detection ──────────────────────────────────────────────
// Flags an import that looks like a recipe already in the library — either
// the exact same title, or a large ingredient overlap (different site,
// same dish) — so re-importing the same recipe doesn't silently fork it.
function normalizeTitleForMatch(title) {
  return (title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
function findSimilarRecipe(newRecipe) {
  const newTitle = normalizeTitleForMatch(newRecipe.title);
  const newIngSet = new Set((newRecipe.ingredients || []).map(i => normalizeIngredientName(i.name)).filter(Boolean));
  let best = null, bestScore = 0;
  for (const r of getRecipes()) {
    const titleMatch = newTitle && normalizeTitleForMatch(r.title) === newTitle;
    const rIngSet = new Set((r.ingredients || []).map(i => normalizeIngredientName(i.name)).filter(Boolean));
    const union = new Set([...newIngSet, ...rIngSet]);
    const overlap = [...newIngSet].filter(x => rIngSet.has(x)).length;
    const ingScore = union.size ? overlap / union.size : 0;
    const score = titleMatch ? 1 : ingScore;
    if ((titleMatch || ingScore >= 0.6) && score > bestScore) { bestScore = score; best = r; }
  }
  return best;
}
// Resolves to { action: 'import' | 'view' | 'cancel', match? }.
function warnIfDuplicateRecipe(newRecipe) {
  return new Promise(resolve => {
    const match = findSimilarRecipe(newRecipe);
    if (!match) { resolve({ action: 'import' }); return; }
    openModal(`
      <h3>Possible Duplicate</h3>
      <p class="text-dim text-small" style="margin-bottom:14px">This looks similar to "<strong>${escapeHtml(match.title)}</strong>", already in your recipes.</p>
      <div class="btn-row" style="flex-direction:column">
        <button class="btn btn-outline btn-block" data-a="view">View Existing Recipe</button>
        <button class="btn btn-primary btn-block" data-a="import">Import Anyway</button>
        <button class="btn btn-ghost btn-block" data-a="cancel">Cancel</button>
      </div>
    `, {
      onMount(modal, close) {
        modal.querySelector('[data-a=view]').addEventListener('click', () => { close(); resolve({ action: 'view', match }); });
        modal.querySelector('[data-a=import]').addEventListener('click', () => { close(); resolve({ action: 'import' }); });
        modal.querySelector('[data-a=cancel]').addEventListener('click', () => { close(); resolve({ action: 'cancel' }); });
      },
    });
  });
}

function renderRecipeImport(tab) {
  tab.innerHTML = `
    <div class="top-bar"><h1 style="margin:0">Import Recipe</h1></div>
    <div class="card">
      <div class="field"><label>Recipe URL</label><input type="url" id="import-url" placeholder="https://example.com/recipe"></div>
      <div class="btn-row">
        <button class="btn btn-ghost" id="cancel-import-btn">Cancel</button>
        <button class="btn btn-primary flex-1" id="import-btn">Fetch &amp; Import</button>
      </div>
      <div id="import-status" class="text-dim text-small mt-8"></div>
    </div>
    <div class="card">
      <h2>Site blocking the fetch?</h2>
      <p class="text-dim text-small">Some sites (AllRecipes and other big publishers) run bot-detection that blocks automated fetches entirely — no way around that from a server. Workaround: open the recipe in your own browser (it'll load fine there), copy the page's HTML source, and paste it below — same parser, just skips the blocked fetch.</p>
      <p class="text-dim text-small"><strong>Desktop:</strong> right-click the page → View Page Source (or Ctrl/Cmd+U) → Ctrl/Cmd+A → Ctrl/Cmd+C.</p>
      <div class="field mt-8"><textarea id="import-html" rows="6" placeholder="Paste page HTML here..."></textarea></div>
      <button class="btn btn-outline btn-block" id="parse-html-btn">Parse Pasted HTML</button>
    </div>
    <p class="text-dim text-small">Either path only works on sites that publish embedded recipe data (JSON-LD) — most major recipe sites do. If neither works, add the recipe manually instead.</p>
  `;
  tab.querySelector('#cancel-import-btn').addEventListener('click', goToRecipeList);
  tab.querySelector('#import-btn').addEventListener('click', async () => {
    const url = tab.querySelector('#import-url').value.trim();
    if (!url) { toast('Enter a URL first.', 'error'); return; }
    const statusEl = tab.querySelector('#import-status');
    const btn = tab.querySelector('#import-btn');
    btn.disabled = true;
    statusEl.innerHTML = `<span class="spinner"></span> Fetching page...`;
    try {
      const { recipe, viaWayback } = await importRecipeFromUrl(url);
      const dup = await warnIfDuplicateRecipe(recipe);
      if (dup.action === 'cancel') { statusEl.textContent = ''; btn.disabled = false; return; }
      if (dup.action === 'view') { goToRecipeDetail(dup.match.id); return; }
      toast(viaWayback ? 'Site blocked a live fetch — parsed from an archived copy instead.' : 'Parsed structured recipe data.', 'success');
      goToRecipeForm(null, recipe);
    } catch (err) {
      console.error(err);
      statusEl.textContent = '';
      toast(err.message || 'Import failed. Try the paste-HTML option below.', 'error');
      btn.disabled = false;
    }
  });
  tab.querySelector('#parse-html-btn').addEventListener('click', async () => {
    const html = tab.querySelector('#import-html').value;
    const url = tab.querySelector('#import-url').value.trim();
    if (!html.trim()) { toast('Paste some HTML first.', 'error'); return; }
    const recipe = extractJsonLdRecipe(html, url);
    if (!recipe || !recipe.ingredients.length) { toast('No structured recipe data found in that HTML.', 'error'); return; }
    const dup = await warnIfDuplicateRecipe(recipe);
    if (dup.action === 'cancel') return;
    if (dup.action === 'view') { goToRecipeDetail(dup.match.id); return; }
    toast('Parsed structured recipe data.', 'success');
    goToRecipeForm(null, recipe);
  });
}

function ingredientRowHtml(ing = { amount: '', unit: '', name: '' }) {
  return `
    <div class="ingredient-row">
      <input type="text" class="ing-amount" placeholder="Amt" value="${escapeHtml(ing.amount ?? '')}">
      <input type="text" class="ing-unit" placeholder="Unit" value="${escapeHtml(ing.unit ?? '')}">
      <input type="text" class="ing-name" placeholder="Ingredient" value="${escapeHtml(ing.name ?? '')}">
      <button type="button" class="remove-row-btn" data-remove-ing>&times;</button>
    </div>`;
}
function instructionRowHtml(step = '', idx = 0) {
  return `
    <div class="instruction-row">
      <div class="step-num">${idx + 1}.</div>
      <textarea class="instruction-text" placeholder="Step ${idx + 1}...">${escapeHtml(step)}</textarea>
      <button type="button" class="remove-row-btn" data-remove-step>&times;</button>
    </div>`;
}

// Downscales/compresses an uploaded photo client-side before storing it as a
// base64 data URI — localStorage has a few MB of headroom total, so a handful
// of unresized phone photos would eat through that fast.
function resizeImageFile(file, maxDim = 640, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) { height = Math.round(height * maxDim / width); width = maxDim; }
        else if (height >= width && height > maxDim) { width = Math.round(width * maxDim / height); height = maxDim; }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not load image.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function renderRecipeForm(tab, id, draft) {
  const editing = !!id;
  let recipe = editing ? getRecipe(id) : draft;
  if (editing && !recipe) { tab.innerHTML = `<div class="empty-state">Recipe not found.</div>`; return; }
  recipe = recipe || { title: '', sourceUrl: '', servings: '', ingredients: [{}], instructions: [''], tags: [], photoUrl: '' };
  if (!recipe.ingredients?.length) recipe.ingredients = [{ amount: '', unit: '', name: '' }];
  if (!recipe.instructions?.length) recipe.instructions = [''];
  let formPhotoUrl = recipe.photoUrl || '';

  function photoPreviewHtml() {
    return formPhotoUrl
      ? `<img src="${escapeHtml(formPhotoUrl)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'⚠️'}))">`
      : '🍽️';
  }

  tab.innerHTML = `
    <div class="top-bar"><h1 style="margin:0">${editing ? 'Edit' : 'New'} Recipe</h1></div>
    <div class="card">
      <h2>Photo</h2>
      <div class="photo-upload-row">
        <div class="photo-upload-preview" id="photo-preview">${photoPreviewHtml()}</div>
        <div class="btn-row" style="flex:1">
          <label class="btn btn-outline btn-sm" style="cursor:pointer">Upload<input type="file" accept="image/*" id="photo-file-input" style="display:none"></label>
          <button type="button" class="btn btn-ghost btn-sm" id="remove-photo-btn" ${formPhotoUrl ? '' : 'style="display:none"'}>Remove</button>
        </div>
      </div>
      <div class="field"><label>Or paste an image URL</label><input type="url" id="f-photo-url" value="${formPhotoUrl.startsWith('http') ? escapeHtml(formPhotoUrl) : ''}" placeholder="https://..."></div>
    </div>
    <div class="card">
      <div class="field"><label>Title</label><input type="text" id="f-title" value="${escapeHtml(recipe.title)}" placeholder="Recipe name"></div>
      <div class="field-row">
        <div class="field"><label>Servings</label><input type="text" id="f-servings" value="${escapeHtml(recipe.servings ?? '')}" placeholder="4"></div>
        <div class="field"><label>Source URL</label><input type="url" id="f-source" value="${escapeHtml(recipe.sourceUrl ?? '')}" placeholder="optional"></div>
      </div>
      <div class="field"><label>Video URL (YouTube, etc.)</label><input type="url" id="f-video" value="${escapeHtml(recipe.videoUrl ?? '')}" placeholder="optional — tapping the photo opens this"></div>
      <div class="field"><label>Tags (comma separated)</label><input type="text" id="f-tags" value="${escapeHtml((recipe.tags || []).join(', '))}" placeholder="weeknight, pasta"></div>
    </div>
    <div class="card">
      <h2>Nutrition <span class="text-dim text-small" style="font-weight:400;text-transform:none;letter-spacing:0">(optional, per serving)</span></h2>
      <div class="field-row">
        <div class="field"><label>Calories</label><input type="text" id="f-nutrition-calories" value="${escapeHtml(recipe.nutrition?.calories ?? '')}" placeholder="e.g. 240 kcal"></div>
        <div class="field"><label>Protein</label><input type="text" id="f-nutrition-protein" value="${escapeHtml(recipe.nutrition?.protein ?? '')}" placeholder="e.g. 25 g"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Carbs</label><input type="text" id="f-nutrition-carbs" value="${escapeHtml(recipe.nutrition?.carbs ?? '')}" placeholder="e.g. 10 g"></div>
        <div class="field"><label>Fat</label><input type="text" id="f-nutrition-fat" value="${escapeHtml(recipe.nutrition?.fat ?? '')}" placeholder="e.g. 8 g"></div>
      </div>
    </div>
    <div class="card">
      <div class="section-header"><h2 class="mb-0">Ingredients</h2><button type="button" class="btn btn-outline btn-sm" id="add-ing">+ Add</button></div>
      <div id="ingredient-rows">${recipe.ingredients.map(ingredientRowHtml).join('')}</div>
    </div>
    <div class="card">
      <div class="section-header"><h2 class="mb-0">Instructions</h2><button type="button" class="btn btn-outline btn-sm" id="add-step">+ Add</button></div>
      <div id="instruction-rows">${recipe.instructions.map(instructionRowHtml).join('')}</div>
    </div>
    <div class="btn-row">
      <button class="btn btn-ghost" id="cancel-form-btn">Cancel</button>
      <button class="btn btn-primary flex-1" id="save-recipe-btn">Save Recipe</button>
      ${editing ? '<button class="btn btn-danger" id="delete-recipe-btn">Delete</button>' : ''}
    </div>
  `;

  const photoPreview = tab.querySelector('#photo-preview');
  const removePhotoBtn = tab.querySelector('#remove-photo-btn');
  function updatePhotoPreview() {
    photoPreview.innerHTML = photoPreviewHtml();
    removePhotoBtn.style.display = formPhotoUrl ? '' : 'none';
  }
  tab.querySelector('#f-photo-url').addEventListener('input', e => { formPhotoUrl = e.target.value.trim(); updatePhotoPreview(); });
  tab.querySelector('#photo-file-input').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      formPhotoUrl = await resizeImageFile(file);
      tab.querySelector('#f-photo-url').value = '';
      updatePhotoPreview();
    } catch (err) {
      toast('Could not read that image.', 'error');
    }
  });
  removePhotoBtn.addEventListener('click', () => {
    formPhotoUrl = '';
    tab.querySelector('#f-photo-url').value = '';
    tab.querySelector('#photo-file-input').value = '';
    updatePhotoPreview();
  });

  const ingRows = tab.querySelector('#ingredient-rows');
  const stepRows = tab.querySelector('#instruction-rows');
  function reindexSteps() {
    stepRows.querySelectorAll('.instruction-row').forEach((row, i) => {
      row.querySelector('.step-num').textContent = `${i + 1}.`;
      row.querySelector('textarea').placeholder = `Step ${i + 1}...`;
    });
  }
  tab.querySelector('#add-ing').addEventListener('click', () => ingRows.insertAdjacentHTML('beforeend', ingredientRowHtml()));
  tab.querySelector('#add-step').addEventListener('click', () => { stepRows.insertAdjacentHTML('beforeend', instructionRowHtml('', stepRows.children.length)); });
  ingRows.addEventListener('click', e => { if (e.target.matches('[data-remove-ing]')) e.target.closest('.ingredient-row').remove(); });
  stepRows.addEventListener('click', e => { if (e.target.matches('[data-remove-step]')) { e.target.closest('.instruction-row').remove(); reindexSteps(); } });
  tab.querySelector('#cancel-form-btn').addEventListener('click', () => editing ? goToRecipeDetail(id) : goToRecipeList());

  if (editing) {
    tab.querySelector('#delete-recipe-btn').addEventListener('click', async () => {
      if (await confirmDialog(`Delete "${recipe.title}"? This also removes it from any planned meals.`)) {
        deleteRecipe(id);
        toast('Recipe deleted.');
        goToRecipeList();
      }
    });
  }

  tab.querySelector('#save-recipe-btn').addEventListener('click', () => {
    const title = tab.querySelector('#f-title').value.trim();
    if (!title) { toast('Title is required.', 'error'); return; }
    const ingredients = Array.from(ingRows.querySelectorAll('.ingredient-row')).map(row => ({
      amount: row.querySelector('.ing-amount').value.trim(),
      unit: row.querySelector('.ing-unit').value.trim(),
      name: row.querySelector('.ing-name').value.trim(),
    })).filter(i => i.name);
    const instructions = Array.from(stepRows.querySelectorAll('.instruction-text')).map(ta => ta.value.trim()).filter(Boolean);
    const tags = tab.querySelector('#f-tags').value.split(',').map(t => t.trim()).filter(Boolean);
    const nutrition = {
      calories: tab.querySelector('#f-nutrition-calories').value.trim(),
      protein: tab.querySelector('#f-nutrition-protein').value.trim(),
      carbs: tab.querySelector('#f-nutrition-carbs').value.trim(),
      fat: tab.querySelector('#f-nutrition-fat').value.trim(),
    };
    const saved = {
      id: id || uuid(), title,
      sourceUrl: tab.querySelector('#f-source').value.trim(),
      videoUrl: tab.querySelector('#f-video').value.trim(),
      servings: tab.querySelector('#f-servings').value.trim(),
      photoUrl: formPhotoUrl,
      nutrition: Object.values(nutrition).some(Boolean) ? nutrition : null,
      ingredients, instructions, tags,
    };
    saveRecipe(saved);
    toast('Recipe saved.', 'success');
    goToRecipeDetail(saved.id);
  });
}

function renderRecipeDetail(tab, id) {
  const recipe = getRecipe(id);
  if (!recipe) { tab.innerHTML = `<div class="empty-state">Recipe not found.</div>`; return; }
  const baseServings = parseBaseServings(recipe.servings);
  let displayServings = baseServings;
  const count = cookCount(id);

  tab.innerHTML = `
    ${recipe.photoUrl ? (
      recipe.videoUrl
        ? `<a href="${escapeHtml(recipe.videoUrl)}" target="_blank" rel="noopener" title="Watch video"><img class="recipe-hero" src="${escapeHtml(recipe.photoUrl)}" alt="" onerror="this.closest('a').remove()"></a>`
        : `<img class="recipe-hero" src="${escapeHtml(recipe.photoUrl)}" alt="" onerror="this.remove()">`
    ) : ''}
    <div class="top-bar">
      <h1 style="margin:0">${recipe.favorite ? '⭐ ' : ''}${escapeHtml(recipe.title)}</h1>
      <div class="btn-row">
        <button class="btn btn-ghost btn-sm" id="back-btn">← Back</button>
        <button class="btn btn-outline btn-sm" id="edit-recipe-btn">Edit</button>
      </div>
    </div>
    <div class="text-dim text-small" style="margin-bottom:14px">
      ${recipe.servings ? `${escapeHtml(String(recipe.servings))} servings` : ''}
      ${recipe.sourceUrl ? ` · <a href="${escapeHtml(recipe.sourceUrl)}" target="_blank" rel="noopener">source</a>` : ''}
      ${recipe.videoUrl ? ` · <a href="${escapeHtml(recipe.videoUrl)}" target="_blank" rel="noopener">video</a>` : ''}
      ${count ? ` · Cooked ${count}x` : ''}
    </div>
    ${(recipe.tags || []).length ? `<div class="tags" style="margin-bottom:14px">${recipe.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
    <div class="btn-row" style="margin-bottom:14px">
      <button class="btn btn-primary btn-sm" id="cookmode-btn">👨‍🍳 Cook Mode</button>
      <button class="btn btn-outline btn-sm" id="mark-cooked-btn">✓ Mark as Cooked</button>
      <button class="btn btn-outline btn-sm" id="fav-btn">${recipe.favorite ? '★ Favorited' : '☆ Favorite'}</button>
      <button class="btn btn-outline btn-sm" id="collections-btn">📁 Collections</button>
    </div>
    <div class="card">
      <div class="section-header">
        <h2 class="mb-0">Ingredients</h2>
        ${baseServings ? `
          <div class="servings-stepper">
            <button class="btn btn-ghost btn-sm btn-icon" id="servings-minus">&minus;</button>
            <span id="servings-count">${displayServings}</span> servings
            <button class="btn btn-ghost btn-sm btn-icon" id="servings-plus">+</button>
          </div>` : ''}
      </div>
      <ul id="ingredients-list" style="margin:0;padding-left:18px"></ul>
    </div>
    <div class="card">
      <h2>Instructions</h2>
      <ol style="margin:0;padding-left:18px">${(recipe.instructions || []).map(s => `<li style="margin-bottom:8px">${escapeHtml(s)}</li>`).join('') || '<li class="text-dim">None listed</li>'}</ol>
    </div>
    ${recipe.nutrition ? `
    <div class="card">
      <h2>Nutrition <span class="text-dim text-small" style="font-weight:400;text-transform:none;letter-spacing:0">per serving</span></h2>
      <div class="tags">
        ${recipe.nutrition.calories ? `<span class="tag nutrition-pill">🔥 Calories: ${escapeHtml(recipe.nutrition.calories)}</span>` : ''}
        ${recipe.nutrition.protein ? `<span class="tag nutrition-pill">🥩 Protein: ${escapeHtml(recipe.nutrition.protein)}</span>` : ''}
        ${recipe.nutrition.carbs ? `<span class="tag nutrition-pill">🌾 Carbs: ${escapeHtml(recipe.nutrition.carbs)}</span>` : ''}
        ${recipe.nutrition.fat ? `<span class="tag nutrition-pill">🧈 Fat: ${escapeHtml(recipe.nutrition.fat)}</span>` : ''}
      </div>
    </div>` : ''}
  `;

  function renderIngredients() {
    const factor = baseServings ? displayServings / baseServings : 1;
    tab.querySelector('#ingredients-list').innerHTML = (recipe.ingredients || []).map(i => `<li>${escapeHtml(scaledIngredientLine(i, factor))}</li>`).join('') || '<li class="text-dim">None listed</li>';
  }
  renderIngredients();

  tab.querySelector('#back-btn').addEventListener('click', goToRecipeList);
  tab.querySelector('#edit-recipe-btn').addEventListener('click', () => goToRecipeForm(id));
  tab.querySelector('#cookmode-btn').addEventListener('click', () => openCookMode(recipe, () => renderRecipeDetail(tab, id)));
  tab.querySelector('#mark-cooked-btn').addEventListener('click', async () => {
    await markRecipeCooked(recipe);
    renderRecipeDetail(tab, id);
  });
  tab.querySelector('#fav-btn').addEventListener('click', () => {
    saveRecipe({ ...recipe, favorite: !recipe.favorite });
    renderRecipeDetail(tab, id);
  });
  tab.querySelector('#collections-btn').addEventListener('click', () => openCollectionsPicker(id));
  if (baseServings) {
    tab.querySelector('#servings-minus').addEventListener('click', () => {
      displayServings = Math.max(1, displayServings - 1);
      tab.querySelector('#servings-count').textContent = displayServings;
      renderIngredients();
    });
    tab.querySelector('#servings-plus').addEventListener('click', () => {
      displayServings = displayServings + 1;
      tab.querySelector('#servings-count').textContent = displayServings;
      renderIngredients();
    });
  }
}

function openCollectionsPicker(recipeId) {
  openModal(`
    <h3>Collections</h3>
    <div id="collections-picker-list"></div>
    <button class="btn btn-outline btn-block mt-8" id="new-collection-btn">+ New Collection</button>
  `, {
    onMount(modal, close) {
      const listEl = modal.querySelector('#collections-picker-list');
      function draw() {
        const cols = getCollections();
        const recipe = getRecipe(recipeId);
        const memberIds = new Set(recipe?.collectionIds || []);
        listEl.innerHTML = cols.length ? cols.map(c => `
          <div class="pantry-row" data-id="${c.id}" style="cursor:pointer">
            <div class="name-col"><div class="name">${escapeHtml(c.name)}</div></div>
            <div class="checkbox ${memberIds.has(c.id) ? 'checked' : ''}" data-toggle>${memberIds.has(c.id) ? svgI('check', 13, '#0f1117') : ''}</div>
            <button class="remove-row-btn" data-delete>&times;</button>
          </div>`).join('') : '<p class="text-dim text-small">No collections yet.</p>';
        listEl.querySelectorAll('[data-id]').forEach(row => {
          row.querySelector('[data-toggle]').addEventListener('click', e => {
            e.stopPropagation();
            toggleRecipeInCollection(row.dataset.id, recipeId);
            draw();
          });
          row.querySelector('[data-delete]').addEventListener('click', async e => {
            e.stopPropagation();
            const col = cols.find(c => c.id === row.dataset.id);
            if (await confirmDialog(`Delete the "${col.name}" collection? Recipes in it aren't deleted, just un-filed.`)) { deleteCollection(col.id); draw(); }
          });
        });
      }
      draw();
      modal.querySelector('#new-collection-btn').addEventListener('click', async () => {
        const name = await promptModal('New Collection', 'e.g. Holiday');
        if (!name) return;
        const col = createCollection(name);
        toggleRecipeInCollection(col.id, recipeId);
        draw();
      });
    },
  });
}

// Shared by the recipe detail page's quick button and Cook Mode's "Finish"
// step — logs the cook event (powers cook-count/favorites bias and the
// weekly recap) and offers to stash the leftovers in the pantry with a
// short expiry so they don't get forgotten.
async function markRecipeCooked(recipe) {
  logRecipeCooked(recipe.id);
  toast(`Logged "${recipe.title}" as cooked (${cookCount(recipe.id)}x total).`, 'success');
  if (await confirmDialog('Add leftovers to your pantry? (expires in 3 days)')) {
    savePantryItem({
      ingredientName: `${recipe.title} (leftovers)`,
      status: 'have',
      lastUpdated: new Date().toISOString(),
      expiresOn: toISODate(addDays(new Date(), 3)),
    });
    toast('Leftovers added to pantry.', 'success');
  }
}

// ── Cook Mode ─────────────────────────────────────────────────────────────────
// Fullscreen, one-step-at-a-time view for actually cooking: big text, a
// screen wake lock so the phone doesn't sleep mid-recipe, and a tap-to-check
// ingredient list so you can tell at a glance what's left to add.
function openCookMode(recipe, onFinish) {
  const overlay = document.createElement('div');
  overlay.className = 'cookmode-overlay';
  document.body.appendChild(overlay);

  const steps = (recipe.instructions || []).filter(Boolean);
  const hasSteps = steps.length > 0;
  const displaySteps = hasSteps ? steps : ['No instructions listed for this recipe.'];
  let stepIdx = 0;
  const checkedIngredients = new Set();
  let wakeLock = null;
  let done = false;

  async function requestWakeLock() {
    try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch {}
  }
  function releaseWakeLock() { try { wakeLock?.release(); } catch {} wakeLock = null; }
  async function onVisibilityChange() { if (document.visibilityState === 'visible' && !wakeLock) await requestWakeLock(); }

  function close() {
    if (done) return;
    done = true;
    releaseWakeLock();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    overlay.remove();
  }

  function render() {
    const total = displaySteps.length;
    overlay.innerHTML = `
      <div class="cookmode-header">
        <button class="btn btn-ghost btn-sm" id="cm-close">✕ Exit</button>
        <div class="cookmode-title">${escapeHtml(recipe.title)}</div>
        <div style="width:70px"></div>
      </div>
      <div class="cookmode-progress">${displaySteps.map((_, i) => `<span class="cookmode-dot ${i === stepIdx ? 'active' : ''} ${i < stepIdx ? 'done' : ''}"></span>`).join('')}</div>
      ${(recipe.ingredients || []).length ? `
        <div class="cookmode-ingredients">
          <div class="cookmode-ingredients-title">Ingredients — tap to check off</div>
          <div class="cookmode-ing-list">
            ${recipe.ingredients.map((ing, i) => `
              <div class="cookmode-ing ${checkedIngredients.has(i) ? 'checked' : ''}" data-ing="${i}">
                <span class="cookmode-ing-check">${checkedIngredients.has(i) ? '✓' : ''}</span>
                <span>${escapeHtml([ing.amount, ing.unit, ing.name].filter(Boolean).join(' '))}</span>
              </div>`).join('')}
          </div>
        </div>` : ''}
      <div class="cookmode-step">
        <div class="cookmode-step-num">Step ${stepIdx + 1} of ${total}</div>
        <div class="cookmode-step-text">${escapeHtml(displaySteps[stepIdx])}</div>
      </div>
      <div class="cookmode-nav">
        <button class="btn btn-outline" id="cm-prev" ${stepIdx === 0 ? 'disabled' : ''}>&larr; Back</button>
        ${stepIdx < total - 1
          ? `<button class="btn btn-primary" id="cm-next">Next &rarr;</button>`
          : `<button class="btn btn-primary" id="cm-finish">✓ Finish Cooking</button>`}
      </div>
    `;
    overlay.querySelector('#cm-close').addEventListener('click', close);
    overlay.querySelector('#cm-prev').addEventListener('click', () => { stepIdx = Math.max(0, stepIdx - 1); render(); });
    overlay.querySelector('#cm-next')?.addEventListener('click', () => { stepIdx = Math.min(total - 1, stepIdx + 1); render(); });
    overlay.querySelector('#cm-finish')?.addEventListener('click', async () => {
      close();
      await markRecipeCooked(recipe);
      onFinish?.();
    });
    overlay.querySelectorAll('[data-ing]').forEach(el => el.addEventListener('click', () => {
      const i = Number(el.dataset.ing);
      checkedIngredients.has(i) ? checkedIngredients.delete(i) : checkedIngredients.add(i);
      render();
    }));
  }

  requestWakeLock();
  document.addEventListener('visibilitychange', onVisibilityChange);
  render();
}

// ── Recipe import pipeline (JSON-LD structured data only, for now) ─────────
async function fetchPageHtml(url) {
  const res = await fetch('/api/fetch-page', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
  if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.error || `Failed to fetch page (${res.status})`); }
  return res.json(); // { html, viaWayback }
}

function collectJsonLdNodes(doc) {
  const nodes = [];
  doc.querySelectorAll('script[type="application/ld+json"]').forEach(script => {
    try {
      const parsed = JSON.parse(script.textContent);
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      arr.forEach(item => item['@graph'] ? nodes.push(...item['@graph']) : nodes.push(item));
    } catch {}
  });
  return nodes;
}
function isRecipeNode(node) {
  const type = node['@type'];
  if (!type) return false;
  return (Array.isArray(type) ? type : [type]).some(t => String(t).toLowerCase() === 'recipe');
}
function textOf(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value.name) return value.name;
  return String(value);
}
function parseInstructions(raw) {
  if (!raw) return [];
  if (typeof raw === 'string') return raw.split(/\n+/).map(s => s.trim()).filter(Boolean);
  if (Array.isArray(raw)) {
    const steps = [];
    raw.forEach(item => {
      if (typeof item === 'string') steps.push(item.trim());
      else if (item?.['@type'] === 'HowToSection' && Array.isArray(item.itemListElement)) item.itemListElement.forEach(sub => steps.push(textOf(sub.text || sub.name || sub)));
      else if (item?.text || item?.name) steps.push(textOf(item.text || item.name));
    });
    return steps.map(s => s.trim()).filter(Boolean);
  }
  return [];
}
function parseYield(raw) {
  if (!raw) return '';
  const value = Array.isArray(raw) ? raw[0] : raw;
  return (String(value).match(/\d+/) || [String(value)])[0];
}
function parseIngredients(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(line => {
    const p = parseIngredientLine(line);
    return { name: p.name || String(line).trim(), amount: p.amount, unit: p.unit };
  });
}
function parseTags(node) {
  const tags = new Set();
  const addAll = val => { if (!val) return; (Array.isArray(val) ? val : String(val).split(',')).forEach(t => { const c = String(t).trim(); if (c) tags.add(c); }); };
  addAll(node.keywords); addAll(node.recipeCategory); addAll(node.recipeCuisine);
  return Array.from(tags).slice(0, 12);
}
function parseImage(raw) {
  if (!raw) return '';
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (!first) return '';
  if (typeof first === 'string') return first;
  if (typeof first === 'object') return first.url || (Array.isArray(first['@list']) ? first['@list'][0] : '') || '';
  return '';
}
function parseVideoUrl(raw) {
  if (!raw) return '';
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (!first) return '';
  if (typeof first === 'string') return first;
  if (typeof first === 'object') return first.contentUrl || first.embedUrl || first.url || '';
  return '';
}
function parseNutrition(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const val = v => (v === undefined || v === null ? '' : String(v).trim());
  const nutrition = {
    calories: val(raw.calories),
    protein: val(raw.proteinContent),
    carbs: val(raw.carbohydrateContent),
    fat: val(raw.fatContent),
  };
  return Object.values(nutrition).some(Boolean) ? nutrition : null;
}
function extractJsonLdRecipe(html, sourceUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const recipeNode = collectJsonLdNodes(doc).find(isRecipeNode);
  if (!recipeNode) return null;
  return {
    title: textOf(recipeNode.name) || 'Untitled recipe', sourceUrl,
    servings: parseYield(recipeNode.recipeYield),
    ingredients: parseIngredients(recipeNode.recipeIngredient || recipeNode.ingredients),
    instructions: parseInstructions(recipeNode.recipeInstructions),
    tags: parseTags(recipeNode),
    photoUrl: parseImage(recipeNode.image),
    videoUrl: parseVideoUrl(recipeNode.video),
    nutrition: parseNutrition(recipeNode.nutrition),
  };
}
async function importRecipeFromUrl(url) {
  const { html, viaWayback } = await fetchPageHtml(url);
  const recipe = extractJsonLdRecipe(html, url);
  if (!recipe || !recipe.ingredients.length) {
    throw new Error("No structured recipe data found on this page. Try a different site, or add the recipe manually.");
  }
  return { recipe, viaWayback };
}

// ── PANTRY ──────────────────────────────────────────────────────────────────
function openExpiryPicker(name, currentValue, onDone) {
  openModal(`
    <h3>Expiration for "${escapeHtml(name)}"</h3>
    <div class="field"><input type="date" id="expiry-input" value="${currentValue || ''}"></div>
    <div class="btn-row mt-8">
      ${currentValue ? '<button class="btn btn-outline flex-1" data-a="clear">Clear</button>' : ''}
      <button class="btn btn-primary flex-1" data-a="save">Save</button>
    </div>
  `, {
    onMount(modal, close) {
      const save = expiresOn => {
        const existing = getPantry().find(p => p.ingredientName.toLowerCase() === name.toLowerCase());
        savePantryItem({ ...existing, ingredientName: name, expiresOn });
        close();
        onDone();
      };
      modal.querySelector('[data-a=save]').addEventListener('click', () => save(modal.querySelector('#expiry-input').value || null));
      modal.querySelector('[data-a=clear]')?.addEventListener('click', () => save(null));
    },
  });
}

// ── Barcode scanning ─────────────────────────────────────────────────────────
// Loaded lazily (only when the user taps "Scan Barcode") from a CDN, so
// everyone else's page load isn't slowed down by a library most loads never
// use. html5-qrcode wraps getUserMedia + decoding and works on both
// Chrome/Android and iOS Safari, unlike the native BarcodeDetector API
// (Chrome/Android only).
let html5QrcodeLibPromise = null;
function loadHtml5Qrcode() {
  if (window.Html5Qrcode) return Promise.resolve();
  if (html5QrcodeLibPromise) return html5QrcodeLibPromise;
  html5QrcodeLibPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
    script.onload = resolve;
    script.onerror = () => { html5QrcodeLibPromise = null; reject(new Error('Could not load the scanner library.')); };
    document.head.appendChild(script);
  });
  return html5QrcodeLibPromise;
}

async function lookupBarcode(code) {
  try {
    const res = await fetch(`/api/barcode-lookup?code=${encodeURIComponent(code)}`);
    if (!res.ok) return { found: false };
    return await res.json();
  } catch {
    return { found: false };
  }
}

// Opens a camera scanner with a manual-entry fallback (camera access can
// fail or just be awkward for a damaged/low-contrast barcode), and calls
// onResult(code) exactly once with whatever barcode was obtained.
function openBarcodeScanner(onResult) {
  openModal(`
    <h3>Scan Barcode</h3>
    <div id="scanner-region" style="width:100%;min-height:220px;border-radius:var(--radius-sm);overflow:hidden;background:#000"></div>
    <p class="text-dim text-small mt-8" id="scanner-status">Starting camera...</p>
    <div class="field-row mt-8">
      <div class="field flex-1"><input type="text" id="manual-barcode-input" placeholder="Or type the barcode number" inputmode="numeric"></div>
      <button class="btn btn-outline" id="manual-barcode-btn">Look Up</button>
    </div>
    <button class="btn btn-outline btn-block mt-8" data-a="cancel">Cancel</button>
  `, {
    async onMount(modal, close) {
      const statusEl = modal.querySelector('#scanner-status');
      let scanner = null;
      let done = false;
      async function finish(code) {
        if (done) return;
        done = true;
        if (scanner) { try { await scanner.stop(); } catch {} }
        close();
        onResult(code);
      }
      modal.querySelector('[data-a=cancel]').addEventListener('click', () => finish(null));
      // Backdrop-click also closes this modal (generic openModal behavior) —
      // make sure that path stops the camera stream too, not just removes the DOM.
      modal.parentElement.addEventListener('click', e => { if (e.target === modal.parentElement) finish(null); });
      modal.querySelector('#manual-barcode-btn').addEventListener('click', () => {
        const val = modal.querySelector('#manual-barcode-input').value.trim();
        if (val) finish(val);
      });
      modal.querySelector('#manual-barcode-input').addEventListener('keydown', e => { if (e.key === 'Enter') modal.querySelector('#manual-barcode-btn').click(); });

      try {
        await loadHtml5Qrcode();
        if (done) return;
        scanner = new Html5Qrcode('scanner-region', {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.UPC_A, Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.EAN_8,
          ],
          verbose: false,
        });
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 260, height: 130 } },
          decodedText => finish(decodedText),
          () => {},
        );
        if (!done) statusEl.textContent = 'Point your camera at the barcode.';
      } catch (err) {
        statusEl.textContent = `Camera unavailable${err?.message ? ` (${err.message})` : ''} — type the barcode number instead.`;
      }
    },
  });
}

// ── Voice input ──────────────────────────────────────────────────────────────
// Hands-free quick-add: rattle off several items in one breath ("milk, eggs,
// and bread") and each becomes its own item. Built on the native Web Speech
// API (Chrome/Android + Safari support it; Firefox doesn't) — there's no
// decent cross-browser polyfill for speech-to-text, so unsupported browsers
// just get a toast explaining that instead of a fallback.
function splitVoiceItems(transcript) {
  return transcript
    .split(/,| and |\n/gi)
    .map(s => s.trim())
    .filter(Boolean);
}
// Opens a "listening" modal and calls onResult(items[]) once with however
// many item names were parsed out of the speech (empty array if cancelled
// without saying anything).
function openVoiceInput(onResult) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('Voice input is not supported in this browser.', 'error'); return; }

  const recognition = new SR();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = navigator.language || 'en-US';
  let finalTranscript = '';
  let done = false;

  openModal(`
    <h3>🎤 Voice Input</h3>
    <p class="text-dim text-small" id="voice-status">Listening — say item names, separated by "and" or a short pause.</p>
    <div class="card" id="voice-transcript" style="min-height:48px;font-size:14px">…</div>
    <div class="btn-row mt-8">
      <button class="btn btn-outline flex-1" data-a="cancel">Cancel</button>
      <button class="btn btn-primary flex-1" data-a="done">Done</button>
    </div>
  `, {
    onMount(modal, close) {
      const statusEl = modal.querySelector('#voice-status');
      const transcriptEl = modal.querySelector('#voice-transcript');
      function finish(commit) {
        if (done) return;
        done = true;
        try { recognition.stop(); } catch {}
        close();
        onResult(commit ? splitVoiceItems(finalTranscript) : []);
      }
      modal.querySelector('[data-a=cancel]').addEventListener('click', () => finish(false));
      modal.querySelector('[data-a=done]').addEventListener('click', () => finish(true));
      // Backdrop-click also closes this modal (generic openModal behavior) —
      // treat that as "done" so speech already captured isn't thrown away.
      modal.parentElement.addEventListener('click', e => { if (e.target === modal.parentElement) finish(true); });

      recognition.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece = e.results[i][0].transcript;
          if (e.results[i].isFinal) finalTranscript += piece + ' ';
          else interim += piece;
        }
        transcriptEl.textContent = (finalTranscript + interim).trim() || '…';
      };
      recognition.onerror = e => {
        if (e.error === 'no-speech') return;
        statusEl.textContent = e.error === 'not-allowed' ? 'Microphone permission denied.' : `Voice input error: ${e.error}`;
        if (e.error === 'not-allowed' || e.error === 'audio-capture') finish(true);
      };
      recognition.onend = () => { if (!done) finish(true); };
      try { recognition.start(); } catch { statusEl.textContent = 'Could not start the microphone.'; }
    },
  });
}

function renderPantryTab() {
  const content = document.getElementById('pantry-content');
  content.innerHTML = `
    <div class="card">
      <div class="field-row" style="align-items:flex-end">
        <div class="field flex-1"><label>Add item</label><input type="text" id="new-pantry-name" placeholder="e.g. olive oil"></div>
        <button class="btn btn-outline" id="voice-add-pantry-btn" style="margin-bottom:12px" title="Add by voice">🎤</button>
        <button class="btn btn-primary" id="add-pantry-btn" style="margin-bottom:12px">Add</button>
      </div>
      <button class="btn btn-outline btn-block" id="scan-barcode-btn">📷 Scan Barcode</button>
    </div>
    <div id="pantry-list"></div>
  `;
  const listEl = content.querySelector('#pantry-list');
  const STATUSES = ['have', 'low', 'out'];
  // Set by a successful barcode scan, consumed by the next Add click for a
  // matching name — gives scanned items a pre-filled expiration guess.
  let scannedExpirySuggestion = null;

  function draw() {
    const items = getPantry().slice().sort((a, b) => a.ingredientName.localeCompare(b.ingredientName));
    if (!items.length) {
      listEl.innerHTML = `<div class="empty-state"><div class="big">🥫</div>No pantry items yet.<br>Add what you keep stocked so shopping lists can skip it.</div>`;
      return;
    }
    listEl.innerHTML = `<div class="card">${items.map(item => {
      const expiry = expiryInfo(item);
      return `
      <div class="pantry-row" data-name="${escapeHtml(item.ingredientName)}">
        <div class="name-col">
          <div class="name">${escapeHtml(item.ingredientName)}</div>
          <div class="expiry-tag ${expiry.cls}" data-expiry>${expiry.label}</div>
        </div>
        <div class="status-toggle">${STATUSES.map(s => `<button data-status="${s}" class="${item.status === s ? `active-${s}` : ''}">${s}</button>`).join('')}</div>
        <button class="remove-row-btn" data-remove>&times;</button>
      </div>`;
    }).join('')}</div>`;

    listEl.querySelectorAll('.pantry-row').forEach(row => {
      const name = row.dataset.name;
      row.querySelectorAll('[data-status]').forEach(btn => btn.addEventListener('click', () => {
        const existing = getPantry().find(p => p.ingredientName.toLowerCase() === name.toLowerCase());
        savePantryItem({ ...existing, ingredientName: name, status: btn.dataset.status, lastUpdated: new Date().toISOString() });
        draw();
      }));
      row.querySelector('[data-remove]').addEventListener('click', async () => {
        if (await confirmDialog(`Remove "${name}" from pantry?`)) { deletePantryItem(name); draw(); }
      });
      row.querySelector('[data-expiry]').addEventListener('click', () => {
        const existing = getPantry().find(p => p.ingredientName.toLowerCase() === name.toLowerCase());
        openExpiryPicker(name, existing?.expiresOn, draw);
      });
    });
  }

  content.querySelector('#add-pantry-btn').addEventListener('click', () => {
    const input = content.querySelector('#new-pantry-name');
    const name = input.value.trim();
    if (!name) return;
    const suggestion = scannedExpirySuggestion;
    scannedExpirySuggestion = null;
    const expiresOn = (suggestion && suggestion.name === name.toLowerCase()) ? suggestion.date : undefined;
    savePantryItem({ ingredientName: name, status: 'have', lastUpdated: new Date().toISOString(), ...(expiresOn ? { expiresOn } : {}) });
    input.value = '';
    draw();
  });
  content.querySelector('#new-pantry-name').addEventListener('keydown', e => { if (e.key === 'Enter') content.querySelector('#add-pantry-btn').click(); });
  content.querySelector('#voice-add-pantry-btn').addEventListener('click', () => {
    openVoiceInput(items => {
      if (!items.length) return;
      items.forEach(name => savePantryItem({ ingredientName: name, status: 'have', lastUpdated: new Date().toISOString() }));
      draw();
      toast(`Added ${items.length} item${items.length > 1 ? 's' : ''}.`, 'success');
    });
  });
  content.querySelector('#scan-barcode-btn').addEventListener('click', () => {
    openBarcodeScanner(async code => {
      if (!code) return;
      toast('Looking up barcode…');
      const result = await lookupBarcode(code);
      const input = content.querySelector('#new-pantry-name');
      input.value = result.found ? result.name : '';
      input.focus();
      if (result.found) {
        const expiresOn = suggestExpiryDate(result.name);
        scannedExpirySuggestion = expiresOn ? { name: result.name.toLowerCase(), date: expiresOn } : null;
        const dateLabel = expiresOn ? fmtDateLabel(new Date(expiresOn + 'T00:00:00')) : null;
        toast(dateLabel ? `Found: ${result.name} — suggested use-by ${dateLabel} (editable after adding)` : `Found: ${result.name}`, 'success');
      } else {
        scannedExpirySuggestion = null;
        toast('Barcode not found — type the item name.', 'error');
      }
    });
  });
  draw();
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('restock-btn')?.addEventListener('click', async () => {
    if (await confirmDialog('Mark all pantry items as "have"?')) { restockAllPantry(); toast('Pantry restocked.', 'success'); renderPantryTab(); }
  });
});

// ── PLAN (weekly calendar + month overview) ─────────────────────────────────
let planViewMode = 'today';
let planAnchor = getTodayStr();
let monthAnchor = getTodayStr();

function weekDates(anchorISO, weekStartsOn) {
  const start = startOfWeek(new Date(anchorISO + 'T00:00:00'), weekStartsOn);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}
function monthGridDates(anchorISO, weekStartsOn) {
  const anchor = new Date(anchorISO + 'T00:00:00');
  const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const start = startOfWeek(firstOfMonth, weekStartsOn);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

// Favorites and frequently-cooked recipes sort to the top — makes picking
// your regulars faster here and in the recurring-templates editor, which
// reuses this same picker.
function pickRecipeModal(onPick) {
  const recipes = getRecipes().slice().sort((a, b) => {
    if (!!b.favorite !== !!a.favorite) return (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
    return cookCount(b.id) - cookCount(a.id);
  });
  openModal(`
    <h3>Choose a recipe</h3>
    <input type="search" id="pick-search" placeholder="Search recipes..." style="margin-bottom:10px">
    <div id="pick-list"></div>
    ${recipes.length ? '' : '<p class="text-dim text-small">No recipes saved yet. Add some in the Recipes tab first.</p>'}
  `, {
    onMount(modal, close) {
      const listEl = modal.querySelector('#pick-list');
      function draw(filter = '') {
        const filtered = recipes.filter(r => r.title.toLowerCase().includes(filter.toLowerCase()));
        listEl.innerHTML = filtered.map(r => {
          const count = cookCount(r.id);
          return `<div class="pantry-row" data-id="${r.id}" style="cursor:pointer"><div class="name">${r.favorite ? '⭐ ' : ''}${escapeHtml(r.title)}</div><span class="text-dim text-small">${count ? `${count}x · ` : ''}${(r.ingredients || []).length} ing</span></div>`;
        }).join('') || '<p class="text-dim text-small">No matches.</p>';
        listEl.querySelectorAll('[data-id]').forEach(el => el.addEventListener('click', () => { onPick(el.dataset.id); close(); }));
      }
      modal.querySelector('#pick-search').addEventListener('input', e => draw(e.target.value));
      draw();
    },
  });
}

// Shared by both plan views (week slot-rows and the month view's day modal)
// so the thumbnail/macros treatment stays identical in both places.
function slotContentHtml(recipe) {
  if (!recipe) return '<span class="text-dim">tap to assign</span>';
  const macros = [];
  if (recipe.nutrition?.calories) macros.push(`🔥 ${escapeHtml(recipe.nutrition.calories)}`);
  if (recipe.nutrition?.protein) macros.push(`🥩 ${escapeHtml(recipe.nutrition.protein)}`);
  return `
    ${recipe.photoUrl
      ? `<img class="slot-thumb" src="${escapeHtml(recipe.photoUrl)}" alt="" onerror="this.outerHTML='<div class=&quot;slot-thumb&quot;>🍽️</div>'">`
      : `<div class="slot-thumb">🍽️</div>`}
    <div class="slot-text">
      <div class="slot-recipe-title">${escapeHtml(recipe.title)}</div>
      ${macros.length ? `<div class="slot-macros">${macros.join(' · ')}</div>` : ''}
    </div>`;
}

// Renders one meal-slot row for a given date — filled, empty, or a
// recurring-template suggestion — shared by the week view, the today view,
// and the month view's day-edit modal so all three stay in sync.
function slotRowHtml(dateISO, slot, mealPlan, recipesById, templates, isToday) {
  const entry = mealPlan.find(e => e.date === dateISO && e.mealSlot === slot);
  const recipe = entry ? recipesById[entry.recipeId] : null;
  const dow = new Date(dateISO + 'T00:00:00').getDay();
  const suggestion = !recipe ? templates.find(t => t.dayOfWeek === dow && t.mealSlot === slot) : null;
  const suggestedRecipe = suggestion ? recipesById[suggestion.recipeId] : null;
  if (suggestedRecipe) {
    return `
      <div class="slot-row suggested ${isToday ? 'today' : ''}" data-date="${dateISO}" data-slot="${slot}">
        <div class="slot-label">${escapeHtml(slot)}</div>
        <div class="slot-suggest-col">
          <div class="suggested-tag">💡 Suggested</div>
          <div class="slot-content">${slotContentHtml(suggestedRecipe)}</div>
        </div>
        <button class="btn btn-primary btn-sm" data-accept-suggestion="${suggestedRecipe.id}">Use</button>
      </div>`;
  }
  return `
    <div class="slot-row ${recipe ? 'filled' : ''} ${isToday ? 'today' : ''}" data-date="${dateISO}" data-slot="${slot}">
      <div class="slot-label">${escapeHtml(slot)}</div>
      <div class="slot-content">${slotContentHtml(recipe)}</div>
      ${recipe ? `<button class="btn btn-ghost btn-sm btn-icon" data-cook-recipe="${recipe.id}" title="Cook Mode">👨‍🍳</button>` : ''}
      ${recipe ? '<button class="remove-row-btn" data-clear-slot>&times;</button>' : ''}
    </div>`;
}
function attachSlotRowHandlers(container, onChange) {
  container.querySelectorAll('.slot-row').forEach(row => {
    row.querySelector('.slot-content').addEventListener('click', () => {
      pickRecipeModal(recipeId => { setMealPlanEntry(row.dataset.date, row.dataset.slot, recipeId); onChange(); });
    });
    row.querySelector('[data-clear-slot]')?.addEventListener('click', e => { e.stopPropagation(); setMealPlanEntry(row.dataset.date, row.dataset.slot, null); onChange(); });
    const acceptBtn = row.querySelector('[data-accept-suggestion]');
    acceptBtn?.addEventListener('click', e => { e.stopPropagation(); setMealPlanEntry(row.dataset.date, row.dataset.slot, acceptBtn.dataset.acceptSuggestion); onChange(); });
    const cookBtn = row.querySelector('[data-cook-recipe]');
    cookBtn?.addEventListener('click', e => {
      e.stopPropagation();
      const recipe = getRecipe(cookBtn.dataset.cookRecipe);
      if (recipe) openCookMode(recipe, onChange);
    });
  });
}

// Shared day-editor used by both the month view (tap a day) and could be
// reused anywhere else a single day's slots need editing.
function openDayMealsModal(dateISO) {
  const dateLabel = new Date(dateISO + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  openModal(`
    <h3>${escapeHtml(dateLabel)}</h3>
    <div id="day-meals-list"></div>
    <button class="btn btn-outline btn-block mt-8" data-a="close">Close</button>
  `, {
    onMount(modal, close) {
      const listEl = modal.querySelector('#day-meals-list');
      function draw() {
        const settings = getSettings();
        const mealPlan = getMealPlan();
        const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));
        const templates = getMealTemplates();
        listEl.innerHTML = settings.mealSlots.map(slot => slotRowHtml(dateISO, slot, mealPlan, recipesById, templates, dateISO === getTodayStr())).join('');
        attachSlotRowHandlers(listEl, () => { draw(); renderPlanTab(); });
      }
      draw();
      modal.querySelector('[data-a=close]').addEventListener('click', close);
    },
  });
}

// Landing view: today's meal slots, pantry alerts, and shopping-list count —
// so opening the app doesn't always mean seeing the full week/month first.
function drawTodayView(content) {
  function draw() {
    const settings = getSettings();
    const todayISO = getTodayStr();
    const mealPlan = getMealPlan();
    const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));
    const templates = getMealTemplates();
    const pantryAlerts = getPantry().filter(p => p.status === 'low' || p.status === 'out' || expiryInfo(p).soon);
    const shoppingUnchecked = getShopping().filter(i => !i.checked);
    const dateLabel = new Date(todayISO + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

    // Weekly recap: only on Sundays, once per week (dismissible).
    const isSunday = new Date(todayISO + 'T00:00:00').getDay() === 0;
    const recapWeekKey = todayISO; // Sunday's own date uniquely identifies "this week" for dismissal
    const showRecap = isSunday && !recapDismissedForWeek(recapWeekKey);
    const recap = showRecap ? weeklyRecapStats() : null;

    content.innerHTML = `
      ${recap ? `
      <div class="card" id="recap-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <h2 style="margin:0">📅 Your Week in Review</h2>
          <button class="remove-row-btn" id="recap-dismiss">&times;</button>
        </div>
        <p class="text-dim text-small mt-8">
          Cooked ${recap.cookedCount} recipe${recap.cookedCount === 1 ? '' : 's'} this week
          ${recap.usedPct !== null ? ` · Used ${recap.usedPct}% of what you added to the shopping list` : ''}
        </p>
      </div>` : ''}

      <div class="card">
        <h2>${escapeHtml(dateLabel)}</h2>
        <div id="today-slots">${settings.mealSlots.map(slot => slotRowHtml(todayISO, slot, mealPlan, recipesById, templates, true)).join('')}</div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <h2 style="margin:0">Pantry Alerts</h2>
          <button class="btn btn-outline btn-sm" id="today-goto-pantry">Pantry &rarr;</button>
        </div>
        ${pantryAlerts.length ? pantryAlerts.map(p => {
          const expiry = expiryInfo(p);
          const useItUp = expiry.soon ? recipesUsingIngredient(p.ingredientName).slice(0, 2) : [];
          return `
          <div class="pantry-row" style="flex-wrap:wrap">
            <div class="name-col"><div class="name">${escapeHtml(p.ingredientName)}</div></div>
            ${p.status === 'low' || p.status === 'out' ? `<span class="badge ${p.status === 'out' ? 'badge-red' : 'badge-amber'}">${p.status}</span>` : ''}
            ${expiry.soon ? `<span class="badge ${expiry.cls === 'expired' ? 'badge-red' : 'badge-amber'}">${expiry.label}</span>` : ''}
            ${useItUp.length ? `<div class="use-it-up-row">Use it up: ${useItUp.map(r => `<button class="btn btn-ghost btn-sm use-it-up-btn" data-recipe="${r.id}">${escapeHtml(r.title)}</button>`).join('')}</div>` : ''}
          </div>`;
        }).join('') : '<p class="text-dim text-small">Nothing low, out, or expiring soon. 🎉</p>'}
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <h2 style="margin:0">Shopping List</h2>
            <p class="text-dim text-small mt-8">${shoppingUnchecked.length} item${shoppingUnchecked.length === 1 ? '' : 's'} to get</p>
          </div>
          <button class="btn btn-outline btn-sm" id="today-goto-shopping">Shop &rarr;</button>
        </div>
      </div>
    `;

    attachSlotRowHandlers(content.querySelector('#today-slots'), draw);
    content.querySelector('#today-goto-pantry').addEventListener('click', () => showTab('pantry'));
    content.querySelector('#today-goto-shopping').addEventListener('click', () => showTab('shopping'));
    content.querySelector('#recap-dismiss')?.addEventListener('click', () => { dismissRecapForWeek(recapWeekKey); draw(); });
    content.querySelectorAll('.use-it-up-btn').forEach(btn => btn.addEventListener('click', () => {
      showTab('recipes');
      goToRecipeDetail(btn.dataset.recipe);
    }));
  }
  draw();
}

// ── TV mode (kitchen-tablet dashboard) ───────────────────────────────────────
// A separate, deliberately big-text tab meant for a tablet mounted in the
// kitchen: today's meals, pantry alerts, and the shopping count, with no
// interaction needed beyond glancing at it. Auto-refreshes on a timer since
// nothing else will trigger a re-render while it just sits there.
let tvRefreshTimer = null;
function stopTvDashboard() {
  if (tvRefreshTimer) { clearInterval(tvRefreshTimer); tvRefreshTimer = null; }
}
function renderTvTab() {
  const content = document.getElementById('tv-content');

  function draw() {
    const settings = getSettings();
    const todayISO = getTodayStr();
    const mealPlan = getMealPlan();
    const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));
    const pantryAlerts = getPantry().filter(p => p.status === 'low' || p.status === 'out' || expiryInfo(p).soon);
    const shoppingUnchecked = getShopping().filter(i => !i.checked);
    const now = new Date();
    const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    const timeLabel = now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

    const slotsHtml = settings.mealSlots.map(slot => {
      const entry = mealPlan.find(e => e.date === todayISO && e.mealSlot === slot);
      const recipe = entry ? recipesById[entry.recipeId] : null;
      return `
        <div class="tv-slot">
          <div class="tv-slot-label">${escapeHtml(slot)}</div>
          <div class="tv-slot-value">${recipe ? escapeHtml(recipe.title) : '—'}</div>
        </div>`;
    }).join('');

    content.innerHTML = `
      <div class="tv-dashboard">
        <div class="tv-header">
          <div>
            <div class="tv-date">${escapeHtml(dateLabel)}</div>
            <div class="tv-time">${escapeHtml(timeLabel)}</div>
          </div>
          <div class="btn-row">
            <button class="btn btn-outline" id="tv-fullscreen">⛶ Fullscreen</button>
            <button class="btn btn-ghost" id="tv-exit">✕ Exit</button>
          </div>
        </div>
        <div class="tv-grid">
          <div class="tv-panel">
            <div class="tv-panel-title">Today's Meals</div>
            ${slotsHtml}
          </div>
          <div class="tv-panel">
            <div class="tv-panel-title">Pantry Alerts</div>
            ${pantryAlerts.length ? pantryAlerts.map(p => {
              const expiry = expiryInfo(p);
              const isRed = p.status === 'out' || expiry.cls === 'expired';
              return `<div class="tv-row"><span>${escapeHtml(p.ingredientName)}</span><span class="tv-tag ${isRed ? 'tv-tag-red' : 'tv-tag-amber'}">${p.status !== 'have' ? p.status : expiry.label}</span></div>`;
            }).join('') : '<div class="tv-empty">All good 🎉</div>'}
          </div>
          <div class="tv-panel">
            <div class="tv-panel-title">Shopping List</div>
            <div class="tv-big-num">${shoppingUnchecked.length}</div>
            <div class="tv-sub">item${shoppingUnchecked.length === 1 ? '' : 's'} to get</div>
          </div>
        </div>
      </div>
    `;

    content.querySelector('#tv-exit').addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      showTab('plan');
    });
    content.querySelector('#tv-fullscreen').addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else document.documentElement.requestFullscreen?.().catch(() => toast('Fullscreen not available on this device.', 'error'));
    });
  }

  draw();
  stopTvDashboard();
  tvRefreshTimer = setInterval(draw, 60000);
}

function drawWeekView(content) {
  const settings = getSettings();

  function draw() {
    const dates = weekDates(planAnchor, settings.weekStartsOn);
    const mealPlan = getMealPlan();
    const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));

    content.innerHTML = `
      <div class="week-nav">
        <button class="btn btn-outline btn-sm" id="prev-week">&larr;</button>
        <span class="week-label">${fmtDateLabel(dates[0])} &ndash; ${fmtDateLabel(dates[6])}</span>
        <button class="btn btn-outline btn-sm" id="next-week">&rarr;</button>
      </div>
      <div id="days"></div>
      <div class="btn-row">
        <button class="btn btn-outline btn-sm" id="repeat-last-week">Repeat Last Week</button>
        <button class="btn btn-danger btn-sm" id="clear-week">Clear Week</button>
      </div>
      <button class="btn btn-primary btn-block mt-8" id="gen-shopping">Generate Shopping List</button>
    `;

    const templates = getMealTemplates();
    content.querySelector('#days').innerHTML = dates.map(date => {
      const dateISO = toISODate(date);
      const isToday = dateISO === getTodayStr();
      return `
        <div class="day-col">
          <div class="day-label"><span>${fmtDayLabel(date)} <span class="date-num">${fmtDateLabel(date)}</span></span>${isToday ? '<span class="today-marker">TODAY</span>' : ''}</div>
          ${settings.mealSlots.map(slot => slotRowHtml(dateISO, slot, mealPlan, recipesById, templates, isToday)).join('')}
        </div>`;
    }).join('');

    attachSlotRowHandlers(content.querySelector('#days'), draw);

    content.querySelector('#prev-week').addEventListener('click', () => { planAnchor = toISODate(addDays(dates[0], -7)); draw(); });
    content.querySelector('#next-week').addEventListener('click', () => { planAnchor = toISODate(addDays(dates[0], 7)); draw(); });
    content.querySelector('#clear-week').addEventListener('click', async () => {
      if (await confirmDialog('Clear all planned meals for this week?')) {
        const set = new Set(dates.map(toISODate));
        setMealPlan(getMealPlan().filter(e => !set.has(e.date)));
        draw();
      }
    });
    content.querySelector('#repeat-last-week').addEventListener('click', async () => {
      const prevDates = dates.map(d => toISODate(addDays(d, -7)));
      const prevPlan = getMealPlan().filter(e => prevDates.includes(e.date));
      if (!prevPlan.length) { toast('No meals planned last week to repeat.', 'error'); return; }
      if (!(await confirmDialog('Copy last week’s plan into this week? This overwrites any matching slots.'))) return;
      dates.forEach((date, i) => {
        const prevDateISO = prevDates[i];
        settings.mealSlots.forEach(slot => {
          const prevEntry = prevPlan.find(e => e.date === prevDateISO && e.mealSlot === slot);
          if (prevEntry) setMealPlanEntry(toISODate(date), slot, prevEntry.recipeId);
        });
      });
      draw();
      toast('Copied last week’s plan.', 'success');
    });
    content.querySelector('#gen-shopping').addEventListener('click', () => {
      generateShoppingListFromDates(dates.map(toISODate));
    });
  }

  draw();
}

function drawMonthView(content) {
  const settings = getSettings();
  const anchorDate = new Date(monthAnchor + 'T00:00:00');
  const currentMonth = anchorDate.getMonth();
  const monthLabel = anchorDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const dates = monthGridDates(monthAnchor, settings.weekStartsOn);
  const mealPlan = getMealPlan();
  const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));
  const todayISO = getTodayStr();
  const CHIP_LIMIT = 2;

  content.innerHTML = `
    <div class="week-nav">
      <button class="btn btn-outline btn-sm" id="prev-month">&larr;</button>
      <span class="week-label">${escapeHtml(monthLabel)}</span>
      <button class="btn btn-outline btn-sm" id="next-month">&rarr;</button>
    </div>
    <div class="month-grid">
      ${dates.slice(0, 7).map(d => `<div class="month-dow">${fmtDayLabel(d)}</div>`).join('')}
      ${dates.map(date => {
        const dateISO = toISODate(date);
        const inMonth = date.getMonth() === currentMonth;
        const isToday = dateISO === todayISO;
        const entries = settings.mealSlots
          .map(slot => mealPlan.find(e => e.date === dateISO && e.mealSlot === slot))
          .filter(Boolean)
          .map(e => recipesById[e.recipeId])
          .filter(Boolean);
        const shown = entries.slice(0, CHIP_LIMIT);
        const extra = entries.length - shown.length;
        return `
          <div class="month-cell ${inMonth ? '' : 'dim'} ${isToday ? 'today' : ''}" data-date="${dateISO}">
            <div class="month-cell-daynum">${date.getDate()}</div>
            <div class="month-cell-chips">
              ${shown.map(r => `<div class="month-chip">${escapeHtml(r.title)}</div>`).join('')}
              ${extra > 0 ? `<div class="month-chip-more">+${extra} more</div>` : ''}
            </div>
          </div>`;
      }).join('')}
    </div>
  `;

  content.querySelectorAll('.month-cell').forEach(cell => cell.addEventListener('click', () => openDayMealsModal(cell.dataset.date)));
  content.querySelector('#prev-month').addEventListener('click', () => {
    monthAnchor = toISODate(new Date(anchorDate.getFullYear(), anchorDate.getMonth() - 1, 1));
    drawMonthView(content);
  });
  content.querySelector('#next-month').addEventListener('click', () => {
    monthAnchor = toISODate(new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 1));
    drawMonthView(content);
  });
}

function renderPlanTab() {
  const content = document.getElementById('plan-content');
  content.innerHTML = `
    <div class="toggle-group">
      <button class="toggle-btn ${planViewMode === 'today' ? 'active' : ''}" data-view="today">Today</button>
      <button class="toggle-btn ${planViewMode === 'week' ? 'active' : ''}" data-view="week">Week</button>
      <button class="toggle-btn ${planViewMode === 'month' ? 'active' : ''}" data-view="month">Month</button>
    </div>
    <div id="plan-view"></div>
  `;
  content.querySelectorAll('.toggle-btn').forEach(btn => btn.addEventListener('click', () => {
    planViewMode = btn.dataset.view;
    renderPlanTab();
  }));
  const viewEl = content.querySelector('#plan-view');
  if (planViewMode === 'month') drawMonthView(viewEl);
  else if (planViewMode === 'today') drawTodayView(viewEl);
  else drawWeekView(viewEl);
}

// ── SHOPPING ────────────────────────────────────────────────────────────────
function mergeIngredientsForDates(dates) {
  const mealPlan = getMealPlan().filter(e => dates.includes(e.date));
  const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));
  const groups = new Map();
  mealPlan.forEach(entry => {
    const recipe = recipesById[entry.recipeId];
    if (!recipe) return;
    (recipe.ingredients || []).forEach(ing => {
      if (!ing.name) return;
      const key = normalizeIngredientName(ing.name);
      if (!groups.has(key)) groups.set(key, { displayName: ing.name.trim(), units: new Map() });
      const group = groups.get(key);
      const unitKey = (ing.unit || '').toLowerCase();
      const amount = ing.amount === '' || ing.amount === undefined ? null : Number(ing.amount);
      const existing = group.units.get(unitKey);
      if (existing === undefined) group.units.set(unitKey, amount);
      else if (existing !== null && amount !== null) group.units.set(unitKey, existing + amount);
      else group.units.set(unitKey, null);
    });
  });
  return groups;
}
function groupQuantityString(group) {
  const parts = [];
  for (const [unit, amount] of group.units.entries()) parts.push(amount === null ? (unit || '') : formatQuantity(amount, unit));
  return parts.filter(Boolean).join(' + ');
}

function finalizeShoppingList(groups, includedKeys) {
  const existing = getShopping();
  const manualItems = existing.filter(i => i.source === 'manual');
  const prevGenerated = new Map(existing.filter(i => i.source === 'recipe').map(i => [normalizeIngredientName(i.ingredientName), i]));

  const generated = [];
  let flaggedLow = 0;
  for (const [key, group] of groups.entries()) {
    if (!includedKeys.has(key)) continue;
    const status = pantryStatus(group.displayName);
    if (status === 'low') flaggedLow++;
    const prev = prevGenerated.get(key);
    generated.push({
      ingredientName: group.displayName,
      quantity: groupQuantityString(group),
      unit: '',
      checked: prev ? prev.checked : false,
      source: 'recipe',
      pantryFlag: status === 'low' ? 'low' : (status === 'out' ? 'out' : null),
      addedAt: prev?.addedAt || new Date().toISOString(),
    });
  }
  const excluded = groups.size - includedKeys.size;
  setShopping([...manualItems, ...generated]);
  toast(`Generated ${generated.length} item${generated.length === 1 ? '' : 's'}. ${excluded} excluded, ${flaggedLow} low.`, 'success');
  showTab('shopping');
}

function generateShoppingListFromDates(dates) {
  const groups = mergeIngredientsForDates(dates);
  const alwaysIncludeKeys = new Set();
  const needsReview = [];
  for (const [key, group] of groups.entries()) {
    const status = pantryStatus(group.displayName);
    if (status === 'have' || status === 'low') needsReview.push({ key, group, status });
    else alwaysIncludeKeys.add(key);
  }

  if (!needsReview.length) {
    finalizeShoppingList(groups, alwaysIncludeKeys);
    return;
  }

  openModal(`
    <h3>Review Pantry Items</h3>
    <p class="text-dim text-small" style="margin-bottom:10px">These are marked as already stocked or running low. Choose which to include in this shopping list — low items are pre-checked, have items aren't.</p>
    <div class="card">${needsReview.map(entry => `
      <div class="pantry-row">
        <input type="checkbox" class="review-checkbox" data-key="${escapeHtml(entry.key)}" ${entry.status === 'low' ? 'checked' : ''}>
        <div class="name">${escapeHtml(entry.group.displayName)}</div>
        <span class="badge ${entry.status === 'low' ? 'badge-amber' : 'badge-green'}">${entry.status}</span>
      </div>`).join('')}</div>
    <div class="btn-row mt-8">
      <button class="btn btn-outline flex-1" data-a="cancel">Cancel</button>
      <button class="btn btn-primary flex-1" data-a="confirm">Generate List</button>
    </div>
  `, {
    onMount(modal, close) {
      modal.querySelector('[data-a=cancel]').addEventListener('click', close);
      modal.querySelector('[data-a=confirm]').addEventListener('click', () => {
        const included = new Set(alwaysIncludeKeys);
        modal.querySelectorAll('.review-checkbox:checked').forEach(cb => included.add(cb.dataset.key));
        finalizeShoppingList(groups, included);
        close();
      });
    },
  });
}

function renderShoppingTab() {
  const content = document.getElementById('shopping-content');
  const connected = isKrogerConnected();
  const settings = getSettings();
  content.innerHTML = `
    <div class="card">
      <div class="field-row" style="align-items:flex-end">
        <div class="field flex-1"><label>Add item</label><input type="text" id="manual-item-name" placeholder="e.g. paper towels"></div>
        <button class="btn btn-outline" id="voice-add-shop-btn" style="margin-bottom:12px" title="Add by voice">🎤</button>
        <button class="btn btn-primary" id="manual-add-btn" style="margin-bottom:12px">Add</button>
      </div>
    </div>
    <div class="btn-row" style="margin-bottom:8px">
      <button class="btn btn-outline btn-sm" id="clear-checked-btn">Clear Checked</button>
      <button class="btn btn-outline btn-sm" id="share-list-btn">Share</button>
      <button class="btn btn-outline btn-sm flex-1" id="estimate-cost-btn">Estimate Cost</button>
    </div>
    <div id="estimate-summary"></div>
    <button class="btn btn-primary btn-block" id="send-kroger-btn" style="margin-bottom:12px">Send to Kroger Cart</button>
    <div class="kroger-status ${connected ? 'connected' : 'disconnected'}">${connected ? '● Kroger account connected' : '○ Kroger not connected — set up in Settings.'}</div>
    <div id="shopping-list"></div>
  `;
  const listEl = content.querySelector('#shopping-list');
  const summaryEl = content.querySelector('#estimate-summary');

  function drawSummary(uncheckedForSummary) {
    if (!connected || !settings.krogerLocationId || !uncheckedForSummary.length) { summaryEl.innerHTML = ''; return; }
    const summary = computeEstimateSummary(uncheckedForSummary, settings.krogerLocationId);
    if (!summary) { summaryEl.innerHTML = ''; return; }
    summaryEl.innerHTML = `
      <div class="card" style="margin-bottom:8px">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <span class="text-dim text-small">Estimated total (${summary.pricedCount}/${summary.totalCount} priced)</span>
          <span style="font-size:20px;font-weight:700;color:var(--accent)">$${summary.total.toFixed(2)}</span>
        </div>
        <div class="text-dim text-small mt-8">Based on the top match per item — actual picks/prices confirmed when you send to cart.</div>
      </div>`;
  }

  function toggleAt(idx) { const all = getShopping(); all[idx].checked = !all[idx].checked; setShopping(all); draw(); drawSummary(getShopping().filter(i => !i.checked)); }
  function removeAt(idx) { const all = getShopping(); all.splice(idx, 1); setShopping(all); draw(); drawSummary(getShopping().filter(i => !i.checked)); }

  function draw() {
    const current = getShopping();
    if (!current.length) {
      listEl.innerHTML = `<div class="empty-state"><div class="big">🛒</div>List is empty.<br>Generate one from your weekly plan or add items manually.</div>`;
      summaryEl.innerHTML = '';
      return;
    }
    const unchecked = current.filter(i => !i.checked);
    const checked = current.filter(i => i.checked);
    const estimate = (connected && settings.krogerLocationId) ? computeEstimateSummary(unchecked, settings.krogerLocationId) : null;
    const row = item => {
      const idx = current.indexOf(item);
      const price = estimate?.priceByName.get(normalizeIngredientName(item.ingredientName));
      const aisle = resolveAisle(item.ingredientName);
      return `
      <div class="shop-row-wrap">
        <div class="shop-row-actions">
          <div class="swipe-action check-action">${svgI('check', 18, '#fff')}</div>
          <div class="swipe-action delete-action">${svgI('x', 18, '#fff')}</div>
        </div>
        <div class="shop-row ${item.checked ? 'checked' : ''}" data-idx="${idx}">
          <div class="checkbox" data-toggle>${item.checked ? svgI('check', 13, '#0f1117') : ''}</div>
          <div class="item-qty">${escapeHtml(item.quantity || '')}</div>
          <div class="item-main">
            <div class="item-name">${escapeHtml(item.ingredientName)} ${item.pantryFlag === 'low' ? '<span class="badge badge-amber">low</span>' : ''}</div>
            <div class="item-aisle-tag" data-aisle data-name="${escapeHtml(item.ingredientName)}" data-aisle-val="${aisle}">${AISLE_LABELS[aisle]}</div>
          </div>
          ${price !== undefined ? `<span class="badge badge-green">$${price.toFixed(2)}</span>` : ''}
          <button class="remove-row-btn" data-remove>&times;</button>
        </div>
      </div>`;
    };
    function aisleGroupsHtml(items) {
      const buckets = new Map();
      items.forEach(item => {
        const aisle = resolveAisle(item.ingredientName);
        if (!buckets.has(aisle)) buckets.set(aisle, []);
        buckets.get(aisle).push(item);
      });
      return AISLE_ORDER.filter(a => buckets.has(a)).map(aisle =>
        `<div class="aisle-title">${AISLE_LABELS[aisle]}</div><div class="card">${buckets.get(aisle).map(row).join('')}</div>`
      ).join('');
    }
    listEl.innerHTML = `
      ${unchecked.length ? `<div class="shop-group-title">To Get (${unchecked.length})</div>${aisleGroupsHtml(unchecked)}` : ''}
      ${checked.length ? `<div class="shop-group-title">Checked (${checked.length})</div><div class="card">${checked.map(row).join('')}</div>` : ''}
    `;
    listEl.querySelectorAll('.shop-row').forEach(rowEl => {
      const idx = Number(rowEl.dataset.idx);
      rowEl.querySelector('[data-toggle]').addEventListener('click', () => toggleAt(idx));
      rowEl.querySelector('[data-remove]').addEventListener('click', () => removeAt(idx));
      attachSwipeActions(rowEl, { onCheck: () => toggleAt(idx), onDelete: () => removeAt(idx) });
    });
    listEl.querySelectorAll('[data-aisle]').forEach(tagEl => {
      tagEl.addEventListener('click', () => openAislePicker(tagEl.dataset.name, tagEl.dataset.aisleVal, () => { draw(); }));
    });
    drawSummary(unchecked);
  }

  content.querySelector('#manual-add-btn').addEventListener('click', () => {
    const input = content.querySelector('#manual-item-name');
    const name = input.value.trim();
    if (!name) return;
    const all = getShopping(); all.push({ ingredientName: name, quantity: '', unit: '', checked: false, source: 'manual', addedAt: new Date().toISOString() }); setShopping(all);
    input.value = ''; draw();
  });
  content.querySelector('#manual-item-name').addEventListener('keydown', e => { if (e.key === 'Enter') content.querySelector('#manual-add-btn').click(); });
  content.querySelector('#voice-add-shop-btn').addEventListener('click', () => {
    openVoiceInput(items => {
      if (!items.length) return;
      const all = getShopping();
      items.forEach(name => all.push({ ingredientName: name, quantity: '', unit: '', checked: false, source: 'manual', addedAt: new Date().toISOString() }));
      setShopping(all);
      draw();
      drawSummary(getShopping().filter(i => !i.checked));
      toast(`Added ${items.length} item${items.length > 1 ? 's' : ''}.`, 'success');
    });
  });
  content.querySelector('#clear-checked-btn').addEventListener('click', async () => {
    if (await confirmDialog('Remove all checked items?')) { setShopping(getShopping().filter(i => !i.checked)); draw(); }
  });
  content.querySelector('#estimate-cost-btn').addEventListener('click', estimateShoppingCost);
  content.querySelector('#send-kroger-btn').addEventListener('click', openKrogerReview);
  content.querySelector('#share-list-btn').addEventListener('click', shareShoppingList);
  draw();
}

// Swipe-left-to-delete / swipe-right-to-check on a shopping row. A full
// swipe past the threshold commits immediately on release (the background
// icon is feedback during the drag, not a separate tap target); a partial
// swipe just springs back.
function attachSwipeActions(rowEl, { onCheck, onDelete }) {
  const THRESH = 64;
  let startX = 0, startY = 0, dx = 0, dragging = false, decided = false;
  rowEl.addEventListener('touchstart', e => {
    const t = e.touches[0];
    startX = t.clientX; startY = t.clientY; dx = 0; dragging = true; decided = false;
    rowEl.style.transition = 'none';
  }, { passive: true });
  rowEl.addEventListener('touchmove', e => {
    if (!dragging) return;
    const t = e.touches[0];
    const diffX = t.clientX - startX, diffY = t.clientY - startY;
    if (!decided) {
      if (Math.abs(diffX) < 6 && Math.abs(diffY) < 6) return;
      decided = true;
      if (Math.abs(diffY) > Math.abs(diffX)) { dragging = false; return; }
    }
    dx = Math.max(-96, Math.min(96, diffX));
    rowEl.style.transform = `translateX(${dx}px)`;
  }, { passive: true });
  rowEl.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    rowEl.style.transition = 'transform .18s ease';
    if (dx <= -THRESH) { onDelete(); return; }
    if (dx >= THRESH) { onCheck(); return; }
    rowEl.style.transform = 'translateX(0)';
  });
}

function openAislePicker(name, currentAisle, onDone) {
  openModal(`
    <h3>Aisle for "${escapeHtml(name)}"</h3>
    <p class="text-dim text-small" style="margin-bottom:10px">Remembered for this item from now on.</p>
    <div class="aisle-picker-grid">
      ${AISLE_ORDER.map(a => `<button class="aisle-pick-btn ${a === currentAisle ? 'active' : ''}" data-a="${a}">${AISLE_LABELS[a]}</button>`).join('')}
    </div>
  `, {
    onMount(modal, close) {
      modal.querySelectorAll('.aisle-pick-btn').forEach(btn => {
        btn.addEventListener('click', () => { setIngredientAisle(name, btn.dataset.a); close(); onDone(); });
      });
    },
  });
}

async function shareShoppingList() {
  const unchecked = getShopping().filter(i => !i.checked);
  if (!unchecked.length) { toast('Nothing to share — your To Get list is empty.', 'error'); return; }
  const buckets = new Map();
  unchecked.forEach(item => {
    const aisle = resolveAisle(item.ingredientName);
    if (!buckets.has(aisle)) buckets.set(aisle, []);
    buckets.get(aisle).push(item);
  });
  const lines = ['Shopping List:'];
  AISLE_ORDER.filter(a => buckets.has(a)).forEach(aisle => {
    lines.push('', AISLE_LABELS[aisle]);
    buckets.get(aisle).forEach(i => lines.push(`- ${i.quantity ? i.quantity + ' ' : ''}${i.ingredientName}`));
  });
  const text = lines.join('\n');
  if (navigator.share) {
    try { await navigator.share({ title: 'Shopping List', text }); } catch { /* user cancelled */ }
    return;
  }
  try { await navigator.clipboard.writeText(text); toast('List copied to clipboard', 'success'); }
  catch { toast('Could not share or copy the list.', 'error'); }
}

// ── KROGER (OAuth2 + PKCE, Product Compact API, Cart API) ──────────────────
// The client secret never touches this file — it lives only in
// netlify/functions/kroger-token.js. This module handles the public half of
// PKCE, token storage/refresh, and calls to Kroger's APIs via a thin proxy
// function (needed because Kroger's API sends no CORS headers for browsers).

function base64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function randomString(len = 64) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return base64url(bytes).slice(0, len);
}
async function sha256(str) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)); }

async function getKrogerConfig() {
  const res = await fetch('/api/kroger-config');
  if (!res.ok) throw new Error('Kroger is not configured on the server (missing env vars).');
  return res.json();
}

async function startKrogerAuth() {
  const config = await getKrogerConfig();
  const verifier = randomString(64);
  const state = randomString(24);
  const challenge = base64url(await sha256(verifier));
  sessionStorage.setItem('kroger_pkce_verifier', verifier);
  sessionStorage.setItem('kroger_pkce_state', state);
  const redirectUri = config.redirectUri || `${location.origin}${location.pathname}`;
  const url = new URL('https://api.kroger.com/v1/connect/oauth2/authorize');
  url.searchParams.set('client_id', config.clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'cart.basic:write product.compact');
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  location.href = url.toString();
}

async function handleKrogerOAuthRedirect(params) {
  if (params.has('error')) return { ok: false, error: params.get('error_description') || params.get('error') };
  const code = params.get('code'), state = params.get('state');
  const expectedState = sessionStorage.getItem('kroger_pkce_state');
  const verifier = sessionStorage.getItem('kroger_pkce_verifier');
  sessionStorage.removeItem('kroger_pkce_state');
  sessionStorage.removeItem('kroger_pkce_verifier');
  if (!code || !verifier || state !== expectedState) return { ok: false, error: 'Invalid OAuth state — please try connecting again.' };
  try {
    const config = await getKrogerConfig();
    const redirectUri = config.redirectUri || `${location.origin}${location.pathname}`;
    const res = await fetch('/api/kroger-token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ grantType: 'authorization_code', code, codeVerifier: verifier, redirectUri }) });
    if (!res.ok) { const body = await res.json().catch(() => ({})); return { ok: false, error: body.error || `Token exchange failed (${res.status})` }; }
    const tokens = await res.json();
    setKrogerTokens({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token, expiresAt: Date.now() + (tokens.expires_in - 30) * 1000, scope: tokens.scope });
    return { ok: true };
  } catch (err) { return { ok: false, error: err.message }; }
}

function isKrogerConnected() { return !!getKrogerTokens()?.refreshToken; }
function disconnectKroger() { clearKrogerTokens(); }

async function refreshKrogerUserToken() {
  const tokens = getKrogerTokens();
  if (!tokens?.refreshToken) return null;
  const res = await fetch('/api/kroger-token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ grantType: 'refresh_token', refreshToken: tokens.refreshToken }) });
  if (!res.ok) { clearKrogerTokens(); throw new Error('Kroger session expired — please reconnect your account in Settings.'); }
  const fresh = await res.json();
  const updated = { accessToken: fresh.access_token, refreshToken: fresh.refresh_token || tokens.refreshToken, expiresAt: Date.now() + (fresh.expires_in - 30) * 1000, scope: fresh.scope };
  setKrogerTokens(updated);
  return updated.accessToken;
}
async function getKrogerUserAccessToken() {
  const tokens = getKrogerTokens();
  if (!tokens) throw new Error('Kroger account not connected. Connect it in Settings first.');
  if (tokens.expiresAt > Date.now()) return tokens.accessToken;
  return refreshKrogerUserToken();
}
async function getKrogerAppAccessToken() {
  const cached = getKrogerAppToken();
  if (cached && cached.expiresAt > Date.now()) return cached.accessToken;
  const res = await fetch('/api/kroger-token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ grantType: 'client_credentials' }) });
  if (!res.ok) throw new Error('Could not get a Kroger app token — check server-side Kroger credentials.');
  const tokens = await res.json();
  const record = { accessToken: tokens.access_token, expiresAt: Date.now() + (tokens.expires_in - 30) * 1000 };
  setKrogerAppToken(record);
  return record.accessToken;
}
async function krogerProxy(token, method, path, query, body) {
  const res = await fetch('/api/kroger-proxy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, method, path, query: query || {}, body }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Kroger request failed (${res.status})`);
  return data;
}
async function searchKrogerLocations(zipCode) {
  const token = await getKrogerAppAccessToken();
  const data = await krogerProxy(token, 'GET', '/v1/locations', { 'filter.zipCode.near': zipCode, 'filter.limit': 10 });
  return data.data || [];
}
async function searchKrogerProducts(term, locationId) {
  const token = await getKrogerAppAccessToken();
  const data = await krogerProxy(token, 'GET', '/v1/products', { 'filter.term': term, 'filter.locationId': locationId, 'filter.limit': 5 });
  return data.data || [];
}
async function addItemsToKrogerCart(items) {
  const token = await getKrogerUserAccessToken();
  // Kroger's cart/add returns 200/204 even when it silently drops an item
  // that isn't valid at your account's currently-active store (that store is
  // separate from whatever location we searched products under — Kroger's
  // API has no endpoint for us to set it). Log the raw response so it's at
  // least inspectable if something goes missing.
  const data = await krogerProxy(token, 'PUT', '/v1/cart/add', undefined, { items: items.map(i => ({ upc: i.upc, quantity: i.quantity || 1, modality: 'PICKUP' })) });
  console.log('Kroger cart/add response:', data);
  return true;
}

function productPriceValue(product) {
  const price = product.items?.[0]?.price;
  if (!price) return null;
  const amount = price.promo || price.regular;
  return amount ? Number(amount) : null;
}
function productPrice(product) {
  const amount = productPriceValue(product);
  return amount === null ? '' : `$${amount.toFixed(2)}`;
}

// Shared by the cost-estimate button and the Send-to-Cart review — both need
// the same "search Kroger for each unchecked item" step, so cache the result
// keyed by exactly which items + which store it covers, and skip re-querying
// Kroger a second time if nothing relevant changed in between.
let lastKrogerMatchCache = null;

function shoppingMatchKey(items, locationId) {
  return locationId + '|' + items.map(i => normalizeIngredientName(i.ingredientName)).sort().join(',');
}

async function matchShoppingItemsToKrogerProducts(items, locationId, { useCache = true } = {}) {
  const key = shoppingMatchKey(items, locationId);
  if (useCache && lastKrogerMatchCache && lastKrogerMatchCache.key === key) return lastKrogerMatchCache.results;
  const results = await Promise.all(items.map(async item => {
    try { return { item, matches: await searchKrogerProducts(cleanIngredientSearchTerm(item.ingredientName), locationId), error: null }; }
    catch (err) { return { item, matches: [], error: err.message }; }
  }));
  lastKrogerMatchCache = { key, results };
  return results;
}

async function estimateShoppingCost() {
  if (!isKrogerConnected()) { toast('Connect your Kroger account in Settings first.', 'error'); return; }
  const settings = getSettings();
  if (!settings.krogerLocationId) { toast('Pick a Kroger store in Settings first.', 'error'); return; }
  const items = getShopping().filter(i => !i.checked);
  if (!items.length) { toast('Nothing to estimate — everything is checked off.', 'error'); return; }

  const btn = document.getElementById('estimate-cost-btn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Estimating...'; }
  try {
    await matchShoppingItemsToKrogerProducts(items, settings.krogerLocationId, { useCache: false });
    renderShoppingTab();
  } catch (err) {
    toast(err.message || 'Price lookup failed.', 'error');
    if (btn) { btn.disabled = false; btn.textContent = 'Estimate Cost'; }
  }
}

function computeEstimateSummary(items, locationId) {
  const key = shoppingMatchKey(items, locationId);
  if (!lastKrogerMatchCache || lastKrogerMatchCache.key !== key) return null;
  let total = 0, pricedCount = 0;
  const priceByName = new Map();
  lastKrogerMatchCache.results.forEach(r => {
    const price = r.matches[0] ? productPriceValue(r.matches[0]) : null;
    if (price !== null) { total += price; pricedCount++; priceByName.set(normalizeIngredientName(r.item.ingredientName), price); }
  });
  return { total, pricedCount, totalCount: items.length, priceByName };
}

async function openKrogerReview() {
  if (!isKrogerConnected()) { toast('Connect your Kroger account in Settings first.', 'error'); return; }
  const settings = getSettings();
  if (!settings.krogerLocationId) { toast('Pick a Kroger store in Settings first.', 'error'); return; }
  const items = getShopping().filter(i => !i.checked);
  if (!items.length) { toast('Nothing to send — everything is checked off.', 'error'); return; }

  const closeLoading = openModal(`<h3>Matching items...</h3><div style="text-align:center;padding:20px"><span class="spinner"></span></div>`);
  let results;
  try {
    results = await matchShoppingItemsToKrogerProducts(items, settings.krogerLocationId);
  } catch (err) { closeLoading(); toast(err.message || 'Product search failed.', 'error'); return; }
  closeLoading();

  const selections = new Map();
  results.forEach(r => selections.set(r.item.ingredientName, r.matches[0]?.upc || null));
  const bodyHtml = results.map(r => `
    <div class="card" data-item="${escapeHtml(r.item.ingredientName)}">
      <div style="font-weight:700;margin-bottom:6px">${escapeHtml(r.item.ingredientName)} <span class="text-dim text-small">${escapeHtml(r.item.quantity || '')}</span></div>
      ${r.error ? `<div class="text-small" style="color:var(--red)">${escapeHtml(r.error)}</div>` : ''}
      ${!r.error && !r.matches.length ? '<div class="text-dim text-small">No matches found — will be skipped.</div>' : ''}
      ${r.matches.map((p, i) => `
        <div class="match-option ${i === 0 ? 'selected' : ''}" data-upc="${escapeHtml(p.upc)}">
          <img src="${escapeHtml(p.images?.[0]?.sizes?.find(s => s.size === 'small')?.url || p.images?.[0]?.sizes?.[0]?.url || '')}" onerror="this.style.visibility='hidden'">
          <div class="info"><div class="desc">${escapeHtml(p.description || '')}</div><div class="price">${escapeHtml(productPrice(p))}</div></div>
        </div>`).join('')}
      ${r.matches.length ? '<button class="btn btn-ghost btn-sm mt-8" data-skip>Skip this item</button>' : ''}
    </div>`).join('');

  openModal(`
    <h3>Confirm Kroger Matches</h3>
    <p class="text-dim text-small" style="margin-bottom:10px">Items get added to whatever store is currently active on your Kroger account — if something doesn't show up in your cart, check that it matches the store selected in Settings (<strong>${escapeHtml(settings.krogerLocationLabel || settings.krogerLocationId)}</strong>).</p>
    ${bodyHtml}
    <div class="btn-row mt-8"><button class="btn btn-outline flex-1" data-a="cancel">Cancel</button><button class="btn btn-primary flex-1" data-a="confirm">Add to Cart</button></div>
  `, {
    onMount(modal, close) {
      modal.querySelectorAll('[data-item]').forEach(card => {
        const name = card.dataset.item;
        card.querySelectorAll('.match-option').forEach(opt => opt.addEventListener('click', () => {
          card.querySelectorAll('.match-option').forEach(o => o.classList.remove('selected'));
          opt.classList.add('selected'); selections.set(name, opt.dataset.upc);
        }));
        card.querySelector('[data-skip]')?.addEventListener('click', () => { card.querySelectorAll('.match-option').forEach(o => o.classList.remove('selected')); selections.set(name, null); });
      });
      modal.querySelector('[data-a=cancel]').addEventListener('click', close);
      modal.querySelector('[data-a=confirm]').addEventListener('click', async () => {
        const toAdd = Array.from(selections.values()).filter(Boolean).map(upc => ({ upc, quantity: 1 }));
        if (!toAdd.length) { toast('No items selected.', 'error'); return; }
        try {
          await addItemsToKrogerCart(toAdd);
          toast(`Sent ${toAdd.length} item${toAdd.length === 1 ? '' : 's'} to Kroger — double check your cart, since Kroger fulfills to whichever store is active on your account.`, 'success');
          close();
        } catch (err) { toast(err.message || 'Failed to add to cart.', 'error'); }
      });
    },
  });
}

// ── SYNC (loose cross-device account) ───────────────────────────────────────
// No passwords, no real user identity — a user-chosen "sync code" maps to
// one JSON blob (via netlify/functions/sync.js + Netlify Blobs) holding
// recipes/pantry/meal plan/shopping list/settings. Whoever has the code can
// read or overwrite that blob; that's the accepted tradeoff for skipping
// real accounts. Kroger tokens are never included in what's synced.
const getSyncCode = () => ls.get('mealplanner_sync_code') || '';
const getSyncMeta = () => ls.get('mealplanner_sync_meta') || {};
function setSyncCode(code) { localStorage.setItem('mealplanner_sync_code', JSON.stringify(code)); }
function clearSyncCode() { localStorage.removeItem('mealplanner_sync_code'); localStorage.removeItem('mealplanner_sync_meta'); }
function setSyncMeta(meta) { localStorage.setItem('mealplanner_sync_meta', JSON.stringify({ ...getSyncMeta(), ...meta })); }

function buildSyncPayload() {
  return {
    recipes: getRecipes(), pantry: getPantry(), mealPlan: getMealPlan(),
    shoppingList: getShopping(), settings: getSettings(),
    updatedAt: new Date().toISOString(),
  };
}

function applySyncPayload(data) {
  suppressSyncPush = true;
  try {
    if (data.recipes !== undefined) setRecipes(data.recipes);
    if (data.pantry !== undefined) setPantry(data.pantry);
    if (data.mealPlan !== undefined) setMealPlan(data.mealPlan);
    if (data.shoppingList !== undefined) setShopping(data.shoppingList);
    if (data.settings !== undefined) setSettings(data.settings);
  } finally {
    suppressSyncPush = false;
  }
  syncDirty = false; // just accepted the remote snapshot as current truth
}

async function pushSyncData() {
  const code = getSyncCode();
  if (!code) return;
  const payload = buildSyncPayload();
  const res = await fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, data: payload }) });
  if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.error || `Sync push failed (${res.status})`); }
  syncDirty = false;
  setSyncMeta({ lastSyncedAt: payload.updatedAt, lastError: null });
}

let syncPushTimer = null;
function scheduleSyncPush() {
  if (!getSyncCode()) return;
  clearTimeout(syncPushTimer);
  syncPushTimer = setTimeout(() => {
    pushSyncData().catch(err => { console.warn('sync push failed', err); setSyncMeta({ lastError: err.message }); });
  }, 1500);
}

async function pullSyncData() {
  const code = getSyncCode();
  if (!code) return { pulled: false };
  const res = await fetch('/api/sync?code=' + encodeURIComponent(code));
  if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.error || `Sync pull failed (${res.status})`); }
  const { data } = await res.json();
  if (!data) { await pushSyncData(); return { pulled: false, initialized: true }; }
  applySyncPayload(data);
  setSyncMeta({ lastSyncedAt: data.updatedAt, lastError: null });
  return { pulled: true };
}

function normalizeSyncCode(raw) {
  return String(raw || '').trim().toLowerCase().replace(/\s+/g, '-');
}

// ── Push notifications ───────────────────────────────────────────────────────
// Reminder preferences are synced (shared across the household's devices);
// whether THIS device has an active subscription is per-device, so it's a
// plain localStorage flag, not a synced key.
const getPushPrefs = () => ls.get('mealplanner_pushPrefs') || {};
const setPushPrefs = v => ls.set('mealplanner_pushPrefs', v);
// Public VAPID key — safe to ship in client code; only the matching private
// key (server-side env var, used by push-send.js) can sign actual sends.
const VAPID_PUBLIC_KEY = 'BGWzgReMWN_VWUIb7wNz4BmpWpYw9eDxt0WNmZcXTwOGHOqoQUYLWAAjdwGEIJk8uOq80lQHgeSLQYCp85zNROU';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
}
function hourOptions(selected) {
  return Array.from({ length: 24 }, (_, h) => {
    const label = new Date(2000, 0, 1, h).toLocaleTimeString([], { hour: 'numeric', hour12: true });
    return `<option value="${h}" ${h === selected ? 'selected' : ''}>${label}</option>`;
  }).join('');
}
function dayOptions(selected) {
  return DOW_LABELS.map((d, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${d}</option>`).join('');
}
async function subscribeToPush(prefs) {
  const reg = await navigator.serviceWorker.ready;
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Notification permission denied.');
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) });
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const res = await fetch('/api/push-subscribe', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: getSyncCode(), subscription: sub.toJSON(), prefs, timezone }),
  });
  if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.error || 'Could not save subscription.'); }
  localStorage.setItem('mealplanner_push_enabled_device', 'true');
}
async function unsubscribeFromPush() {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    await fetch('/api/push-subscribe', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: getSyncCode(), endpoint: sub.endpoint }) }).catch(() => {});
    await sub.unsubscribe();
  }
  localStorage.removeItem('mealplanner_push_enabled_device');
}

// ── SETTINGS ────────────────────────────────────────────────────────────────
function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function renderSettingsTab() {
  const content = document.getElementById('settings-content');
  const settings = getSettings();
  const connected = isKrogerConnected();
  const syncCode = getSyncCode();
  const syncMeta = getSyncMeta();
  const syncStatusText = syncMeta.lastError
    ? `⚠ Last sync failed: ${syncMeta.lastError}`
    : syncMeta.lastSyncedAt
      ? `Last synced ${formatRelativeTime(syncMeta.lastSyncedAt)}`
      : 'Not synced yet.';
  const pushSupported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const pushEnabledHere = localStorage.getItem('mealplanner_push_enabled_device') === 'true';
  const pushPrefs = getPushPrefs();

  content.innerHTML = `
    <div class="card">
      <h2>Meal Slots</h2>
      <p class="text-dim text-small" style="margin-bottom:10px">Comma separated, in order shown on the weekly plan.</p>
      <div class="field"><input type="text" id="meal-slots-input" value="${escapeHtml(settings.mealSlots.join(', '))}"></div>
      <button class="btn btn-outline btn-sm" id="save-slots-btn">Save</button>
    </div>

    <div class="card">
      <h2>Recurring Meals</h2>
      <p class="text-dim text-small" style="margin-bottom:10px">Set a recipe to auto-suggest on a given day of the week (like "Taco Tuesday") — it shows up as a one-tap suggestion on empty slots in the Week view.</p>
      <div id="meal-templates-list"></div>
      <button class="btn btn-outline btn-sm mt-8" id="add-template-btn">+ Add Recurring Meal</button>
    </div>

    <div class="card">
      <h2>Kroger Integration</h2>
      <div class="kroger-status ${connected ? 'connected' : 'disconnected'}">${connected ? '● Connected' : '○ Not connected'}</div>
      ${connected ? '<button class="btn btn-danger btn-sm" id="kroger-disconnect-btn">Disconnect</button>' : '<button class="btn btn-primary btn-sm" id="kroger-connect-btn">Connect Kroger Account</button>'}
      <div class="field mt-8">
        <label>Store (search by ZIP)</label>
        <div class="field-row"><input type="text" id="zip-input" placeholder="ZIP code" style="flex:1"><button class="btn btn-outline btn-sm" id="zip-search-btn">Search</button></div>
      </div>
      <div id="location-results"></div>
      <div id="current-location" class="text-small mt-8">${settings.krogerLocationLabel ? `Selected store: <strong>${escapeHtml(settings.krogerLocationLabel)}</strong>` : '<span class="text-dim">No store selected.</span>'}</div>
      <p class="text-dim text-small mt-8">This store is only used to look up products/prices. Kroger actually adds cart items to whichever store is currently active on your Kroger account — make sure that matches, in the Kroger app or kroger.com, or items may not show up after "Send to Kroger Cart."</p>
    </div>

    <div class="card">
      <h2>Sync Across Devices</h2>
      <p class="text-dim text-small" style="margin-bottom:10px">Enter the same code on another device (phone, laptop) to share your recipes, pantry, plan, and shopping list. This isn't a password — anyone with the code can read or overwrite that data, so it's meant for your own devices only, not real account security.</p>
      ${syncCode ? `
        <div class="kroger-status connected">● Syncing as "<strong>${escapeHtml(syncCode)}</strong>"</div>
        <div id="sync-status" class="text-dim text-small mt-8">${escapeHtml(syncStatusText)}</div>
        <div class="btn-row mt-8">
          <button class="btn btn-outline btn-sm" id="sync-now-btn">Sync Now</button>
          <button class="btn btn-danger btn-sm" id="sync-stop-btn">Stop Syncing</button>
        </div>
      ` : `
        <div class="field"><label>Sync Code</label><input type="text" id="sync-code-input" placeholder="e.g. my-kitchen-2026"></div>
        <button class="btn btn-primary btn-sm" id="sync-start-btn">Start Syncing</button>
      `}
    </div>

    <div class="card">
      <h2>Push Notifications</h2>
      ${!syncCode
        ? '<p class="text-dim text-small">Turn on Sync above first — reminders read your plan and shopping list from there.</p>'
        : !pushSupported
          ? '<p class="text-dim text-small">Not supported in this browser.</p>'
          : `
            <p class="text-dim text-small" style="margin-bottom:10px">Enable on each device you want notified.</p>
            <label class="text-small" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
              <input type="checkbox" id="dinner-reminder-enabled" ${pushPrefs.dinnerReminder?.enabled ? 'checked' : ''}>
              Remind me about tonight's dinner at
              <select id="dinner-reminder-hour">${hourOptions(pushPrefs.dinnerReminder?.hour ?? 16)}</select>
            </label>
            <label class="text-small" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
              <input type="checkbox" id="shopping-reminder-enabled" ${pushPrefs.shoppingReminder?.enabled ? 'checked' : ''}>
              Remind me to shop on
              <select id="shopping-reminder-day">${dayOptions(pushPrefs.shoppingReminder?.dayOfWeek ?? 6)}</select>
              at
              <select id="shopping-reminder-hour">${hourOptions(pushPrefs.shoppingReminder?.hour ?? 10)}</select>
            </label>
            <div class="btn-row">
              <button class="btn btn-primary btn-sm" id="save-push-prefs-btn">${pushEnabledHere ? 'Save' : 'Enable Notifications'}</button>
              ${pushEnabledHere ? '<button class="btn btn-outline btn-sm" id="disable-push-btn">Turn Off On This Device</button>' : ''}
            </div>
          `}
    </div>

    <div class="card">
      <h2>Backup</h2>
      <p class="text-dim text-small" style="margin-bottom:10px">All data lives in this browser's local storage. Export a backup occasionally, or move data to another device.</p>
      <div class="btn-row">
        <button class="btn btn-outline btn-sm" id="export-btn">Export JSON</button>
        <label class="btn btn-outline btn-sm" style="cursor:pointer">Import JSON<input type="file" id="import-input" accept="application/json" style="display:none"></label>
      </div>
    </div>

    <div class="card">
      <h2>Danger Zone</h2>
      <button class="btn btn-danger btn-sm" id="wipe-btn">Erase All Data</button>
    </div>
  `;

  content.querySelector('#save-slots-btn').addEventListener('click', () => {
    const slots = content.querySelector('#meal-slots-input').value.split(',').map(s => s.trim()).filter(Boolean);
    if (!slots.length) { toast('Enter at least one meal slot.', 'error'); return; }
    setSettings({ ...getSettings(), mealSlots: slots });
    toast('Saved.', 'success');
  });

  function drawTemplates() {
    const templates = getMealTemplates();
    const recipesById = Object.fromEntries(getRecipes().map(r => [r.id, r]));
    const listEl = content.querySelector('#meal-templates-list');
    if (!templates.length) { listEl.innerHTML = '<p class="text-dim text-small">None yet.</p>'; return; }
    listEl.innerHTML = templates.map(t => `
      <div class="pantry-row" data-id="${t.id}">
        <div class="name">${DOW_LABELS[t.dayOfWeek]} · ${escapeHtml(t.mealSlot)} · ${escapeHtml(recipesById[t.recipeId]?.title || '(deleted recipe)')}</div>
        <button class="remove-row-btn" data-remove-template>&times;</button>
      </div>`).join('');
    listEl.querySelectorAll('[data-remove-template]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.closest('[data-id]').dataset.id;
        setMealTemplates(getMealTemplates().filter(t => t.id !== id));
        drawTemplates();
      });
    });
  }
  drawTemplates();

  content.querySelector('#add-template-btn').addEventListener('click', () => {
    const settingsNow = getSettings();
    openModal(`
      <h3>Add Recurring Meal</h3>
      <div class="field"><label>Day of week</label><select id="tpl-day">${DOW_LABELS.map((d, i) => `<option value="${i}">${d}</option>`).join('')}</select></div>
      <div class="field mt-8"><label>Meal</label><select id="tpl-slot">${settingsNow.mealSlots.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}</select></div>
      <button class="btn btn-primary btn-block mt-8" data-a="pick-recipe">Choose Recipe...</button>
    `, {
      onMount(modal, close) {
        modal.querySelector('[data-a=pick-recipe]').addEventListener('click', () => {
          const dayOfWeek = Number(modal.querySelector('#tpl-day').value);
          const mealSlot = modal.querySelector('#tpl-slot').value;
          close();
          pickRecipeModal(recipeId => {
            const templates = getMealTemplates();
            templates.push({ id: uuid(), dayOfWeek, mealSlot, recipeId });
            setMealTemplates(templates);
            drawTemplates();
            toast('Recurring meal added.', 'success');
          });
        });
      },
    });
  });

  if (connected) {
    content.querySelector('#kroger-disconnect-btn').addEventListener('click', async () => {
      if (await confirmDialog('Disconnect your Kroger account? You can reconnect anytime.')) { disconnectKroger(); toast('Disconnected.'); renderSettingsTab(); }
    });
  } else {
    content.querySelector('#kroger-connect-btn').addEventListener('click', async () => {
      try { await startKrogerAuth(); } catch (err) { toast(err.message || 'Could not start Kroger connection.', 'error'); }
    });
  }

  content.querySelector('#zip-search-btn').addEventListener('click', async () => {
    const zip = content.querySelector('#zip-input').value.trim();
    if (!zip) return;
    const resultsEl = content.querySelector('#location-results');
    resultsEl.innerHTML = `<div class="text-dim text-small mt-8"><span class="spinner"></span> Searching...</div>`;
    try {
      const locations = await searchKrogerLocations(zip);
      if (!locations.length) { resultsEl.innerHTML = '<p class="text-dim text-small mt-8">No stores found near that ZIP.</p>'; return; }
      resultsEl.innerHTML = `<div class="card mt-8">${locations.map(loc => `
        <div class="pantry-row" data-id="${escapeHtml(loc.locationId)}" data-label="${escapeHtml(`${loc.chain || ''} ${loc.address?.addressLine1 || ''}`)}" style="cursor:pointer">
          <div class="name">${escapeHtml(loc.chain || loc.name || 'Kroger')}<br><span class="text-dim text-small">${escapeHtml(loc.address?.addressLine1 || '')}, ${escapeHtml(loc.address?.city || '')}</span></div>
        </div>`).join('')}</div>`;
      resultsEl.querySelectorAll('[data-id]').forEach(el => el.addEventListener('click', () => {
        setSettings({ ...getSettings(), krogerLocationId: el.dataset.id, krogerLocationLabel: el.dataset.label });
        toast('Store selected.', 'success');
        renderSettingsTab();
      }));
    } catch (err) { resultsEl.innerHTML = `<p class="text-small mt-8" style="color:var(--red)">${escapeHtml(err.message || 'Search failed.')}</p>`; }
  });

  if (syncCode) {
    content.querySelector('#sync-now-btn').addEventListener('click', async () => {
      const btn = content.querySelector('#sync-now-btn');
      btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Syncing...';
      try {
        clearTimeout(syncPushTimer);
        // Only push if this device actually has edits the server hasn't seen —
        // otherwise a no-op push would overwrite genuinely newer data from
        // another device with a stale copy of what's already on the server.
        if (syncDirty) await pushSyncData();
        await pullSyncData();
        toast('Synced.', 'success');
      } catch (err) {
        toast(err.message || 'Sync failed.', 'error');
      }
      renderSettingsTab();
      refreshCurrentTab();
    });
    content.querySelector('#sync-stop-btn').addEventListener('click', async () => {
      if (await confirmDialog('Stop syncing on this device? Your data stays as-is locally, but changes here won\'t be sent anywhere, and you won\'t receive updates from your other devices.')) {
        clearSyncCode();
        renderSettingsTab();
      }
    });
  } else {
    content.querySelector('#sync-start-btn').addEventListener('click', async () => {
      const raw = content.querySelector('#sync-code-input').value;
      const code = normalizeSyncCode(raw);
      if (!/^[a-z0-9_-]{4,64}$/.test(code)) { toast('Use 4-64 letters, numbers, dashes, or underscores.', 'error'); return; }
      const btn = content.querySelector('#sync-start-btn');
      btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Connecting...';
      setSyncCode(code);
      try {
        const result = await pullSyncData();
        toast(result.initialized ? 'Sync started — this device is now the source.' : 'Synced from your other device.', 'success');
      } catch (err) {
        toast(err.message || 'Could not reach sync. You can retry with Sync Now.', 'error');
      }
      renderSettingsTab();
      refreshCurrentTab();
    });
  }

  if (syncCode && pushSupported) {
    content.querySelector('#save-push-prefs-btn').addEventListener('click', async () => {
      const prefs = {
        dinnerReminder: { enabled: content.querySelector('#dinner-reminder-enabled').checked, hour: Number(content.querySelector('#dinner-reminder-hour').value) },
        shoppingReminder: { enabled: content.querySelector('#shopping-reminder-enabled').checked, dayOfWeek: Number(content.querySelector('#shopping-reminder-day').value), hour: Number(content.querySelector('#shopping-reminder-hour').value) },
      };
      setPushPrefs(prefs);
      const btn = content.querySelector('#save-push-prefs-btn');
      btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Saving...';
      try {
        await subscribeToPush(prefs);
        toast('Push notifications saved.', 'success');
      } catch (err) {
        toast(err.message || 'Could not enable notifications.', 'error');
      }
      renderSettingsTab();
    });
    content.querySelector('#disable-push-btn')?.addEventListener('click', async () => {
      await unsubscribeFromPush();
      toast('Turned off on this device.');
      renderSettingsTab();
    });
  }

  content.querySelector('#export-btn').addEventListener('click', () => {
    const data = { recipes: getRecipes(), pantry: getPantry(), mealPlan: getMealPlan(), shoppingList: getShopping(), settings: getSettings(), cookLog: getCookLog(), mealTemplates: getMealTemplates(), collections: getCollections(), aisleMap: getAisleMap(), exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `mealplanner-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
  });

  content.querySelector('#import-input').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    if (!(await confirmDialog('Import will overwrite all current data. Continue?'))) { e.target.value = ''; return; }
    try {
      const data = JSON.parse(await file.text());
      if (data.recipes) setRecipes(data.recipes);
      if (data.pantry) setPantry(data.pantry);
      if (data.mealPlan) setMealPlan(data.mealPlan);
      if (data.shoppingList) setShopping(data.shoppingList);
      if (data.settings) setSettings(data.settings);
      if (data.cookLog) setCookLog(data.cookLog);
      if (data.mealTemplates) setMealTemplates(data.mealTemplates);
      if (data.collections) setCollections(data.collections);
      if (data.aisleMap) ls.set('mealplanner_aisleMap', data.aisleMap);
      toast('Import complete.', 'success');
      renderSettingsTab();
    } catch { toast('Import failed: invalid file.', 'error'); }
  });

  content.querySelector('#wipe-btn').addEventListener('click', async () => {
    if (await confirmDialog('Erase ALL local data (recipes, pantry, plan, shopping list, Kroger connection)? This also stops syncing on this device, so an erase actually sticks. This cannot be undone.')) {
      ['mealplanner_recipes', 'mealplanner_pantry', 'mealplanner_mealplan', 'mealplanner_shopping', 'mealplanner_settings', 'mealplanner_kroger_tokens', 'mealplanner_kroger_app_token', 'mealplanner_sync_code', 'mealplanner_sync_meta']
        .forEach(k => localStorage.removeItem(k));
      toast('All data erased.');
      renderSettingsTab();
    }
  });
}

// ── Theme ───────────────────────────────────────────────────────────────────
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('mealplanner_theme', theme);
  document.querySelectorAll('.theme-toggle').forEach(btn => { btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark'; });
  const statusBarMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (statusBarMeta) statusBarMeta.content = theme === 'dark' ? 'black-translucent' : 'default';
}
function toggleTheme() { applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); }

// ── Init ────────────────────────────────────────────────────────────────────
let deferredInstallPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById('install-btn').style.display = '';
});

async function checkKrogerOAuthRedirect() {
  const params = new URLSearchParams(location.search);
  if (!params.has('code') && !params.has('error')) return;
  const result = await handleKrogerOAuthRedirect(params);
  history.replaceState({}, '', location.pathname);
  toast(result.ok ? 'Kroger account connected.' : `Kroger connect failed: ${result.error}`, result.ok ? 'success' : 'error');
  showTab('settings');
}

document.addEventListener('DOMContentLoaded', async () => {
  applyTheme(localStorage.getItem('mealplanner_theme') || 'light');

  document.querySelectorAll('#sidebar .nav-item[data-tab], #bottom-nav .nav-item[data-tab]').forEach(el => {
    el.addEventListener('click', () => showTab(el.dataset.tab));
  });
  document.getElementById('menu-btn').addEventListener('click', openMenu);
  document.querySelectorAll('.menu-item[data-tab]').forEach(el => el.addEventListener('click', () => showTab(el.dataset.tab)));
  document.getElementById('sidebar-theme-btn').addEventListener('click', toggleTheme);
  document.getElementById('install-btn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('install-btn').style.display = 'none';
  });

  await checkKrogerOAuthRedirect();
  showTab('plan');

  if (getSyncCode()) {
    pullSyncData().then(result => { if (result.pulled) refreshCurrentTab(); })
      .catch(err => { console.warn('initial sync pull failed', err); setSyncMeta({ lastError: err.message }); });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(err => console.warn('sw register failed', err)));
  }

  const offlineBanner = document.getElementById('offline-banner');
  const updateOnlineStatus = () => offlineBanner.classList.toggle('show', !navigator.onLine);
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();
});
