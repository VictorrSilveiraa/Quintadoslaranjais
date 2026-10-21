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

test('calendars with observed missing Airbnb blocks cannot advertise free nights', async () => {
  const allChalets = Object.values(realCatalog.chaletData);
  const allFresh = Object.fromEntries(allChalets.map(chalet => [chalet.key, { status: 'fresh', periods: [] }]));
  const checked = createApi({ catalog: allChalets, getAll: async () => allFresh, now: () => new Date('2026-10-21T12:00:00-03:00') });
  for (const [key, checkin, checkout] of [
    ['tangerina', '2026-10-31', '2026-11-01'],
    ['terra', '2026-11-20', '2026-11-21'],
    ['lima', '2026-10-30', '2026-11-01']
  ]) {
    const result = await checked.availability(new URLSearchParams({ checkin, checkout, adults: '2' }));
    assert.equal(result.status, 200);
    assert.ok(result.body.unknownChalets.includes(key));
    assert.ok(!result.body.results.some(item => item.chalets.some(chalet => chalet.id === key)));
    const calendar = await checked.blockedDates(new URLSearchParams({ chalet: key, from: checkin, to: checkout }));
    assert.equal(calendar.body.chaletFreshness, 'unverified');
    assert.ok(calendar.body.unknownChalets.includes(key));
  }
  const safe = await checked.blockedDates(new URLSearchParams({ chalet: 'beija-flor', from: '2026-10-30', to: '2026-11-01' }));
  assert.equal(safe.body.chaletFreshness, 'fresh');
});

test('unverified calendar still blocks nights that its feed does report', async () => {
  const terra = realCatalog.chaletData.terra;
  const checked = createApi({
    catalog: [terra],
    getAll: async () => ({ terra: { status: 'fresh', periods: [{ start: '2026-10-24', end: '2026-10-27' }] } }),
    now: () => new Date('2026-10-21T12:00:00-03:00')
  });
  const result = await checked.blockedDates(new URLSearchParams({ chalet: 'terra', from: '2026-10-24', to: '2026-10-28' }));
  assert.deepEqual(result.body.blockedNights, ['2026-10-24', '2026-10-25', '2026-10-26']);
  assert.equal(result.body.chaletFreshness, 'unverified');
});
