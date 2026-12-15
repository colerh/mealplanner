// Stores a device's Web Push subscription plus the household's reminder
// preferences, keyed by the same sync code used for cross-device data sync
// (push-send.js needs that code anyway to read the plan/shopping list when
// composing a reminder, so reminders require Sync to be turned on).
const { openStore } = require('./_lib/blobs-store');

const CODE_PATTERN = /^[a-z0-9_-]{4,64}$/;

function normalizeCode(raw) {
  return String(raw || '').trim().toLowerCase();
}

function store() {
  return openStore('mealplanner-push');
}

exports.handler = async (event) => {
  let payload;
  try { payload = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON body.' }) }; }
  const code = normalizeCode(payload.code);
  if (!CODE_PATTERN.test(code)) return { statusCode: 400, body: JSON.stringify({ error: 'Invalid sync code.' }) };

  const key = `codes/${code}`;

  if (event.httpMethod === 'POST') {
    if (!payload.subscription || !payload.subscription.endpoint) return { statusCode: 400, body: JSON.stringify({ error: 'Missing subscription.' }) };
    try {
      const raw = await store().get(key);
      const record = raw ? JSON.parse(raw) : { subscriptions: [], prefs: {} };
      record.subscriptions = (record.subscriptions || []).filter(s => s.endpoint !== payload.subscription.endpoint);
      record.subscriptions.push(payload.subscription);
      if (payload.prefs) record.prefs = payload.prefs;
      if (payload.timezone) record.timezone = payload.timezone;
      await store().set(key, JSON.stringify(record));
      return { statusCode: 200, body: JSON.stringify({ ok: true }) };
    } catch (err) {
      console.error(err);
      return { statusCode: 500, body: JSON.stringify({ error: 'Could not save push subscription.' }) };
    }
  }

  if (event.httpMethod === 'DELETE') {
    const endpoint = payload.endpoint;
    try {
      const raw = await store().get(key);
      if (raw) {
        const record = JSON.parse(raw);
        record.subscriptions = (record.subscriptions || []).filter(s => s.endpoint !== endpoint);
        await store().set(key, JSON.stringify(record));
      }
      return { statusCode: 200, body: JSON.stringify({ ok: true }) };
    } catch (err) {
      console.error(err);
      return { statusCode: 500, body: JSON.stringify({ error: 'Could not remove push subscription.' }) };
    }
  }

  return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
};
