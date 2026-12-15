// Shared Netlify Blobs store opener. Zero-config auto-detection doesn't
// kick in for every deploy path (e.g. CLI-triggered deploys outside
// Netlify's own build pipeline), so fall back to explicit site/token
// config, which Netlify Blobs supports natively.
const { getStore } = require('@netlify/blobs');

function openStore(name) {
  const siteID = process.env.BLOBS_SITE_ID;
  const token = process.env.BLOBS_TOKEN;
  if (siteID && token) return getStore({ name, siteID, token });
  return getStore(name);
}

module.exports = { openStore };
