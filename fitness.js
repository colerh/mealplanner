// ── Fitness: workouts, health log, goals, muscle map, leaderboard, wagers ─────

// ── Firebase config ───────────────────────────────────────────────────────────
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCgsme2Umk-NSdTiBJplNeLNH1QD17j7do",
  authDomain: "ironlog-family.firebaseapp.com",
  projectId: "ironlog-family",
  storageBucket: "ironlog-family.firebasestorage.app",
  messagingSenderId: "877808551901",
  appId: "1:877808551901:web:b74e623dc05c32e94bd834",
};

// ── Exercises & muscle data ───────────────────────────────────────────────────
const EXERCISES = [
  'Squat','Front Squat','Hack Squat','Leg Press','Leg Extension','Leg Curl',
  'Romanian Deadlift','Bulgarian Split Squat','Lunge','Step Up','Hip Thrust',
  'Bench Press','Incline Bench Press','Decline Bench Press','Close-Grip Bench',
  'Dumbbell Press','Incline Dumbbell Press','Dumbbell Fly','Dumbbell Pullover','Cable Fly','Push Up',
  'Deadlift','Sumo Deadlift','Trap Bar Deadlift',
  'Barbell Row','Pendlay Row','Cable Row','Chest-Supported Row',
  'Pull Up','Chin Up','Lat Pulldown','Single-Arm Row','Kroc Row',
  'Overhead Press','Push Press','Dumbbell Shoulder Press','Arnold Press',
  'Lateral Raise','Front Raise','Face Pull','Rear Delt Fly',
  'Bicep Curl','Hammer Curl','Preacher Curl','EZ Bar Curl','Cable Curl','Incline Dumbbell Curl',
  'Tricep Pushdown','Skull Crusher','Overhead Tricep Extension','Dips','Diamond Push Up',
  'Calf Raise','Seated Calf Raise','Shrug','Power Clean','Plank','Ab Wheel','Crunch','Hanging Leg Raise',
];

const CARDIO_ACTIVITIES = ['Run','Bike','Swim','Row','Walk','Elliptical','Stair Climber'];

const MUSCLE_MAP = {
  'Squat':['Quads','Glutes','Hamstrings','Core'],'Front Squat':['Quads','Core'],
  'Hack Squat':['Quads','Glutes'],'Leg Press':['Quads','Glutes'],
  'Leg Extension':['Quads'],'Leg Curl':['Hamstrings'],
  'Romanian Deadlift':['Hamstrings','Glutes','Lower Back'],
  'Bulgarian Split Squat':['Quads','Glutes','Hamstrings'],
  'Lunge':['Quads','Glutes'],'Step Up':['Quads','Glutes'],'Hip Thrust':['Glutes','Hamstrings'],
  'Bench Press':['Chest','Triceps','Front Delts'],'Incline Bench Press':['Chest','Front Delts','Triceps'],
  'Decline Bench Press':['Chest','Triceps'],'Close-Grip Bench':['Triceps','Chest'],
  'Dumbbell Press':['Chest','Triceps','Front Delts'],'Incline Dumbbell Press':['Chest','Front Delts'],
  'Dumbbell Fly':['Chest'],'Cable Fly':['Chest'],'Push Up':['Chest','Triceps','Core'],
  'Deadlift':['Lower Back','Glutes','Hamstrings','Traps'],
  'Sumo Deadlift':['Glutes','Hamstrings','Lower Back'],
  'Trap Bar Deadlift':['Quads','Glutes','Hamstrings','Lower Back'],
  'Barbell Row':['Back','Biceps','Rear Delts'],'Pendlay Row':['Back','Biceps'],
  'Cable Row':['Back','Biceps'],'Chest-Supported Row':['Back','Biceps','Rear Delts'],
  'Pull Up':['Back','Biceps'],'Chin Up':['Back','Biceps'],'Lat Pulldown':['Back','Biceps'],
  'Single-Arm Row':['Back','Biceps'],'Kroc Row':['Back','Biceps'],
  'Overhead Press':['Front Delts','Triceps','Traps'],'Push Press':['Front Delts','Triceps'],
  'Dumbbell Shoulder Press':['Front Delts','Triceps'],'Arnold Press':['Front Delts','Side Delts','Triceps'],
  'Lateral Raise':['Side Delts'],'Front Raise':['Front Delts'],'Face Pull':['Rear Delts','Traps'],
  'Rear Delt Fly':['Rear Delts'],'Bicep Curl':['Biceps'],'Hammer Curl':['Biceps'],
  'Preacher Curl':['Biceps'],'EZ Bar Curl':['Biceps'],'Cable Curl':['Biceps'],
  'Tricep Pushdown':['Triceps'],'Skull Crusher':['Triceps'],
  'Overhead Tricep Extension':['Triceps'],'Dips':['Triceps','Chest'],
  'Diamond Push Up':['Triceps','Chest'],'Calf Raise':['Calves'],'Seated Calf Raise':['Calves'],
  'Shrug':['Traps'],'Power Clean':['Quads','Glutes','Traps','Lower Back'],
  'Plank':['Core'],'Ab Wheel':['Core'],'Crunch':['Core'],'Hanging Leg Raise':['Core'],
  'Dumbbell Pullover':['Back','Chest'],'Incline Dumbbell Curl':['Biceps'],
};

const MUSCLE_GROUPS = ['Chest','Front Delts','Side Delts','Rear Delts','Traps','Back','Lower Back','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Core'];

const MUSCLE_ID_MAP = {
  'Chest':       ['chest-upper-left','chest-upper-right','chest-lower-left','chest-lower-right'],
  'Front Delts': ['shoulder-front-left','shoulder-front-right','shoulder-side-left','shoulder-side-right'],
  'Side Delts':  ['shoulder-side-left','shoulder-side-right'],
  'Rear Delts':  ['deltoid-rear-left','deltoid-rear-right'],
  'Traps':       ['traps-upper-left','traps-upper-right','traps-mid-left','traps-mid-right','traps-lower-left','traps-lower-right'],
  'Back':        ['lats-upper-left','lats-upper-right','lats-mid-left','lats-mid-right','lats-lower-left','lats-lower-right'],
  'Lower Back':  ['lower-back-erectors-left','lower-back-erectors-right','lower-back-ql-left','lower-back-ql-right'],
  'Biceps':      ['biceps-left','biceps-right'],
  'Triceps':     ['triceps-long-left','triceps-long-right','triceps-lateral-left','triceps-lateral-right'],
  'Core':        ['abs-upper-left','abs-upper-right','abs-lower-left','abs-lower-right','obliques-left','obliques-right'],
  'Glutes':      ['gluteus-maximus-left','gluteus-maximus-right','gluteus-medius-left','gluteus-medius-right'],
  'Quads':       ['quads-left','quads-right'],
  'Hamstrings':  ['hamstrings-medial-left','hamstrings-medial-right','hamstrings-lateral-left','hamstrings-lateral-right'],
  'Calves':      ['calves-gastroc-medial-left','calves-gastroc-medial-right','calves-gastroc-lateral-left','calves-gastroc-lateral-right'],
};

const COLORS = ['#6c63ff','#ec4899','#f59e0b','#22c55e','#06b6d4','#ef4444','#8b5cf6','#f97316'];

// ── Storage ───────────────────────────────────────────────────────────────────
const getLogDraft  = () => ls.get('ironlog_log_draft') || {};
const setLogDraft  = v  => ls.set('ironlog_log_draft', v);
const clearLogDraft = () => localStorage.removeItem('ironlog_log_draft');

// Exercises where bodyweight is a valid weight option
const BW_EXERCISES = new Set([
  'Push Up','Pull Up','Chin Up','Dips','Diamond Push Up',
  'Hanging Leg Raise','Ab Wheel','Plank',
]);

const getProfile   = () => ls.get('ironlog_profile');
const setProfile   = p  => ls.set('ironlog_profile', p);
const getLogs      = () => ls.get('ironlog_logs') || [];
const setLogs      = v  => ls.set('ironlog_logs', v);
const getWagers    = () => ls.get('ironlog_wagers') || [];
const setWagers    = v  => ls.set('ironlog_wagers', v);
const getTemplates = () => ls.get('ironlog_templates') || [];
const setTemplates = v  => ls.set('ironlog_templates', v);
const getGoals     = () => ls.get('ironlog_goals') || {};
const setGoals     = v  => ls.set('ironlog_goals', v);
const getHealthLog = () => ls.get('ironlog_health') || {};
const setHealthLog = v  => ls.set('ironlog_health', v);
const getHealthDay = date => { const h=getHealthLog(); return h[date]||{}; };
const saveHealthDay = (date, data) => {
  const h=getHealthLog(); h[date]={ ...(h[date]||{}), ...data }; setHealthLog(h);
};

function fmtDate(str) {
  return new Date(str+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
}
function fmtDateShort(str) {
  return new Date(str+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
}

// Bodyweight, sleep, protein and calories for a day. The Health tab is the
// source of truth; days logged before it existed kept these on the workout log.
function getDayStats(date, log = getLogs().find(l=>l.date===date)) {
  const h = getHealthDay(date), t = getDayTotals(date);
  return {
    bodyweight: h.bodyweight || log?.bodyweight || null,
    sleep:      h.sleep      || log?.sleep      || null,
    protein:    t.protein    || log?.protein    || null,
    calories:   t.calories   || log?.calories   || null,
  };
}
// One record per day that has a workout, health data, or both; oldest first.
function getDayRecords(logs = getLogs()) {
  const byDate = new Map(logs.map(l => [l.date, l]));
  return [...new Set([...byDate.keys(), ...Object.keys(getHealthLog())])].sort()
    .map(date => ({ date, workout: byDate.get(date)?.workout, ...getDayStats(date, byDate.get(date) || {}) }));
}
const daysAgoStr = n => toISODate(addDays(new Date(), -n));

// Normalise old log format → blocks array
function getWorkoutBlocks(workout) {
  if (!workout) return [];
  if (workout.blocks) return workout.blocks;
  const blocks = [];
  if (workout.lifts && workout.lifts.length)  blocks.push({ type:'weights', lifts: workout.lifts });
  if (workout.cardio)                          blocks.push({ type:'cardio',  ...workout.cardio });
  return blocks;
}

// ── Cardio helpers ────────────────────────────────────────────────────────────
function parseTimeToSecs(str) {
  if (!str) return null;
  const p = str.split(':').map(Number);
  if (p.some(isNaN)) return null;
  return p.length===3 ? p[0]*3600+p[1]*60+p[2] : p[0]*60+(p[1]||0);
}
function fmtSecs(s) {
  return `${Math.floor(s/60)}:${Math.round(s%60).toString().padStart(2,'0')}`;
}
function getFastestMilePace(logs) {
  let best = Infinity, bestDate = null;
  logs.forEach(l => {
    getWorkoutBlocks(l.workout).forEach(b => {
      if (b.type!=='cardio' || !b.distance || !b.time) return;
      const dist = parseFloat(b.distance);
      const secs = parseTimeToSecs(b.time);
      if (!dist || !secs) return;
      const pace = secs/dist;
      if (pace < best) { best=pace; bestDate=l.date; }
    });
  });
  return isFinite(best) ? { pace:fmtSecs(best), date:bestDate } : null;
}

// ── Firebase ──────────────────────────────────────────────────────────────────
let db = null, fbUnsubscribe = null, feedUnsubscribe = null;

let firebasePromise = null;
function initFirebase() { return firebasePromise ||= loadFirebase(); }
async function loadFirebase() {
  try {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js');
    const { getFirestore, doc, setDoc, onSnapshot, collection, addDoc, query, orderBy, limit } =
      await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    db = getFirestore(initializeApp(FIREBASE_CONFIG));
    window._fs = { doc, setDoc, onSnapshot, collection, addDoc, query, orderBy, limit };
  } catch(e) { console.warn('Firebase:', e); firebasePromise = null; }
}

async function syncLeaderboardEntry(familyCode, profile, score, workouts) {
  if (!db || !familyCode) return;
  const { doc, setDoc } = window._fs;
  try {
    await setDoc(doc(db,'leaderboards',familyCode,'members',profile.name),
      { name:profile.name, color:profile.color, score, workouts, updatedAt:Date.now() },
      { merge:true });
  } catch(e) {}
}

// Shares the workout only. Bodyweight, food and sleep stay on this device.
async function pushWorkoutToFeed(familyCode, profile, entry) {
  if (!db || !familyCode) return;
  const { collection, addDoc } = window._fs;
  const blocks = getWorkoutBlocks(entry.workout);
  if (!blocks.length) return;
  const blockSummaries = blocks.map(b => b.type==='cardio'
    ? { type:'cardio', activity:b.activity||'', distance:b.distance||'', time:b.time||'' }
    : { type:'weights', exerciseCount: b.lifts?.length||0, exercises: b.lifts?.slice(0,3).map(l=>l.exercise)||[] }
  );
  try {
    await addDoc(collection(db,'feeds',familyCode,'events'), {
      userName:  profile.name,
      userColor: profile.color,
      date:      entry.date,
      blocks:    blockSummaries,
      hasPhoto:  !!entry.photo,
      savedAt: Date.now(),
    });
  } catch(e) { console.warn('Feed push:', e); }
}

function subscribeLeaderboard(familyCode, cb) {
  if (!db || !familyCode) return;
  if (fbUnsubscribe) fbUnsubscribe();
  const { collection, onSnapshot } = window._fs;
  fbUnsubscribe = onSnapshot(collection(db,'leaderboards',familyCode,'members'), snap => {
    const members=[]; snap.forEach(d=>members.push(d.data())); cb(members);
  });
}

let remoteFeedData = [];
function subscribeToFeed(familyCode, cb) {
  if (!db || !familyCode) return;
  if (feedUnsubscribe) feedUnsubscribe();
  const { collection, query, orderBy, limit, onSnapshot } = window._fs;
  const q = query(collection(db,'feeds',familyCode,'events'), orderBy('savedAt','desc'), limit(40));
  feedUnsubscribe = onSnapshot(q, snap => {
    const items=[]; snap.forEach(d=>items.push({id:d.id, ...d.data()})); cb(items);
  });
}

// ── Wager Firebase sync ───────────────────────────────────────────────────────
let wagersUnsubscribe = null;
let remoteWagers = [];

async function pushWager(familyCode, wager) {
  if (!db || !familyCode) return;
  const { doc, setDoc } = window._fs;
  try {
    await setDoc(doc(db,'wagers',familyCode,'items',wager.id), wager, { merge: true });
  } catch(e) {}
}

function subscribeToWagers(familyCode, cb) {
  if (!db || !familyCode) return;
  if (wagersUnsubscribe) wagersUnsubscribe();
  const { collection, query, orderBy, onSnapshot } = window._fs;
  const q = query(collection(db,'wagers',familyCode,'items'), orderBy('createdAt','desc'));
  wagersUnsubscribe = onSnapshot(q, snap => {
    const items=[]; snap.forEach(d=>items.push({...d.data()})); cb(items);
  });
}

// ── Points ────────────────────────────────────────────────────────────────────
function calcPoints(logs, goals) {
  let score = 0;
  for (const log of getDayRecords(logs)) {
    if (getWorkoutBlocks(log.workout).length) score += 10;
    const g = goals||{};
    if (g.protein  && log.protein  >= g.protein)                                       score += 5;
    if (g.calories && log.calories >= g.calories*.9 && log.calories<=g.calories*1.1)  score += 5;
    if (g.sleep    && log.sleep    >= g.sleep)                                          score += 5;
  }
  return score;
}

// ── Profile ───────────────────────────────────────────────────────────────────
function openProfileModal(onDone) {
  let selectedColor = COLORS[0];
  openModal(`
    <h3>Your Profile</h3>
    <div class="field"><label>Your name</label><input id="ob-name" type="text" placeholder="e.g. Alex"></div>
    <label>Pick your color</label>
    <div class="color-swatches">
      ${COLORS.map((c,i)=>`<div class="color-swatch${i===0?' selected':''}" data-color="${c}" style="background:${c}"></div>`).join('')}
    </div>
    <button class="btn btn-primary btn-block" id="ob-start">Save</button>`, {
    onMount(modal, close) {
      modal.querySelectorAll('.color-swatch').forEach(s => s.addEventListener('click', () => {
        modal.querySelectorAll('.color-swatch').forEach(x=>x.classList.remove('selected'));
        s.classList.add('selected'); selectedColor = s.dataset.color;
      }));
      const input = modal.querySelector('#ob-name');
      const save = () => {
        const name = input.value.trim();
        if (!name) { input.focus(); return; }
        setProfile({ name, color: selectedColor });
        close(); renderSidebarProfile(); onDone?.();
      };
      modal.querySelector('#ob-start').addEventListener('click', save);
      input.addEventListener('keydown', e => { if (e.key==='Enter') save(); });
      input.focus();
    },
  });
}
function renderSidebarProfile() {
  const p = getProfile(), av = document.getElementById('profile-avatar'), nm = document.getElementById('profile-name');
  document.getElementById('sidebar-profile').hidden = !p;
  if (!p) return;
  av.style.background = safeColor(p.color); av.textContent = initialOf(p.name); nm.textContent = p.name;
  document.getElementById('sidebar-profile').dataset.user = p.name;
  document.getElementById('sidebar-profile').dataset.color = p.color;
}

// ── Home feed ─────────────────────────────────────────────────────────────────
function buildFeedEntry(item) {
  const blockHtml = (Array.isArray(item.blocks)?item.blocks:[]).map(b => {
    if (b.type==='cardio') {
      const detail = [b.activity, b.distance?b.distance+' mi':'', b.time?b.time:''].filter(Boolean).join(' · ');
      return `<div class="feed-block"><span class="feed-block-label">${svgI('activity',14,'#22c55e')} Cardio</span><span class="feed-block-detail">${escapeHtml(detail)}</span></div>`;
    }
    const exList = Array.isArray(b.exercises) ? b.exercises.join(', ') : '';
    return `<div class="feed-block"><span class="feed-block-label">${svgI('dumbbell',14,'#6c63ff')} Weights · ${Number(b.exerciseCount)||0} ex</span><span class="feed-block-detail">${escapeHtml(exList)}</span></div>`;
  }).join('');

  // Health data is only on this device, so only my own entries can show it live;
  // other people's entries show whatever they shared.
  const isMine = item.userName === (getProfile()?.name || 'Me');
  const shared = item.stats || {};
  const { bodyweight: bw, protein, calories, sleep } = isMine && item.date ? getDayStats(item.date) : {
    bodyweight: Number(shared.bodyweight)||0, protein: Number(shared.protein)||0,
    calories: Number(shared.calories)||0, sleep: Number(shared.sleep)||0,
  };
  const statChips = [
    bw      ? `<span class="stat-chip">${svgI('scale',12,'#60a5fa')} ${escapeHtml(bw)} lbs</span>` : '',
    protein  ? `<span class="stat-chip">🥩 ${Math.round(protein)}g</span>` : '',
    calories ? `<span class="stat-chip">🔥 ${Math.round(calories)} cal</span>` : '',
    sleep    ? `<span class="stat-chip">${svgI('moon',12,'#818cf8')} ${escapeHtml(sleep)}h</span>` : '',
  ].filter(Boolean).join('');

  const dateStr = item.date ? fmtDateShort(item.date) : '';
  const safeUser = escapeHtml(item.userName||'?');
  const initial  = escapeHtml(initialOf(item.userName));
  const color    = safeColor(item.userColor);

  // Look up local photo proof for this user's own entries; remote entries show camera badge only
  const localLog = item.date && isMine
    ? getLogs().find(l => l.date === item.date) : null;
  const photo = localLog?.photo || null;
  const hasPhotoProof = photo || item.hasPhoto;

  return `<div class="feed-entry" style="--feed-color:${color}">
    <div class="feed-header">
      <div class="feed-avatar" style="background:${color}" data-user="${safeUser}" data-color="${color}">${initial}</div>
      <div style="flex:1;min-width:0">
        <div class="feed-user" data-user="${safeUser}" data-color="${color}">${safeUser}</div>
        <div class="feed-date">${dateStr}</div>
      </div>
      ${hasPhotoProof ? `<div class="feed-photo-thumb"${photo ? ` data-proof-date="${escapeHtml(item.date)}"` : ''} style="${!photo?'cursor:default':''}">
        ${photo ? `<img src="${escapeHtml(photo)}" alt="Proof photo" class="feed-photo-img">` : `<div class="feed-photo-placeholder">${svgI('camera',16,'#6c63ff')}</div>`}
        <div class="feed-photo-badge">${svgI('camera',10,'#fff')}</div>
      </div>` : ''}
    </div>
    <div class="feed-blocks">${blockHtml}</div>
    ${statChips ? `<div class="feed-stats">${statChips}</div>` : ''}
  </div>`;
}

function buildRing(label, pct, value, color) {
  const p = Math.min(1, Math.max(0, pct||0));
  const dash = (p * 100).toFixed(1);
  return `<div class="activity-ring-wrap">
    <div class="ring-svg-wrap">
      <svg viewBox="0 0 36 36" class="ring-svg">
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--bg3)" stroke-width="3.2"/>
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="${color}" stroke-width="3.2"
          stroke-dasharray="${dash} 100" stroke-linecap="round"
          transform="rotate(-90 18 18)"/>
      </svg>
      <div class="ring-center">${p>=1?'✓':Math.round(p*100)+'%'}</div>
    </div>
    <div class="ring-label">${label}</div>
    <div class="ring-value">${value}</div>
  </div>`;
}

function renderHomeRings() {
  const today = getTodayStr();
  const goals  = getGoals();
  const logs   = getLogs();

  const stats    = getDayStats(today);
  const protein  = stats.protein || 0, calories = stats.calories || 0, sleep = stats.sleep || 0;
  const hasWorkout = logs.some(l=>l.date===today && getWorkoutBlocks(l.workout).length>0);

  const pGoal = goals.protein   || 150;
  const cGoal = goals.calories  || 2500;
  const sGoal = goals.sleep     || 8;

  const hr  = new Date().getHours();
  const tod = hr < 12 ? 'Morning' : hr < 18 ? 'Afternoon' : 'Evening';
  const name = getProfile()?.name;
  return `<div class="greeting">Good ${tod}${name ? `,<br>${escapeHtml(name)}` : ''} 💪</div>
  <div class="rings-card">
    <div class="activity-rings">
      ${buildRing('Protein',  protein/pGoal,  `${Math.round(protein)}/${pGoal}g`, '#22c55e')}
      ${buildRing('Calories', calories/cGoal, `${Math.round(calories)}/${cGoal}`, '#f59e0b')}
      ${buildRing('Sleep',    sleep/sGoal,    sleep?`${sleep}/${sGoal}h`:'—',    '#06b6d4')}
      ${buildRing('Workout',  hasWorkout?1:0, hasWorkout?'Done!':'Rest',          '#6c63ff')}
    </div>
  </div>`;
}

function renderHome() {
  const profile = getProfile();
  const logs    = getLogs();

  // Build local feed entries from my logs (in case no family code / Firebase)
  const myEntries = logs
    .slice().sort((a,b)=>b.date.localeCompare(a.date))
    .slice(0, 20)
    .filter(l => getWorkoutBlocks(l.workout).length)
    .map(l => ({
      userName:  profile?.name||'Me',
      userColor: profile?.color||'#6c63ff',
      date:      l.date,
      blocks:    getWorkoutBlocks(l.workout).map(b => b.type==='cardio'
        ? { type:'cardio', activity:b.activity, distance:b.distance, time:b.time }
        : { type:'weights', exerciseCount:b.lifts?.length||0, exercises:b.lifts?.map(x=>x.exercise)||[] }
      ),
      savedAt: new Date(l.date+'T12:00:00').getTime(),
    }));

  // Merge with remote feed (remote takes priority; de-dupe by userName+date)
  const seen = new Set();
  const combined = [...remoteFeedData, ...myEntries]
    .sort((a,b) => (b.savedAt||0) - (a.savedAt||0))
    .filter(item => {
      const key = `${item.userName}|${item.date}`;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });

  document.getElementById('home-rings').innerHTML = renderHomeRings();
  renderHomeMeals();

  const container = document.getElementById('home-feed');
  if (!combined.length) {
    container.innerHTML = `<div class="empty-state">
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      <p>No workouts yet. Log your first session!</p>
    </div>`;
    return;
  }
  container.innerHTML = combined.map(buildFeedEntry).join('');
}

// ── User profile modal ────────────────────────────────────────────────────────
document.addEventListener('click', e => {
  const u = e.target.closest('[data-user]');
  if (u) return showUserProfile(u.dataset.user, u.dataset.color);
  const p = e.target.closest('[data-proof-date]');
  const photo = p && getLogs().find(l => l.date === p.dataset.proofDate)?.photo;
  if (photo) viewProofPhoto(getProfile()?.name || 'Me', photo);
});
function showUserProfile(userName, userColor) {
  const isMe = userName === getProfile()?.name;

  // Gather stats
  let score=0, workouts=0, protein=0, sleep=0;
  if (isMe) {
    const logs = getLogs(), goals = getGoals();
    score    = calcPoints(logs, goals);
    workouts = logs.filter(l=>getWorkoutBlocks(l.workout).length).length;
    const avgOf = k => { const v = getDayRecords(logs).filter(r=>r[k]); return v.length ? v.reduce((s,r)=>s+r[k],0)/v.length : 0; };
    protein = Math.round(avgOf('protein'));
    sleep   = avgOf('sleep') ? avgOf('sleep').toFixed(1) : 0;
  } else {
    // Pull from leaderboard data
    const entry = leaderboardData.find(m=>m.name===userName);
    if (entry) { score=Number(entry.score)||0; workouts=Number(entry.workouts)||0; }
  }

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="user-profile-modal">
      <div class="user-profile-top">
        <div class="user-profile-avatar" style="background:${safeColor(userColor)}">${escapeHtml(initialOf(userName))}</div>
        <div>
          <div class="user-profile-name">${escapeHtml(userName)}</div>
          <div class="user-profile-sub">${isMe ? 'You' : 'Family member'}</div>
        </div>
      </div>
      <div class="user-stat-grid">
        <div class="user-stat-box"><div class="user-stat-val">${score}</div><div class="user-stat-key">Total points</div></div>
        <div class="user-stat-box"><div class="user-stat-val">${workouts}</div><div class="user-stat-key">Workouts logged</div></div>
        ${isMe && protein ? `<div class="user-stat-box"><div class="user-stat-val">${protein}g</div><div class="user-stat-key">Avg protein</div></div>` : ''}
        ${isMe && sleep   ? `<div class="user-stat-box"><div class="user-stat-val">${sleep}h</div><div class="user-stat-key">Avg sleep</div></div>` : ''}
      </div>
      <button class="btn btn-ghost" style="width:100%" id="prof-close">Close</button>
    </div>`;
  overlay.querySelector('#prof-close').addEventListener('click', ()=>overlay.remove());
  overlay.addEventListener('click', e=>{ if(e.target===overlay) overlay.remove(); });
  document.body.appendChild(overlay);
};

function viewProofPhoto(userName, photo) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="photo-modal">
      <div class="photo-modal-title">${svgI('camera',16,'#6c63ff')} ${escapeHtml(userName)}'s Proof</div>
      <img src="${escapeHtml(photo)}" alt="Workout proof" class="photo-modal-img">
      <button class="btn btn-ghost" style="width:100%;margin-top:12px" id="pm-close">Close</button>
    </div>`;
  overlay.querySelector('#pm-close').addEventListener('click', ()=>overlay.remove());
  overlay.addEventListener('click', e=>{ if(e.target===overlay) overlay.remove(); });
  document.body.appendChild(overlay);
};

// ── Log Day ───────────────────────────────────────────────────────────────────
let currentLogDate = getTodayStr();
let blockCount = 0;

// ── Health view date (separate from workout log date) ─────────────────────────
let healthViewDate = getTodayStr();

// Normalise a health log entry — old format was plain numbers, new is {value, note}
const entryVal  = e => (typeof e === 'object' && e !== null) ? (e.value || 0) : (e || 0);
const entryNote = e => (typeof e === 'object' && e !== null) ? (e.note  || '') : '';

// Get protein+calorie totals for a day, handling all storage formats
function getDayTotals(date) {
  const h = getHealthDay(date);
  if (h.foodLog) {
    return {
      protein:  h.foodLog.reduce((s,e) => s + (e.protein  || 0), 0),
      calories: h.foodLog.reduce((s,e) => s + (e.calories || 0), 0),
    };
  }
  // Legacy separate logs
  return {
    protein:  (h.proteinLog  || []).reduce((s,e) => s + entryVal(e), 0),
    calories: (h.calorieLog  || []).reduce((s,e) => s + entryVal(e), 0),
  };
}

const EXERCISES_SORTED = [...EXERCISES].sort((a,b)=>a.localeCompare(b));
function buildExSelect(val='') {
  return `<select class="ex-select">${EXERCISES_SORTED.map(e=>`<option value="${e}"${e===val?' selected':''}>${e}</option>`).join('')}</select>`;
}

function addLiftRow(container, exercise='', sets=[{}]) {
  const card = document.createElement('div');
  card.className = 'lift-card';
  card.innerHTML = `
    <div class="lift-header">
      ${buildExSelect(exercise)}
      <button class="btn btn-ghost btn-sm btn-icon remove-lift">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="set-rows"></div>
    <button class="btn btn-ghost btn-sm add-set" style="width:100%;margin-top:4px">+ Add Set</button>`;
  card.querySelector('.remove-lift').addEventListener('click', ()=>card.remove());

  const exSel = card.querySelector('.ex-select');
  const setRows = card.querySelector('.set-rows');

  // When exercise changes, rebuild weight cells to match BW/non-BW
  exSel.addEventListener('change', () => {
    const isBW = BW_EXERCISES.has(exSel.value);
    setRows.querySelectorAll('.set-group').forEach(g => {
      const existingWeight = g.querySelector('.set-weight')?.value || '';
      const isBWNow = g.querySelector('.bw-toggle')?.classList.contains('active');
      const currentVal = isBWNow ? 'BW' : existingWeight;
      const cell = g.querySelector('.weight-cell-bw') || g.querySelector('.set-weight');
      const newHtml = buildWeightInput(currentVal, isBW);
      const tmp = document.createElement('div');
      tmp.innerHTML = newHtml;
      cell.replaceWith(...tmp.childNodes);
      // Re-attach BW toggle listener
      const bwToggle = g.querySelector('.bw-toggle');
      const wtInput  = g.querySelector('.set-weight');
      if (bwToggle) bwToggle.addEventListener('click', () => {
        const on = bwToggle.classList.toggle('active');
        wtInput.style.display = on ? 'none' : '';
        if (on) wtInput.value = '';
      });
    });
  });

  card.querySelector('.add-set').addEventListener('click', () => {
    addSetRow(setRows, {}, BW_EXERCISES.has(exSel.value));
  });

  const isBW = BW_EXERCISES.has(exercise);
  sets.forEach(s => addSetRow(setRows, s, isBW));
  container.appendChild(card);
}

function buildWeightInput(weight, showBW) {
  if (!showBW) {
    return `<input type="number" placeholder="lbs" value="${escapeHtml(weight||'')}" class="set-weight" min="0" inputmode="decimal">`;
  }
  const bwActive = (!weight || weight === 'BW');
  const numVal   = (weight && weight !== 'BW') ? weight : '';
  return `<div class="weight-cell-bw">
    <button type="button" class="bw-toggle${bwActive ? ' active' : ''}">BW</button>
    <input type="number" placeholder="lbs" value="${escapeHtml(numVal)}" class="set-weight" min="0" inputmode="decimal"${bwActive ? ' style="display:none"' : ''}>
  </div>`;
}

function addSetRow(container, {weight='',reps='',notes=''}={}, exerciseIsBW=false) {
  const showBW = exerciseIsBW || weight === 'BW';
  const n = container.querySelectorAll('.set-group').length+1;
  const g = document.createElement('div'); g.className='set-group';
  g.innerHTML = `
    <div class="set-row">
      <span class="set-num">S${n}</span>
      ${buildWeightInput(weight, showBW)}
      <button class="btn btn-ghost btn-icon btn-sm remove-set">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <input type="number" placeholder="reps" value="${escapeHtml(reps)}" class="set-reps" min="0" inputmode="numeric">
    </div>
    <input type="text" class="set-notes-input" placeholder="Notes (optional)" value="${escapeHtml(notes)}">`;
  const bwToggle = g.querySelector('.bw-toggle');
  const wtInput  = g.querySelector('.set-weight');
  if (bwToggle) {
    bwToggle.addEventListener('click', () => {
      const on = bwToggle.classList.toggle('active');
      wtInput.style.display = on ? 'none' : '';
      if (on) wtInput.value = '';
    });
  }
  g.querySelector('.remove-set').addEventListener('click', ()=>{
    g.remove();
    container.querySelectorAll('.set-num').forEach((el,i)=>el.textContent=`S${i+1}`);
  });
  container.appendChild(g);
}

function addWorkoutBlock(type, existing=null) {
  const id = 'block-'+(++blockCount);
  const wrap = document.getElementById('workout-blocks');
  const div = document.createElement('div');
  div.className='workout-block'; div.id=id; div.dataset.type=type;

  if (type==='weights') {
    const templates = getTemplates();
    div.innerHTML = `
      <div class="workout-block-header">
        <span class="workout-block-label">${svgI('dumbbell',15,'#6c63ff')} Weights</span>
        <div style="display:flex;gap:6px;align-items:center">
          ${templates.length?`<select class="tmpl-sel" style="width:auto;min-width:120px">
            <option value="">Template…</option>
            ${templates.map(t=>`<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`).join('')}
          </select>`:''}
          <button class="btn btn-ghost btn-sm btn-icon remove-block">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
      <div class="lifts-list"></div>
      <button class="btn btn-ghost btn-sm add-ex-btn" style="width:100%;margin-top:4px">+ Exercise</button>`;

    div.querySelector('.remove-block').addEventListener('click', ()=>div.remove());
    div.querySelector('.add-ex-btn').addEventListener('click', ()=>addLiftRow(div.querySelector('.lifts-list')));
    const tSel = div.querySelector('.tmpl-sel');
    if (tSel) tSel.addEventListener('change', ()=>{
      const tmpl = getTemplates().find(t=>t.id===tSel.value);
      if (!tmpl) return;
      div.querySelector('.lifts-list').innerHTML='';
      tmpl.exercises.forEach(ex=>{
        const name = ex.exercise||ex;
        const sets = Array(ex.sets||1).fill({});
        addLiftRow(div.querySelector('.lifts-list'), name, sets);
      });
      tSel.value='';
    });

    wrap.appendChild(div);
    if (existing?.lifts?.length) existing.lifts.forEach(l=>addLiftRow(div.querySelector('.lifts-list'),l.exercise,l.sets));
    else addLiftRow(div.querySelector('.lifts-list'));

  } else {
    div.innerHTML = `
      <div class="workout-block-header">
        <span class="workout-block-label">${svgI('activity',15,'#22c55e')} Cardio</span>
        <button class="btn btn-ghost btn-sm btn-icon remove-block">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="cardio-fields">
        <div><label>Activity</label>
          <select class="cardio-activity">
            ${CARDIO_ACTIVITIES.map(a=>`<option value="${a}"${a===existing?.activity?' selected':''}>${a}</option>`).join('')}
          </select>
        </div>
        <div></div>
        <div><label>Distance (miles)</label><input type="number" class="cardio-dist" placeholder="3.1" step="0.01" min="0" inputmode="decimal" value="${escapeHtml(existing?.distance||'')}"></div>
        <div><label>Time (MM:SS)</label><input type="text" class="cardio-time" placeholder="28:30" value="${escapeHtml(existing?.time||'')}"></div>
      </div>`;
    div.querySelector('.remove-block').addEventListener('click', ()=>div.remove());
    wrap.appendChild(div);
  }
}

function collectBlocks() {
  return Array.from(document.querySelectorAll('.workout-block')).map(div => {
    if (div.dataset.type==='weights') {
      return {
        type: 'weights',
        lifts: Array.from(div.querySelectorAll('.lift-card')).map(card => ({
          exercise: card.querySelector('.ex-select').value,
          sets: Array.from(card.querySelectorAll('.set-group')).map(g=>({
            weight: g.querySelector('.bw-toggle')?.classList.contains('active') ? 'BW' : g.querySelector('.set-weight').value,
            reps:   g.querySelector('.set-reps').value,
            notes:  g.querySelector('.set-notes-input').value,
          })),
        })),
      };
    } else {
      return {
        type:     'cardio',
        activity: div.querySelector('.cardio-activity')?.value,
        distance: div.querySelector('.cardio-dist')?.value,
        time:     div.querySelector('.cardio-time')?.value,
      };
    }
  });
}

let _pendingPhoto = null;

function renderProofPreview(photo) {
  const el = document.getElementById('proof-photo-preview');
  if (!el) return;
  if (!photo) { el.innerHTML = '<p style="color:var(--text2);font-size:13px;margin:0">No proof photo yet — tap SweatCam to snap one.</p>'; return; }
  el.innerHTML = `<div class="proof-photo-wrap">
    <img src="${escapeHtml(photo)}" alt="Workout proof" class="proof-photo-img">
    <button class="btn btn-ghost btn-sm proof-photo-remove" id="remove-proof-btn">Remove</button>
  </div>`;
  document.getElementById('remove-proof-btn').addEventListener('click', () => {
    _pendingPhoto = null; renderProofPreview(null);
  });
}

let _autoSaveTimer = null;
function scheduleAutoSave() {
  clearTimeout(_autoSaveTimer);
  _autoSaveTimer = setTimeout(() => {
    const blocks = collectBlocks();
    if (blocks.length) {
      setLogDraft({ date: currentLogDate, blocks });
    } else {
      clearLogDraft();
    }
  }, 600);
}

function loadLogForDate(date) {
  currentLogDate = date;
  document.getElementById('workout-blocks').innerHTML = '';
  blockCount = 0;

  // Prefer saved draft for today, else use confirmed log
  const today = getTodayStr();
  const draft = getLogDraft();
  const hasDraft = date === today && draft?.date === today && draft?.blocks?.length;
  const existing = getLogs().find(l=>l.date===date);
  const blocks = hasDraft ? draft.blocks : getWorkoutBlocks(existing?.workout);
  if (blocks.length) blocks.forEach(b => addWorkoutBlock(b.type, b));

  // Load any existing proof photo for this date
  _pendingPhoto = existing?.photo || null;
  renderProofPreview(_pendingPhoto);
}

function renderLogDay(jumpToDate) {
  currentLogDate = jumpToDate || getTodayStr();
  const tab = document.getElementById('tab-log');
  tab.innerHTML = `
    <div class="top-bar">
      <h1 style="margin:0">Log Day</h1>
    </div>

    <div class="card" style="margin-bottom:10px">
      <label>Date</label>
      <input type="date" id="log-date" value="${currentLogDate}" max="${getTodayStr()}">
    </div>

    <div class="card">
      <h2>Workouts</h2>
      <div id="workout-blocks"></div>
      <div class="add-workout-row" style="margin-top:8px">
        <button class="btn btn-ghost btn-sm" id="add-weights-btn">+ Weights</button>
        <button class="btn btn-ghost btn-sm" id="add-cardio-btn">+ Cardio</button>
      </div>
    </div>

    <div class="card" id="proof-photo-card">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <h2 style="margin:0">Proof Photo</h2>
        <label class="btn btn-ghost btn-sm sweatcam-label" id="sweatcam-btn">
          ${svgI('camera',14,'#6c63ff')} SweatCam
          <input type="file" accept="image/*" capture="environment" id="sweatcam-input" style="display:none">
        </label>
      </div>
      <div id="proof-photo-preview"></div>
    </div>

    <div class="save-day-wrap">
      <button class="btn btn-primary" id="save-log-btn">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
        Save Day
      </button>
    </div>`;

  document.getElementById('log-date').addEventListener('change', e=>loadLogForDate(e.target.value));
  document.getElementById('add-weights-btn').addEventListener('click', ()=>{ addWorkoutBlock('weights'); scheduleAutoSave(); });
  document.getElementById('add-cardio-btn').addEventListener('click', ()=>{ addWorkoutBlock('cardio'); scheduleAutoSave(); });
  document.getElementById('save-log-btn').addEventListener('click', saveDay);
  // Auto-save draft on any input within the log tab
  document.getElementById('tab-log').addEventListener('input', scheduleAutoSave);
  document.getElementById('tab-log').addEventListener('change', scheduleAutoSave);

  // SweatCam photo capture
  document.getElementById('sweatcam-input').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const forDate = currentLogDate;
    resizeImageFile(file, 900, 0.7).then(photo => {
      if (currentLogDate !== forDate) return; // moved to another day meanwhile
      _pendingPhoto = photo;
      renderProofPreview(photo);
    }).catch(() => toast('Could not read that photo.', 'error'));
  });

  loadLogForDate(currentLogDate);
}

function saveDay() {
  const logs = getLogs();
  const idx = logs.findIndex(l=>l.date===currentLogDate);
  // Older days keep bodyweight, sleep and food on the log itself: carry them over
  const entry = { ...(idx>=0 ? logs[idx] : {}), date: currentLogDate, workout: { blocks: collectBlocks() } };
  if (_pendingPhoto) entry.photo = _pendingPhoto; else delete entry.photo;
  if (idx>=0) logs[idx]=entry; else logs.push(entry);
  setLogs(logs);
  clearLogDraft();
  toast('Day saved!', 'success');

  // Auto-complete any pending wagers for today
  if (entry.workout.blocks.length) checkWagersOnSave();

  const profile = getProfile();
  if (profile) {
    const score    = calcPoints(logs, getGoals());
    const workouts = logs.filter(l=>getWorkoutBlocks(l.workout).length).length;
    const code     = profile.familyCode;
    syncLeaderboardEntry(code, profile, score, workouts);
    if (entry.workout.blocks.length) pushWorkoutToFeed(code, profile, entry);
  }
}

// ── Progress ──────────────────────────────────────────────────────────────────
const CHART_JS = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js';
let progressCharts = {};

function filterRecords(range) {
  const records = getDayRecords();
  if (range==='week')  return records.filter(r=>r.date>=daysAgoStr(6));
  if (range==='month') return records.filter(r=>r.date>=daysAgoStr(29));
  return records;
}
function destroyCharts() { Object.values(progressCharts).forEach(c=>{ try{c.destroy();}catch{} }); progressCharts={}; }

const CHART_SCALES = {
  x: { grid:{color:'rgba(128,128,180,.08)'}, ticks:{color:'#9aa0c4',font:{family:'DM Sans',size:11}} },
  y: { grid:{color:'rgba(128,128,180,.08)'}, ticks:{color:'#9aa0c4',font:{family:'DM Sans',size:11}} },
};

function makeLineChart(id, labels, data, color) {
  const el=document.getElementById(id); if(!el||progressCharts[id]) return;
  progressCharts[id] = new Chart(el, {
    type:'line',
    data:{ labels, datasets:[{ data, borderColor:color, backgroundColor:color+'22', tension:.35, fill:true, pointRadius:3, spanGaps:true }] },
    options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false}, tooltip:{mode:'index',intersect:false} }, scales:CHART_SCALES },
  });
}

async function renderProgress() {
  let chartsReady = true;
  try { await loadScript(CHART_JS); } catch { chartsReady = false; }
  destroyCharts();
  const range = document.querySelector('.toggle-btn.active[data-range]')?.dataset.range || 'week';
  const logs  = filterRecords(range);
  const labels = logs.map(l=>l.date.slice(5));
  const fastest = getFastestMilePace(getLogs());

  document.getElementById('progress-charts').innerHTML = `
    ${fastest?`<div class="card"><div class="stat-highlight">
      <div class="stat-highlight-icon">${svgI('activity',22,'#22c55e')}</div>
      <div><div class="stat-highlight-val">${fastest.pace} /mi</div>
      <div class="stat-highlight-sub">Fastest mile · ${fmtDate(fastest.date)}</div></div>
    </div></div>`:''}
    <div class="card"><h2>Bodyweight (lbs)</h2><div class="chart-wrap"><canvas id="c-bw"></canvas></div></div>
    <div class="card"><h2>Protein (g)</h2><div class="chart-wrap"><canvas id="c-pro"></canvas></div></div>
    <div class="card"><h2>Calories</h2><div class="chart-wrap"><canvas id="c-cal"></canvas></div></div>
    <div class="card"><h2>Sleep (hrs)</h2><div class="chart-wrap"><canvas id="c-slp"></canvas></div></div>
    <div id="lift-charts"></div>`;
  if (!chartsReady) {
    document.getElementById('progress-charts').innerHTML = '<div class="empty-state"><p>Charts need an internet connection to load. Your data is safe.</p></div>';
    return;
  }

  makeLineChart('c-bw',  labels, logs.map(l=>l.bodyweight), '#6c63ff');
  makeLineChart('c-pro', labels, logs.map(l=>l.protein),    '#22c55e');
  makeLineChart('c-cal', labels, logs.map(l=>l.calories),   '#f59e0b');
  makeLineChart('c-slp', labels, logs.map(l=>l.sleep),      '#06b6d4');

  const allEx = new Set();
  logs.forEach(l=>getWorkoutBlocks(l.workout).forEach(b=>b.lifts?.forEach(lf=>allEx.add(lf.exercise))));
  const lc = document.getElementById('lift-charts');
  allEx.forEach(ex => {
    const pts = logs.filter(l=>getWorkoutBlocks(l.workout).some(b=>b.lifts?.some(lf=>lf.exercise===ex)))
      .map(l => {
        let top=0;
        getWorkoutBlocks(l.workout).forEach(b=>b.lifts?.filter(lf=>lf.exercise===ex).forEach(lf=>{
          const t=Math.max(0,...lf.sets.map(s=>parseFloat(s.weight)||0));
          if(t>top) top=t;
        }));
        return { date:l.date.slice(5), top };
      });
    if (!pts.length) return;
    const cid='c-lift-'+ex.replace(/\W+/g,'-');
    lc.innerHTML+=`<div class="card"><h2>${escapeHtml(ex)} — Top Weight</h2><div class="chart-wrap"><canvas id="${cid}"></canvas></div></div>`;
    setTimeout(()=>makeLineChart(cid, pts.map(p=>p.date), pts.map(p=>p.top), '#8b85ff'), 0);
  });
}

// ── Goals ─────────────────────────────────────────────────────────────────────
function renderGoals() {
  const goals=getGoals(), logs=getLogs(), weekStart=daysAgoStr(6);
  const recent=getDayRecords(logs).filter(r=>r.date>=weekStart);
  const avg=k=>{ const v=recent.filter(l=>l[k]); return v.length?v.reduce((s,l)=>s+l[k],0)/v.length:0; };
  const wWeek=logs.filter(l=>l.date>=weekStart&&getWorkoutBlocks(l.workout).length).length;
  const topW={};
  logs.forEach(l=>getWorkoutBlocks(l.workout).forEach(b=>b.lifts?.forEach(lf=>{
    const top=Math.max(0,...lf.sets.map(s=>parseFloat(s.weight)||0));
    if(!topW[lf.exercise]||top>topW[lf.exercise]) topW[lf.exercise]=top;
  })));
  const LIFTS=['Squat','Bench Press','Deadlift','Overhead Press','Barbell Row'];
  const goalItem=(label,key,cur,unit='',fmt=v=>Math.round(v))=>{
    const g=goals[key], pct=g?Math.min(100,(cur/g)*100):0;
    return `<div class="goal-item"><div class="goal-item-header"><span>${label}</span><span>${isNaN(cur)||!cur?'—':fmt(cur)}${unit} / ${g?escapeHtml(g)+unit:'—'}</span></div>
      <div class="progress-bar-wrap"><div class="progress-bar-fill${pct>=100?' over':''}" style="width:${pct}%"></div></div></div>`;
  };
  document.getElementById('goals-display').innerHTML=`
    <div class="card"><h2>Daily Targets (7-day avg)</h2>
      ${goalItem('Bodyweight','bodyweight',avg('bodyweight'),' lbs')}
      ${goalItem('Protein','protein',avg('protein'),' g')}
      ${goalItem('Calories','calories',avg('calories'),' cal')}
      ${goalItem('Sleep','sleep',avg('sleep'),' hrs',v=>v.toFixed(1))}
      ${goalItem('Workouts / week','workoutsPerWeek',wWeek,'')}
    </div>
    <div class="card"><h2>Lift Goals (all-time top)</h2>
      ${LIFTS.map(ex=>goalItem(ex,ex.replace(/\s+/g,'_').toLowerCase(),topW[ex]||0,' lbs')).join('')}
    </div>`;
  const LKEYS=LIFTS.map(ex=>ex.replace(/\s+/g,'_').toLowerCase());
  document.getElementById('goals-form').innerHTML=`
    <div class="card"><h2>Set Goals</h2>
      <div class="goals-grid">
        <div><label>Bodyweight</label><input type="number" id="g-bodyweight"      value="${escapeHtml(goals.bodyweight||'')}"></div>
        <div><label>Protein (g)</label><input type="number" id="g-protein"         value="${escapeHtml(goals.protein||'')}"></div>
        <div><label>Calories</label>   <input type="number" id="g-calories"        value="${escapeHtml(goals.calories||'')}"></div>
        <div><label>Sleep (hrs)</label><input type="number" id="g-sleep" step=".5" value="${escapeHtml(goals.sleep||'')}"></div>
        <div><label>Workouts/wk</label><input type="number" id="g-workoutsPerWeek" value="${escapeHtml(goals.workoutsPerWeek||'')}"></div>
      </div>
      <hr class="divider"><h3>Lift Goals (lbs)</h3>
      <div class="goals-grid">
        ${LIFTS.map(ex=>`<div><label>${ex}</label><input type="number" id="g-${ex.replace(/\s+/g,'_').toLowerCase()}" value="${escapeHtml(goals[ex.replace(/\s+/g,'_').toLowerCase()]||'')}"></div>`).join('')}
      </div>
      <button class="btn btn-primary" id="save-goals-btn" style="margin-top:14px;width:100%">Save Goals</button>
    </div>`;
  document.getElementById('save-goals-btn').addEventListener('click',()=>{
    const g={};
    ['bodyweight','protein','calories','sleep','workoutsPerWeek',...LKEYS].forEach(k=>{
      const v=parseFloat(document.getElementById('g-'+k)?.value);
      if(!isNaN(v)) g[k]=v;
    });
    setGoals(g); toast('Goals saved!'); renderGoals();
  });
}

// ── Muscle Map ────────────────────────────────────────────────────────────────
function getMuscleSessionCounts() {
  const wl=getLogs().filter(l=>l.date>=daysAgoStr(6));
  const counts={};
  MUSCLE_GROUPS.forEach(m=>counts[m]=0);
  wl.forEach(l=>{
    const dayMuscles=new Set();
    getWorkoutBlocks(l.workout).forEach(b=>b.lifts?.forEach(lf=>{
      (MUSCLE_MAP[lf.exercise]||[]).forEach(m=>dayMuscles.add(m));
    }));
    dayMuscles.forEach(m=>{ if(counts[m]!==undefined) counts[m]++; });
  });
  return counts;
}

const BODY_MUSCLES_JS = 'https://unpkg.com/body-muscles@1.0.0/dist/umd/body-muscles.umd.min.js';
let _frontChart = null, _backChart = null;

function initBodyCharts() {
  const lib = window.BodyMuscles;
  if (!lib) return;
  const { BodyChart, ViewSide } = lib;
  if (!BodyChart || !ViewSide) return;
  const frontEl = document.getElementById('muscle-front-view');
  const backEl  = document.getElementById('muscle-back-view');
  if (!frontEl || !backEl) return;
  try {
    frontEl.innerHTML = '';
    backEl.innerHTML  = '';
    _frontChart = new BodyChart(frontEl, { view: ViewSide.FRONT, bodyState: {} });
    _backChart  = new BodyChart(backEl,  { view: ViewSide.BACK,  bodyState: {} });
  } catch(e) { console.warn('BodyChart init:', e); }
}

function buildBodyState(counts) {
  const state = {};
  MUSCLE_GROUPS.forEach(group => {
    const intensity = counts[group] >= 2 ? 8 : counts[group] === 1 ? 4 : 0;
    (MUSCLE_ID_MAP[group] || []).forEach(id => {
      if (state[id] === undefined || intensity > state[id].intensity) {
        state[id] = { intensity, selected: false };
      }
    });
  });
  return state;
}

async function renderMuscleMap() {
  const counts = getMuscleSessionCounts();
  document.getElementById('muscle-grid').innerHTML = MUSCLE_GROUPS.map(m => {
    const n = counts[m];
    return `<div class="muscle-chip ${n>=2?'hit2':n===1?'hit1':'hit0'}">${m}<br><small style="opacity:.65">${n}×</small></div>`;
  }).join('');

  try { await loadScript(BODY_MUSCLES_JS); } catch { return; } // offline: the grid above still works
  if (!_frontChart || !_backChart) initBodyCharts();
  if (_frontChart && _backChart) {
    const bodyState = buildBodyState(counts);
    _frontChart.update({ bodyState });
    _backChart.update({ bodyState });
    // Override library colors with green/yellow per design
    Object.entries(bodyState).forEach(([id, { intensity }]) => {
      const color = intensity >= 8 ? '#22c55e' : intensity >= 4 ? '#f59e0b' : null;
      if (!color) return;
      const path = _frontChart.musclePaths.get(id) || _backChart.musclePaths.get(id);
      if (path) { path.setAttribute('fill', color); path.style.fillOpacity = '1'; }
    });
  }
}

// ── Health tab ────────────────────────────────────────────────────────────────
const X_BTN = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

// Returns the unified food log array for a health-day object.
// New format: foodLog: [{note, calories, protein}]
// Legacy compat: merges old proteinLog / calorieLog arrays.
function getFoodLog(health) {
  if (health.foodLog) return health.foodLog;
  const pLog = (health.proteinLog || []).map(e => ({ note: entryNote(e), protein: entryVal(e), calories: 0 }));
  const cLog = (health.calorieLog || []).map(e => ({ note: entryNote(e), calories: entryVal(e), protein: 0 }));
  return [...pLog, ...cLog];
}

function renderHealth() {
  const today   = getTodayStr();
  const isToday = healthViewDate === today;
  const health  = getHealthDay(healthViewDate);
  const goals   = getGoals();
  const pGoal   = goals.protein  || 150;
  const cGoal   = goals.calories || 2500;
  const sGoal   = goals.sleep    || 8;

  const foodLog  = getFoodLog(health);
  const pTotal   = foodLog.reduce((s,e) => s + (e.protein  || 0), 0);
  const cTotal   = foodLog.reduce((s,e) => s + (e.calories || 0), 0);

  const dateLabel = isToday ? `Today · ${fmtDateShort(healthViewDate)}` : fmtDate(healthViewDate);

  const foodRows = foodLog.map((e, i) => `
    <div class="health-log-row">
      <span class="health-log-note">${escapeHtml(e.note) || '<span style="opacity:.35">—</span>'}</span>
      <span class="health-log-cal">${e.calories ? Math.round(e.calories)+' cal' : '—'}</span>
      <span class="health-log-pro">${e.protein  ? Math.round(e.protein)+'g'    : '—'}</span>
      ${isToday ? `<button class="btn btn-ghost btn-sm btn-icon" onclick="removeFoodEntry(${i})">${X_BTN}</button>` : ''}
    </div>`).join('');

  const container = document.getElementById('tab-health');
  container.innerHTML = `
    <div class="top-bar">
      <h1 style="margin:0">Health</h1>
      <div class="health-date-nav">
        <button class="btn btn-ghost btn-sm btn-icon" onclick="shiftHealthDate(-1)" title="Previous day">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <span class="health-date-label">${dateLabel}</span>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="shiftHealthDate(1)" title="Next day" ${isToday?'disabled':''}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>

    <div class="card">
      <div class="health-stat-tiles">
        <div class="health-stat-tile">
          <div class="health-stat-emoji">🔥</div>
          <div class="health-stat-num" style="color:var(--amber)">${Math.round(cTotal)}</div>
          <div class="health-stat-sub">of ${cGoal} cal</div>
          <div class="health-stat-bar"><div class="health-stat-fill" style="width:${Math.min(100,cGoal?cTotal/cGoal*100:0).toFixed(1)}%;background:var(--amber)"></div></div>
        </div>
        <div class="health-stat-tile">
          <div class="health-stat-emoji">🥩</div>
          <div class="health-stat-num" style="color:var(--green)">${Math.round(pTotal)}g</div>
          <div class="health-stat-sub">of ${pGoal}g protein</div>
          <div class="health-stat-bar"><div class="health-stat-fill" style="width:${Math.min(100,pGoal?pTotal/pGoal*100:0).toFixed(1)}%;background:var(--green)"></div></div>
        </div>
      </div>

      <div class="health-log-header ${isToday?'':'no-del'}">
        <span>Description</span><span>Calories</span><span>Protein</span>${isToday?'<span></span>':''}
      </div>
      <div class="health-log-list ${isToday?'':'no-del'}">${foodRows || '<div style="color:var(--text2);font-size:13px;padding:8px 0">No entries yet.</div>'}</div>

      ${isToday ? `<div class="health-add-row" style="margin-top:10px">
        <input type="text"   id="food-note" placeholder="Description" style="flex:2;min-width:0">
        <input type="number" id="food-cal"  placeholder="cal" inputmode="numeric" style="width:64px;flex-shrink:0">
        <input type="number" id="food-pro"  placeholder="g"   inputmode="numeric" style="width:56px;flex-shrink:0">
        <button class="btn btn-primary btn-sm" onclick="addFoodEntry()">+ Add</button>
      </div>` : ''}
    </div>

    <div class="card">
      <h2>Daily Metrics</h2>
      <div class="stats-grid" style="margin-top:10px">
        <div>
          <label>Bodyweight (lbs)</label>
          <input type="number" id="health-bw" placeholder="185" inputmode="decimal" value="${escapeHtml(health.bodyweight||'')}" ${isToday?'':'readonly'}>
        </div>
        <div>
          <label>Sleep last night (hrs)</label>
          <input type="number" id="health-sleep" placeholder="${escapeHtml(sGoal)}" inputmode="decimal" step="0.5" value="${escapeHtml(health.sleep||'')}" ${isToday?'':'readonly'}>
        </div>
      </div>
      ${isToday?`<button class="btn btn-primary btn-sm" style="width:100%;margin-top:12px" onclick="saveHealthMetrics()">Save</button>`:''}
    </div>`;
}

window.shiftHealthDate = delta => {
  const d = new Date(healthViewDate + 'T12:00:00');
  d.setDate(d.getDate() + delta);
  const shifted = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  if (shifted > getTodayStr()) return;
  healthViewDate = shifted;
  renderHealth();
};

window.addFoodEntry = () => {
  const noteEl = document.getElementById('food-note');
  const calEl  = document.getElementById('food-cal');
  const proEl  = document.getElementById('food-pro');
  const cal    = parseFloat(calEl.value) || 0;
  const pro    = parseFloat(proEl.value) || 0;
  if (!cal && !pro) { calEl.focus(); return; }
  const health = getHealthDay(healthViewDate);
  health.foodLog = [...getFoodLog(health), { note: noteEl.value.trim(), calories: cal, protein: pro }];
  // Clear old-format keys so we don't double-count
  delete health.proteinLog; delete health.calorieLog;
  saveHealthDay(healthViewDate, health);
  noteEl.value = ''; calEl.value = ''; proEl.value = '';
  renderHealth();
};

window.removeFoodEntry = idx => {
  const health = getHealthDay(healthViewDate);
  const log = getFoodLog(health);
  log.splice(idx, 1);
  health.foodLog = log;
  delete health.proteinLog; delete health.calorieLog;
  saveHealthDay(healthViewDate, health);
  renderHealth();
};

window.saveHealthMetrics = () => {
  const bw    = parseFloat(document.getElementById('health-bw')?.value)    || null;
  const sleep = parseFloat(document.getElementById('health-sleep')?.value) || null;
  saveHealthDay(healthViewDate, { bodyweight: bw, sleep });
  toast('Saved!', 'success');
};

// ── Templates ─────────────────────────────────────────────────────────────────
function renderTemplates() {
  const templates = getTemplates();
  const container = document.getElementById('templates-list');
  if (!templates.length) {
    container.innerHTML=`<div class="empty-state"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><p>No templates yet.</p></div>`;
    return;
  }
  container.innerHTML = templates.map(t=>`
    <div class="template-card">
      <div class="template-card-header">
        <strong>${escapeHtml(t.name)}</strong>
        <div style="display:flex;gap:6px">
          <button class="btn btn-ghost btn-sm" data-edit-template="${escapeHtml(t.id)}">Edit</button>
          <button class="btn btn-danger btn-sm" data-delete-template="${escapeHtml(t.id)}">Delete</button>
        </div>
      </div>
      <div class="template-exercises">${t.exercises.map(e=>`<span class="ex-chip">${escapeHtml(e.exercise||e)} <span style="opacity:.6;font-size:10px">${escapeHtml(e.sets||'')}${e.sets?'×':''}</span></span>`).join('')}</div>
    </div>`).join('');
  container.querySelectorAll('[data-edit-template]').forEach(b=>b.addEventListener('click',()=>editTemplate(b.dataset.editTemplate)));
  container.querySelectorAll('[data-delete-template]').forEach(b=>b.addEventListener('click',()=>deleteTemplate(b.dataset.deleteTemplate)));
}
const deleteTemplate = id => { setTemplates(getTemplates().filter(t=>t.id!==id)); renderTemplates(); toast('Deleted'); };
const editTemplate   = id => { const t=getTemplates().find(t=>t.id===id); if(t) openTemplateModal(t); };

function openTemplateModal(existing=null) {
  const overlay = document.createElement('div');
  overlay.className='modal-overlay';
  overlay.innerHTML=`
    <div class="modal">
      <h2>${existing?'Edit':'New'} Template</h2>
      <label>Name</label>
      <input id="tmpl-name" type="text" placeholder="Push Day A" value="${escapeHtml(existing?.name||'')}" style="margin-bottom:12px">
      <label>Exercises</label>
      <div id="tmpl-exercises" style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
        ${(existing?.exercises||[]).map(e=>buildTmplRow(e)).join('')}
      </div>
      <button class="btn btn-ghost btn-sm" id="tmpl-add-ex" style="width:100%;margin-bottom:16px">+ Add Exercise</button>
      <div style="display:flex;gap:8px">
        <button class="btn btn-primary" id="tmpl-save" style="flex:1">Save</button>
        <button class="btn btn-ghost"   id="tmpl-cancel">Cancel</button>
      </div>
    </div>`;
  overlay.querySelector('#tmpl-add-ex').addEventListener('click',()=>{
    const d=document.createElement('div'); d.innerHTML=buildTmplRow('');
    overlay.querySelector('#tmpl-exercises').appendChild(d.firstElementChild);
  });
  overlay.querySelector('#tmpl-cancel').addEventListener('click',()=>overlay.remove());
  overlay.querySelector('#tmpl-save').addEventListener('click',()=>{
    const name=overlay.querySelector('#tmpl-name').value.trim(); if(!name) return;
    const exercises=[...overlay.querySelectorAll('.tmpl-ex-select')].map(s=>{
      const row=s.closest('.tmpl-ex-row');
      return { exercise: s.value, sets: parseInt(row?.querySelector('.tmpl-sets-input')?.value)||3 };
    }).filter(e=>e.exercise);
    const ts=getTemplates();
    if(existing){ const i=ts.findIndex(t=>t.id===existing.id); if(i>=0) ts[i]={...existing,name,exercises}; }
    else ts.push({id:Date.now().toString(),name,exercises});
    setTemplates(ts); overlay.remove(); renderTemplates(); renderLogDay(); toast('Template saved!');
  });
  document.body.appendChild(overlay);
  overlay.addEventListener('click',e=>{ if(e.target===overlay) overlay.remove(); });
}
function buildTmplRow(ex='') {
  const val  = ex.exercise||ex||'';
  const sets = ex.sets||3;
  return `<div class="tmpl-ex-row" style="display:flex;gap:6px;align-items:center">
    <select class="tmpl-ex-select" style="flex:1">${EXERCISES_SORTED.map(e=>`<option value="${e}"${e===val?' selected':''}>${e}</option>`).join('')}</select>
    <input type="number" class="tmpl-sets-input" value="${escapeHtml(sets)}" min="1" max="10" style="width:48px;text-align:center" title="Sets">
    <span style="font-size:11px;color:var(--text2)">sets</span>
    <button class="btn btn-ghost btn-sm btn-icon" onclick="this.closest('.tmpl-ex-row').remove()">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button></div>`;
}

// ── Wagers ────────────────────────────────────────────────────────────────────
function checkWagersOnSave() {
  const today = getTodayStr();
  const profile = getProfile();
  if (!profile) return;
  const wagers = getWagers();
  let changed = false;
  wagers.forEach(w => {
    if (w.owner === profile.name && w.status === 'active' && w.deadline >= today) {
      w.status = 'won';
      w.completedDate = today;
      changed = true;
      const code = profile.familyCode;
      if (db && code) pushWager(code, w);
    }
  });
  if (changed) {
    setWagers(wagers);
    toast('Wager marked as won!');
    if (document.getElementById('tab-leaderboard').classList.contains('active')) renderLeaderboard();
  }
}

function renderWagers() {
  const profile = getProfile();
  const myName  = profile?.name || '';
  const all     = [...remoteWagers, ...getWagers()];
  // De-dupe by id (remote wins)
  const seen = new Set();
  const wagers = all.filter(w => { if (seen.has(w.id)) return false; seen.add(w.id); return true; });

  const active  = wagers.filter(w => w.status === 'active');
  const past    = wagers.filter(w => w.status !== 'active');

  const statusBadge = w => {
    if (w.status === 'won')  return `<span class="wager-badge won">${svgI('check',10,'#22c55e')} Won</span>`;
    if (w.status === 'lost') return `<span class="wager-badge lost">Lost</span>`;
    const overdue = w.deadline < getTodayStr();
    return overdue ? `<span class="wager-badge overdue">Overdue</span>` : `<span class="wager-badge active">Active</span>`;
  };

  const wagerCard = w => `
    <div class="wager-card">
      <div class="wager-card-top">
        <div class="wager-info">
          <div class="wager-stake">${svgI('dollar-sign',13,'#f59e0b')} ${escapeHtml(w.stake)}</div>
          <div class="wager-desc">${escapeHtml(w.description)}</div>
          <div class="wager-meta">${escapeHtml(w.owner)} · due ${fmtDateShort(w.deadline)}</div>
        </div>
        ${statusBadge(w)}
      </div>
      ${w.owner === myName && w.status === 'active' ? `<button class="btn btn-ghost btn-sm wager-give-up" data-lose-wager="${escapeHtml(w.id)}">Give Up</button>` : ''}
    </div>`;

  return `
    <div class="card" style="margin-top:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <h2 style="margin:0">${svgI('dollar-sign',16,'#f59e0b')} Wagers</h2>
        <button class="btn btn-primary btn-sm" id="new-wager-btn">+ New Wager</button>
      </div>
      ${active.length ? active.map(wagerCard).join('') : '<p style="color:var(--text2);font-size:13px">No active wagers.</p>'}
      ${past.length ? `<details style="margin-top:10px"><summary style="color:var(--text2);font-size:13px;cursor:pointer">Past wagers (${past.length})</summary><div style="margin-top:8px">${past.map(wagerCard).join('')}</div></details>` : ''}
    </div>`;
}

function markWagerLost(id) {
  if (!confirm('Mark this wager as lost?')) return;
  const wagers = getWagers();
  const w = wagers.find(w => w.id === id);
  if (!w) return;
  w.status = 'lost';
  setWagers(wagers);
  const p = getProfile();
  if (db && p?.familyCode) pushWager(p.familyCode, w);
  renderLeaderboard();
  toast('Wager marked as lost.');
}

function openWagerModal() {
  if (!getProfile()) { openProfileModal(openWagerModal); return; } // wagers are tracked by name
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  const minDeadline = getTodayStr();
  overlay.innerHTML = `
    <div class="modal">
      <h2>${svgI('dollar-sign',18,'#f59e0b')} New Wager</h2>
      <p style="color:var(--text2);font-size:13px;margin-bottom:14px">Set a goal. If you log a workout before the deadline, you win. Otherwise, you owe the stakes.</p>
      <label>What you're wagering</label>
      <input id="wager-stake" type="text" placeholder="e.g. Buy dinner, do laundry…" style="margin-bottom:12px">
      <label>Goal / Challenge description</label>
      <input id="wager-desc" type="text" placeholder="e.g. Hit the gym 4× this week" style="margin-bottom:12px">
      <label>Deadline</label>
      <input id="wager-deadline" type="date" min="${minDeadline}" value="${minDeadline}" style="margin-bottom:16px">
      <div style="display:flex;gap:8px">
        <button class="btn btn-primary" id="wager-save" style="flex:1">Create Wager</button>
        <button class="btn btn-ghost"   id="wager-cancel">Cancel</button>
      </div>
    </div>`;
  overlay.querySelector('#wager-cancel').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', e => { if(e.target===overlay) overlay.remove(); });
  overlay.querySelector('#wager-save').addEventListener('click', () => {
    const stake    = overlay.querySelector('#wager-stake').value.trim();
    const desc     = overlay.querySelector('#wager-desc').value.trim();
    const deadline = overlay.querySelector('#wager-deadline').value;
    if (!stake || !desc || !deadline) { toast('Fill in all fields', 'error'); return; }
    const p = getProfile();
    const wager = {
      id:          Date.now().toString(),
      owner:       p?.name || 'Me',
      stake, description: desc, deadline,
      status:      'active',
      createdAt:   Date.now(),
    };
    setWagers([...getWagers(), wager]);
    if (db && p?.familyCode) pushWager(p.familyCode, wager);
    overlay.remove();
    renderLeaderboard();
    toast('Wager created!');
  });
  document.body.appendChild(overlay);
}

// ── History ───────────────────────────────────────────────────────────────────
function renderHistory() {
  const logs = getLogs().slice().sort((a,b)=>b.date.localeCompare(a.date));
  const container = document.getElementById('history-list');
  if (!logs.length) {
    container.innerHTML=`<div class="empty-state"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><p>No entries yet.</p></div>`;
    return;
  }
  container.innerHTML=logs.map(log=>{
    const blocks=getWorkoutBlocks(log.workout);
    const { protein, calories, bodyweight:bw, sleep:slp } = getDayStats(log.date, log);
    const wStr=blocks.map(b=>b.type==='cardio'?`${svgI('activity',13,'#22c55e')} ${escapeHtml(b.activity||'Cardio')}${b.distance?' · '+escapeHtml(b.distance)+' mi':''}`:`${svgI('dumbbell',13,'#6c63ff')} ${b.lifts?.length||0} exercises`).join(' + ');
    return `<div class="history-card">
      <div class="history-header">
        <div><div class="history-date">${fmtDate(log.date)}</div>${wStr?`<div class="history-workout">${wStr}</div>`:''}</div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-ghost btn-sm" data-edit-day="${escapeHtml(log.date)}">Edit</button>
          <button class="btn btn-danger btn-sm" data-delete-day="${escapeHtml(log.date)}">Delete</button>
        </div>
      </div>
      <div class="history-chips">
        ${bw?`<span class="stat-chip">${svgI('scale',12,'#60a5fa')} ${escapeHtml(bw)} lbs</span>`:''}
        ${protein?`<span class="stat-chip">🥩 ${Math.round(protein)}g</span>`:''}
        ${calories?`<span class="stat-chip">🔥 ${Math.round(calories)} cal</span>`:''}
        ${slp?`<span class="stat-chip">${svgI('moon',12,'#818cf8')} ${escapeHtml(slp)}h</span>`:''}
      </div>
    </div>`;
  }).join('');
  container.querySelectorAll('[data-edit-day]').forEach(b=>b.addEventListener('click',()=>{ showTab('log'); renderLogDay(b.dataset.editDay); }));
  container.querySelectorAll('[data-delete-day]').forEach(b=>b.addEventListener('click',()=>deleteHistoryEntry(b.dataset.deleteDay)));
}
const deleteHistoryEntry = date => {
  if (!confirm(`Delete workout entry for ${fmtDate(date)}?`)) return;
  const logs = getLogs().filter(l=>l.date!==date);
  setLogs(logs);
  // resync leaderboard score after deletion
  const profile=getProfile();
  if (profile?.familyCode&&db) {
    syncLeaderboardEntry(profile.familyCode,profile,calcPoints(logs,getGoals()),logs.filter(l=>getWorkoutBlocks(l.workout).length).length);
  }
  renderHistory();
  toast('Entry deleted');
};

// ── Leaderboard ───────────────────────────────────────────────────────────────
let leaderboardData = [];
function renderLeaderboard() {
  const p=getProfile();
  document.getElementById('lb-family-code').value=p?.familyCode||'';
  const logs=getLogs(), goals=getGoals();
  const myScore=calcPoints(logs,goals), myWork=logs.filter(l=>getWorkoutBlocks(l.workout).length).length;
  const local={name:p?.name||'You',color:p?.color||'#6c63ff',score:myScore,workouts:myWork};
  renderLbRows([...leaderboardData.filter(m=>m.name!==p?.name),local]);

  // Wagers section
  const wagersHtml = renderWagers();
  const existing = document.getElementById('wagers-section');
  if (existing) {
    existing.outerHTML = `<div id="wagers-section">${wagersHtml}</div>`;
  } else {
    const lb = document.getElementById('tab-leaderboard');
    const wagDiv = document.createElement('div');
    wagDiv.id = 'wagers-section';
    wagDiv.innerHTML = wagersHtml;
    lb.appendChild(wagDiv);
  }
  document.getElementById('new-wager-btn')?.addEventListener('click', openWagerModal);
  document.querySelectorAll('[data-lose-wager]').forEach(b=>b.addEventListener('click',()=>markWagerLost(b.dataset.loseWager)));
}
function renderLbRows(members) {
  const sorted=[...members].sort((a,b)=>b.score-a.score);
  const ranks=['1','2','3'];
  document.getElementById('lb-list').innerHTML=sorted.map((m,i)=>`
    <div class="lb-row">
      <div class="lb-rank">${ranks[i]||i+1}</div>
      <div class="lb-avatar" style="background:${safeColor(m.color)}" data-user="${escapeHtml(m.name)}" data-color="${safeColor(m.color)}">${escapeHtml(initialOf(m.name))}</div>
      <div class="lb-info">
        <div class="lb-name" data-user="${escapeHtml(m.name)}" data-color="${safeColor(m.color)}">${escapeHtml(m.name)}</div>
        <div class="lb-sub">${Number(m.workouts)||0} workout${m.workouts!==1?'s':''}</div>
      </div>
      <div class="lb-score">${Number(m.score)||0}<span class="lb-score-unit"> pts</span></div>
    </div>`).join('');
}

// ── Template seeding ──────────────────────────────────────────────────────────
function seedDefaultTemplates() {
  if (ls.get('ironlog_templates_seeded')) return;
  const defaults = [
    {
      id: 'tpl-push', name: 'Push',
      exercises: [
        { exercise: 'Bench Press',               sets: 4 },
        { exercise: 'Incline Dumbbell Press',     sets: 3 },
        { exercise: 'Cable Fly',                  sets: 3 },
        { exercise: 'Lateral Raise',              sets: 4 },
        { exercise: 'Dumbbell Shoulder Press',    sets: 3 },
        { exercise: 'Tricep Pushdown',            sets: 3 },
        { exercise: 'Overhead Tricep Extension',  sets: 3 },
      ],
    },
    {
      id: 'tpl-pull', name: 'Pull',
      exercises: [
        { exercise: 'Chest-Supported Row',    sets: 4 },
        { exercise: 'Lat Pulldown',           sets: 4 },
        { exercise: 'Single-Arm Row',         sets: 3 },
        { exercise: 'Dumbbell Pullover',      sets: 3 },
        { exercise: 'Face Pull',              sets: 4 },
        { exercise: 'EZ Bar Curl',            sets: 3 },
        { exercise: 'Incline Dumbbell Curl',  sets: 3 },
        { exercise: 'Crunch',                 sets: 3 },
      ],
    },
    {
      id: 'tpl-legs', name: 'Legs',
      exercises: [],
    },
    {
      id: 'tpl-upper', name: 'Upper',
      exercises: [
        { exercise: 'Incline Bench Press',  sets: 3 },
        { exercise: 'Cable Fly',            sets: 3 },
        { exercise: 'Cable Row',            sets: 3 },
        { exercise: 'Lat Pulldown',         sets: 3 },
        { exercise: 'Lateral Raise',        sets: 4 },
        { exercise: 'Rear Delt Fly',        sets: 3 },
        { exercise: 'Hammer Curl',          sets: 3 },
        { exercise: 'Skull Crusher',        sets: 3 },
      ],
    },
    {
      id: 'tpl-lower', name: 'Lower',
      exercises: [
        { exercise: 'Leg Curl',              sets: 4 },
        { exercise: 'Romanian Deadlift',     sets: 4 },
        { exercise: 'Hack Squat',            sets: 3 },
        { exercise: 'Bulgarian Split Squat', sets: 3 },
        { exercise: 'Seated Calf Raise',     sets: 4 },
        { exercise: 'Hanging Leg Raise',     sets: 3 },
      ],
    },
  ];
  defaults[2].exercises = [
    { exercise: 'Leg Curl',             sets: 3 },
    { exercise: 'Squat',                sets: 4 },
    { exercise: 'Leg Press',            sets: 3 },
    { exercise: 'Romanian Deadlift',    sets: 3 },
    { exercise: 'Lunge',                sets: 3 },
    { exercise: 'Calf Raise',           sets: 4 },
  ];
  const existing = getTemplates();
  const existingIds = new Set(existing.map(t=>t.id));
  const toAdd = defaults.filter(t=>!existingIds.has(t.id));
  if (toAdd.length) setTemplates([...existing, ...toAdd]);
  ls.set('ironlog_templates_seeded', true);
}

// ── Init ──────────────────────────────────────────────────────────────────────
// Leaderboard, feed and wagers live in Firebase; only loaded with a family code.
async function connectFamily() {
  const code = getProfile()?.familyCode;
  if (!code) return;
  await initFirebase();
  if (!db || getProfile()?.familyCode !== code) return;
  const activeOnly = (id, render) => { if (document.getElementById('tab-'+id).classList.contains('active')) render(); };
  subscribeLeaderboard(code, members=>{ leaderboardData=members; activeOnly('leaderboard', renderLeaderboard); });
  subscribeToFeed(code, items=>{ remoteFeedData=items; activeOnly('home', renderHome); });
  subscribeToWagers(code, items=>{ remoteWagers=items; activeOnly('leaderboard', renderLeaderboard); });
  // Push current score so family members see us immediately
  const logs=getLogs();
  syncLeaderboardEntry(code,getProfile(),calcPoints(logs,getGoals()),logs.filter(l=>getWorkoutBlocks(l.workout).length).length);
}

function initFitness() {
  seedDefaultTemplates();
  renderLogDay();
  renderSidebarProfile();
  document.getElementById('new-template-btn').addEventListener('click', () => openTemplateModal());
  document.querySelectorAll('.toggle-btn[data-range]').forEach(btn=>
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.toggle-btn[data-range]').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active'); renderProgress();
    }));
  document.getElementById('lb-save-code').addEventListener('click',()=>{
    const code=document.getElementById('lb-family-code').value.trim().toUpperCase();
    const save=()=>{
      setProfile({ ...getProfile(), familyCode:code });
      renderLeaderboard(); connectFamily();
      toast('Family code saved!', 'success');
    };
    if (getProfile()) save(); else openProfileModal(save);
  });
  connectFamily();
}
