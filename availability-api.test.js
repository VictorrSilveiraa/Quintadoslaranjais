const test = require('node:test');
const assert = require('node:assert/strict');
const { createApi } = require('./availability-api.js');
const snapshots = { lima: { status: 'fresh', periods: [{ start: '2026-11-14', end: '2026-11-17' }] } };
const chalets = [{ key: 'lima', name: 'Laranja Lima', capacity: 5, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/1' }];
const api = createApi({ catalog: chalets, getAll: async () => snapshots, now: () => new Date('2026-10-20T12:00:00-03:00') });
test('validates availability inputs and reports blocked chalets', async () => {
  assert.equal((await api.availability(new URLSearchParams('checkin=2026-10-19&checkout=2026-10-20&adults=2'))).status, 400);
  const result = await api.availability(new URLSearchParams('checkin=2026-11-16&checkout=2026-11-18&adults=2&children=0&babies=0&pets=0'));
  assert.equal(result.status, 200);
  assert.equal(result.body.results.length, 0);
  assert.equal(result.body.reason, 'no_availability');
});
test('blocked dates list only occupied nights, not checkout day', async () => {
  const result = await api.blockedDates(new URLSearchParams('chalet=lima&from=2026-11-14&to=2026-11-18'));
  assert.deepEqual(result.body.blockedNights, ['2026-11-14', '2026-11-15', '2026-11-16']);
  assert.deepEqual(result.body.allBlockedNights, result.body.blockedNights);
});
