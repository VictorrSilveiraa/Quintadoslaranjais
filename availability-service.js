// Disponibilidade dos chalés a partir do PMS Hospedin.
// O snapshot guarda só noites ocupadas (sem dados de hóspedes) e fica na loja
// Vercel Blob privada; em desenvolvimento, na memória do processo.
const { get: blobGet, put: blobPut } = require('@vercel/blob');
const { createHospedinClient } = require('./hospedin-client.js');
const { placeIds } = require('./hospedin-places.js');

const ttlMs = 5 * 60 * 1000;
const staleMs = 60 * 60 * 1000;
const snapshotVersion = 3;
const horizonMonths = 15;
const marginDays = 7;
const permanentFailures = new Set(['not_configured', 'unauthorized', 'forbidden', 'rate_limited', 'invalid_input']);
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

function todayInFortaleza(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms)).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
function addDays(value, count) {
  const date = new Date(`${value}T00:00:00Z`); date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}
// A API do site aceita datas até 15 meses à frente (availability-api.js).
function coverageFor(today) {
  const required = new Date(`${today}T00:00:00Z`); required.setUTCMonth(required.getUTCMonth() + horizonMonths);
  const requiredDay = required.toISOString().slice(0, 10);
  return { from: today, to: addDays(requiredDay, marginDays), required: requiredDay };
}

function validSnapshot(snapshot, placeId, today) {
  return snapshot?.version === snapshotVersion && snapshot.source === 'hospedin' && snapshot.placeId === placeId
    && Array.isArray(snapshot.periods) && Number.isFinite(snapshot.syncedAt)
    && typeof snapshot.coverage?.from === 'string' && typeof snapshot.coverage?.to === 'string'
    && snapshot.coverage.from <= today && snapshot.coverage.to >= coverageFor(today).required;
}

function createAvailabilityService(options = {}) {
  const now = options.now || Date.now;
  const store = options.store || (process.env.BLOB_READ_WRITE_TOKEN ? blobStore() : process.env.VERCEL ? null : memoryStore);
  const placeIdFor = options.placeIdFor || (key => placeIds[key] ?? null);
  const retries = options.retries ?? 1;
  const retryDelayMs = options.retryDelayMs ?? 300;
  let client = options.client;
  const hospedin = () => (client ||= createHospedinClient());

  async function refresh(key, placeId) {
    const started = now();
    const { from, to } = coverageFor(todayInFortaleza(started));
    let failure;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const periods = await hospedin().occupiedPeriods(placeId, from, to);
        const value = { version: snapshotVersion, source: 'hospedin', placeId, periods, coverage: { from, to }, syncedAt: now() };
        await store.write(key, value);
        console.info('Hospedin sync ok', { chalet: key, durationMs: now() - started, periods: periods.length });
        return value;
      } catch (error) {
        failure = error;
        if (permanentFailures.has(error?.code)) break;
        if (attempt < retries) await new Promise(resolve => setTimeout(resolve, retryDelayMs * (attempt + 1)));
      }
    }
    // Só o código e o status: a mensagem do cliente nunca leva credenciais, mas o log fica mínimo.
    console.warn('Hospedin sync failed', { chalet: key, durationMs: now() - started, code: failure?.code || 'unknown', status: failure?.status });
    return null;
  }

  async function get(key) {
    const placeId = Object.hasOwn(placeIds, key) ? placeIdFor(key) : null;
    if (!placeId || !store) return { status: 'unknown', periods: [] };
    const today = todayInFortaleza(now());
    let snapshot = null;
    try { snapshot = await store.read(key); } catch { /* Falha de armazenamento é estado indeterminado. */ }
    if (!validSnapshot(snapshot, placeId, today)) snapshot = null;
    if (!snapshot || now() - snapshot.syncedAt >= ttlMs) {
      if (!pending.has(key)) pending.set(key, refresh(key, placeId).finally(() => pending.delete(key)));
      const updated = await pending.get(key);
      if (updated) snapshot = updated;
    }
    if (!snapshot) return { status: 'unknown', periods: [] };
    return { status: now() - snapshot.syncedAt >= staleMs ? 'stale' : 'fresh', periods: snapshot.periods, syncedAt: snapshot.syncedAt };
  }

  return { get, getAll: async keys => Object.fromEntries(await Promise.all(keys.map(async key => [key, await get(key)]))) };
}

module.exports = { createAvailabilityService, coverageFor, ttlMs, staleMs, memoryStore };
