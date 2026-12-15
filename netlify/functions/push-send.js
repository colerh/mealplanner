// Scheduled function (see netlify.toml) — runs hourly, checks every
// subscribed household's reminder preferences against its own local time,
// and sends a Web Push notification when one is due. Reminder content (the
// planned dinner, the shopping list) is read from the same sync blob the
// Sync feature already writes, which is why push reminders require Sync to
// be turned on: it's the only copy of plan/shopping data the server has.
const webpush = require('web-push');
const { openStore } = require('./_lib/blobs-store');

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function localParts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone, hour: 'numeric', hour12: false,
    weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
  });
  const map = Object.fromEntries(fmt.formatToParts(date).map(p => [p.type, p.value]));
  return {
    hour: Number(map.hour) % 24,
    weekdayIdx: WEEKDAY_SHORT.indexOf(map.weekday),
    dateStr: `${map.year}-${map.month}-${map.day}`,
  };
}

async function sendTo(pushStore, key, record, subscription, payload) {
  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload), {
      vapidDetails: {
        subject: 'mailto:noreply@mealplanner034.netlify.app',
        publicKey: process.env.VAPID_PUBLIC_KEY,
        privateKey: process.env.VAPID_PRIVATE_KEY,
      },
    });
    return true;
  } catch (err) {
    if (err.statusCode === 404 || err.statusCode === 410) {
      // Subscription is gone (browser data cleared, uninstalled, etc.) — prune it.
      record.subscriptions = record.subscriptions.filter(s => s.endpoint !== subscription.endpoint);
    } else {
      console.error(`push send failed for ${key}:`, err.message);
    }
    return false;
  }
}

exports.handler = async () => {
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
    console.warn('push-send: VAPID keys not configured, skipping run.');
    return { statusCode: 200, body: 'skipped (no VAPID keys)' };
  }

  const pushStore = openStore('mealplanner-push');
  const syncStore = openStore('mealplanner-sync');
  const now = new Date();

  const { blobs } = await pushStore.list({ prefix: 'codes/' });
  let sent = 0;

  for (const { key } of blobs) {
    const raw = await pushStore.get(key);
    if (!raw) continue;
    const record = JSON.parse(raw);
    if (!record.subscriptions?.length) continue;
    const timezone = record.timezone || 'America/Denver';
    const prefs = record.prefs || {};
    const lastSent = record.lastSent || {};
    let { hour, weekdayIdx, dateStr } = (() => {
      try { return localParts(now, timezone); } catch { return localParts(now, 'America/Denver'); }
    })();
    let changed = false;

    const code = key.replace(/^codes\//, '');
    const dinnerDue = prefs.dinnerReminder?.enabled && hour === prefs.dinnerReminder.hour && lastSent.dinner !== dateStr;
    const shoppingDue = prefs.shoppingReminder?.enabled && weekdayIdx === prefs.shoppingReminder.dayOfWeek && hour === prefs.shoppingReminder.hour && lastSent.shopping !== dateStr;
    if (!dinnerDue && !shoppingDue) continue;

    let appData = null;
    try {
      const rawSync = await syncStore.get(`codes/${code}`);
      appData = rawSync ? JSON.parse(rawSync) : null;
    } catch { /* no synced data yet */ }

    if (dinnerDue) {
      let body = "Nothing planned yet — tap to pick something.";
      if (appData) {
        const entry = (appData.mealPlan || []).find(e => e.date === dateStr && e.mealSlot?.toLowerCase() === 'dinner');
        const recipe = entry && (appData.recipes || []).find(r => r.id === entry.recipeId);
        if (recipe) body = `${recipe.title} — tap to view.`;
      }
      const payload = { title: "Tonight's Dinner", body, url: '/' };
      for (const sub of [...record.subscriptions]) { if (await sendTo(pushStore, key, record, sub, payload)) sent++; }
      lastSent.dinner = dateStr;
      changed = true;
    }

    if (shoppingDue) {
      const count = appData ? (appData.shoppingList || []).filter(i => !i.checked).length : 0;
      if (count > 0) {
        const payload = { title: 'Shopping Reminder', body: `${count} item${count === 1 ? '' : 's'} on your list — tap to review.`, url: '/' };
        for (const sub of [...record.subscriptions]) { if (await sendTo(pushStore, key, record, sub, payload)) sent++; }
      }
      lastSent.shopping = dateStr;
      changed = true;
    }

    if (changed) {
      record.lastSent = lastSent;
      await pushStore.set(key, JSON.stringify(record));
    }
  }

  return { statusCode: 200, body: `ok, sent ${sent}` };
};
