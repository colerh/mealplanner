// Looks up a scanned UPC/EAN barcode against Open Food Facts — a free,
// crowdsourced product database with no API key or subscription needed.
// Proxied server-side only to avoid CORS issues calling it from the browser.
async function fetchWithTimeout(url, ms) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'MealPlanner-PersonalUse/1.0' } });
  } finally {
    clearTimeout(timeout);
  }
}

exports.handler = async (event) => {
  const code = (event.queryStringParameters || {}).code;
  if (!code || !/^\d{6,14}$/.test(code)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing or invalid barcode.' }) };
  }

  try {
    const res = await fetchWithTimeout(`https://world.openfoodfacts.org/api/v2/product/${code}.json`, 8000);
    if (!res.ok) return { statusCode: 200, body: JSON.stringify({ found: false }) };
    const data = await res.json();
    const product = data?.status === 1 ? data.product : null;
    const name = product ? [product.product_name, product.brands].filter(Boolean).join(' — ') : null;
    return { statusCode: 200, body: JSON.stringify({ found: !!name, name: name || null }) };
  } catch {
    return { statusCode: 200, body: JSON.stringify({ found: false }) };
  }
};
