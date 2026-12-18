const test = require('node:test');
const assert = require('node:assert/strict');
const { createApi } = require('./availability-api.js');
const realCatalog = require('./chalet-data.js');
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

test('every chalet with a fresh Hospedin calendar can be offered', async () => {
  const allChalets = Object.values(realCatalog.chaletData);
  const allFresh = Object.fromEntries(allChalets.map(chalet => [chalet.key, { status: 'fresh', periods: [] }]));
  const checked = createApi({ catalog: allChalets, getAll: async () => allFresh, now: () => new Date('2026-12-17T12:00:00-03:00') });
  const result = await checked.availability(new URLSearchParams({ checkin: '2027-01-10', checkout: '2027-01-12', adults: '2' }));
  assert.deepEqual(result.body.unknownChalets, []);
  assert.equal(result.body.dataFreshness, 'fresh');
  for (const chalet of allChalets) {
    const calendar = await checked.blockedDates(new URLSearchParams({ chalet: chalet.key, from: '2027-01-10', to: '2027-01-12' }));
    assert.equal(calendar.body.chaletFreshness, 'fresh');
  }
});

test('a chalet whose calendar is unknown is never offered, but its known blocks still show', async () => {
  const [terra, lima] = [realCatalog.chaletData.terra, realCatalog.chaletData.lima];
  const checked = createApi({
    catalog: [terra, lima],
    getAll: async () => ({ terra: { status: 'stale', periods: [{ start: '2027-01-10', end: '2027-01-12' }] }, lima: { status: 'unknown', periods: [] } }),
    now: () => new Date('2026-12-17T12:00:00-03:00')
  });
  const result = await checked.availability(new URLSearchParams({ checkin: '2027-01-20', checkout: '2027-01-22', adults: '2' }));
  assert.equal(result.body.results.length, 0);
  assert.equal(result.body.reason, 'availability_unknown');
  const calendar = await checked.blockedDates(new URLSearchParams({ chalet: 'terra', from: '2027-01-10', to: '2027-01-13' }));
  assert.deepEqual(calendar.body.blockedNights, ['2027-01-10', '2027-01-11']);
  assert.equal(calendar.body.chaletFreshness, 'stale');
});
