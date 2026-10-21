const { get: blobGet, put: blobPut } = require('@vercel/blob');
const { parseCalendar } = require('./ical-parser.js');
const ttlMs = 15 * 60 * 1000;
const staleMs = 6 * 60 * 60 * 1000;
const snapshotVersion = 2;
const maxBytes = 1024 * 1024;
const envNames = Object.freeze({ lima: 'ICAL_URL_LIMA', terra: 'ICAL_URL_TERRA', tangerina: 'ICAL_URL_TANGERINA', 'beija-flor': 'ICAL_URL_BEIJA_FLOR', bromelia: 'ICAL_URL_BROMELIA' });
const pending = new Map();
const memory = new Map();
function blobStore() {
  return {
    async read(key) {
      const result = await blobGet(`availability/${key}.json`, { access: 'private', useCache: false });
      return result?.statusCode === 200 ? JSON.parse(await new Response(result.stream).text()) : null;
    },
    async write(key, value) {
      await blobPut(`availability/${key}.json`, JSON.stringify(value), { access: 'private', allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
    }
  };
}
const memoryStore = { read: async key => memory.get(key) || null, write: async (key, value) => { memory.set(key, value); } };
async function fetchFeed(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000), redirect: 'error', headers: { 'User-Agent': 'QuintaDosLaranjais-Availability/1.0', Accept: 'text/calendar,text/plain' } });
  if (!response.ok) throw new Error('Resposta iCal indisponível');
  const type = response.headers.get('content-type') || '';
  if (!/text\/calendar|text\/plain|application\/octet-stream/i.test(type)) throw new Error('Formato iCal inesperado');
  const length = Number(response.headers.get('content-length'));
  if (length > maxBytes) throw new Error('Calendário iCal excede o limite');
  const reader = response.body.getReader();
  const chunks = []; let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) { await reader.cancel(); throw new Error('Calendário iCal excede o limite'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total); let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder().decode(bytes);
}
function validateFeedUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.hostname !== 'www.airbnb.com' || !/^\/calendar\/ical\/\d+\.ics$/.test(url.pathname) || url.username || url.password) throw new Error('Origem iCal inválida');
  return url.toString();
}
function createAvailabilityService(options = {}) {
  const now = options.now || Date.now;
  const store = options.store || (process.env.BLOB_READ_WRITE_TOKEN ? blobStore() : process.env.VERCEL ? null : memoryStore);
  const urlFor = options.urlFor || (key => process.env[envNames[key]]);
  const fetcher = options.fetcher || fetchFeed;
  const retries = options.retries ?? 1;
  async function refresh(key) {
    const started = now();
    const configuredUrl = urlFor(key);
    if (!configuredUrl) return null;
    let failure;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const url = validateFeedUrl(configuredUrl);
        const response = await fetcher(url);
        const source = typeof response === 'string' ? response : response.ok && /text\/calendar|text\/plain|application\/octet-stream/i.test(response.headers.get('content-type') || '') ? await response.text() : '';
        const periods = parseCalendar(source);
        const value = { version: snapshotVersion, periods, syncedAt: now() };
        await store.write(key, value);
        console.info('iCal sync ok', { chalet: key, durationMs: now() - started, periods: periods.length });
        return value;
      } catch (error) {
        failure = error;
        if (attempt < retries) await new Promise(resolve => setTimeout(resolve, 250 * (attempt + 1)));
      }
    }
    console.warn('iCal sync failed', { chalet: key, durationMs: now() - started, error: failure?.message?.replace(/https?:\/\/\S+/g, '[URL]') || 'unknown' });
    return null;
  }
  async function get(key) {
    if (!Object.hasOwn(envNames, key) || !store) return { status: 'unknown', periods: [] };
    let snapshot = null;
    try { snapshot = await store.read(key); } catch { /* Storage failure is indeterminate. */ }
    if (!snapshot || snapshot.version !== snapshotVersion || !Array.isArray(snapshot.periods) || !Number.isFinite(snapshot.syncedAt)) snapshot = null;
    if (!snapshot || now() - snapshot.syncedAt >= ttlMs) {
      if (!pending.has(key)) pending.set(key, refresh(key).finally(() => pending.delete(key)));
      const updated = await pending.get(key);
      if (updated) snapshot = updated;
    }
    if (!snapshot) return { status: 'unknown', periods: [] };
    return { status: now() - snapshot.syncedAt >= staleMs ? 'stale' : 'fresh', periods: snapshot.periods, syncedAt: snapshot.syncedAt };
  }
  return { get, getAll: async keys => Object.fromEntries(await Promise.all(keys.map(async key => [key, await get(key)]))) };
}
module.exports = { createAvailabilityService, validateFeedUrl, envNames, ttlMs, staleMs, memoryStore };
