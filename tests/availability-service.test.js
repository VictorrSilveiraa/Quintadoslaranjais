const test = require('node:test');
const assert = require('node:assert/strict');
const { createAvailabilityService, ttlMs, staleMs, coverageFor } = require('../server/availability-service.js');

const start = Date.parse('2026-12-17T12:00:00-03:00');
const placeIdFor = key => ({ lima: 7 })[key] ?? null;
function memory(initial) {
  let saved = initial;
  return { store: { read: async () => saved, write: async (_key, value) => { saved = value; } }, saved: () => saved };
}

test('reads Hospedin once, reuses the snapshot and keeps it when a refresh fails', async () => {
  let time = start, calls = 0;
  const { store } = memory();
  const client = { occupiedPeriods: async () => { calls++; if (calls > 1) throw Object.assign(new Error('offline'), { code: 'network' }); return [{ start: '2026-12-20', end: '2026-12-23' }]; } };
  const service = createAvailabilityService({ now: () => time, store, client, placeIdFor, retries: 0 });
  const first = await service.get('lima');
  assert.equal(first.status, 'fresh');
  assert.deepEqual(first.periods, [{ start: '2026-12-20', end: '2026-12-23' }]);
  assert.equal((await service.get('lima')).status, 'fresh');
  assert.equal(calls, 1);
  time += ttlMs + 1000;
  assert.equal((await service.get('lima')).status, 'fresh');
  assert.equal(calls, 2);
  time = start + staleMs + 1000;
  const stale = await service.get('lima');
  assert.equal(stale.status, 'stale');
  assert.deepEqual(stale.periods, first.periods);
});

test('asks Hospedin for the whole bookable window plus a safety margin', async () => {
  let asked;
  const client = { occupiedPeriods: async (...args) => { asked = args; return []; } };
  const service = createAvailabilityService({ now: () => start, store: memory().store, client, placeIdFor, retries: 0 });
  await service.get('lima');
  assert.deepEqual(asked, [7, '2026-12-17', '2028-03-24']);
  assert.deepEqual(coverageFor('2026-12-17'), { from: '2026-12-17', to: '2028-03-24', required: '2028-03-17' });
});

test('a chalet without a Hospedin unit stays unknown and never calls the API', async () => {
  let called = false;
  const client = { occupiedPeriods: async () => { called = true; return []; } };
  const service = createAvailabilityService({ now: () => start, store: memory().store, client, placeIdFor, retries: 0 });
  assert.deepEqual(await service.get('terra'), { status: 'unknown', periods: [] });
  assert.deepEqual(await service.get('desconhecido'), { status: 'unknown', periods: [] });
  assert.equal(called, false);
});

test('missing snapshot and failing API remain unknown', async () => {
  const client = { occupiedPeriods: async () => { throw Object.assign(new Error('Hospedin respondeu 403'), { code: 'forbidden' }); } };
  const service = createAvailabilityService({ now: () => start, store: memory().store, client, placeIdFor, retries: 0 });
  assert.deepEqual(await service.get('lima'), { status: 'unknown', periods: [] });
});

test('discards legacy iCal snapshots and snapshots of another unit', async () => {
  for (const legacy of [
    { version: 2, periods: [{ start: '2026-12-20', end: '2026-12-21' }], syncedAt: start },
    { version: 3, source: 'hospedin', placeId: 99, periods: [], coverage: coverageFor('2026-12-17'), syncedAt: start }
  ]) {
    let calls = 0;
    const { store, saved } = memory(legacy);
    const client = { occupiedPeriods: async () => { calls++; return [{ start: '2026-12-24', end: '2026-12-26' }]; } };
    const service = createAvailabilityService({ now: () => start, store, client, placeIdFor, retries: 0 });
    assert.deepEqual((await service.get('lima')).periods, [{ start: '2026-12-24', end: '2026-12-26' }]);
    assert.equal(calls, 1);
    assert.equal(saved().placeId, 7);
  }
});

test('does not trust a snapshot that no longer covers the bookable window', async () => {
  const oldCoverage = { version: 3, source: 'hospedin', placeId: 7, periods: [], coverage: coverageFor('2026-12-01'), syncedAt: start };
  const client = { occupiedPeriods: async () => { throw Object.assign(new Error('offline'), { code: 'network' }); } };
  const service = createAvailabilityService({ now: () => start + 60 * 86400000, store: memory(oldCoverage).store, client, placeIdFor, retries: 0 });
  assert.equal((await service.get('lima')).status, 'unknown');
});

test('retries transient failures but not authorization or quota errors', async () => {
  for (const [code, expected] of [['network', 2], ['timeout', 2], ['forbidden', 1], ['rate_limited', 1], ['unauthorized', 1]]) {
    let calls = 0;
    const client = { occupiedPeriods: async () => { calls++; throw Object.assign(new Error('x'), { code }); } };
    const service = createAvailabilityService({ now: () => start, store: memory().store, client, placeIdFor, retries: 1, retryDelayMs: 0 });
    await service.get('lima');
    assert.equal(calls, expected, code);
  }
});
