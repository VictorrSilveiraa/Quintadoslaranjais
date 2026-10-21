const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('./availability-core.js');

test('occupied nights use an exclusive checkout boundary', () => {
  const periods = [{ start: '2026-11-14', end: '2026-11-17' }];
  assert.equal(core.conflicts(periods, '2026-11-17', '2026-11-18'), false);
  assert.equal(core.conflicts(periods, '2026-11-16', '2026-11-18'), true);
  assert.deepEqual(core.nights(periods, '2026-11-14', '2026-11-18'), ['2026-11-14', '2026-11-15', '2026-11-16']);
});

test('combination search yields minimal 5 + 3 allocation', () => {
  const chalets = [
    { key: 'a', name: 'A', capacity: 5, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/1' },
    { key: 'b', name: 'B', capacity: 3, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/2' },
    { key: 'c', name: 'C', capacity: 3, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/3' }
  ];
  const results = core.search(chalets, { adults: 8, children: 0, babies: 0, pets: 0, checkin: '2026-11-17', checkout: '2026-11-19' }, { a: { status: 'fresh', periods: [] }, b: { status: 'fresh', periods: [] }, c: { status: 'fresh', periods: [] } });
  assert.equal(results.results[0].type, 'combo');
  assert.deepEqual(results.results[0].chalets.map(item => item.hospedesSugeridos), [5, 3]);
  assert.equal(results.results[0].deepLinks.length, 2);
});

test('unknown snapshot never becomes a free result', () => {
  const chalets = [{ key: 'a', name: 'A', capacity: 5, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/1' }];
  const result = core.search(chalets, { adults: 2, children: 0, babies: 0, pets: 0, checkin: '2026-11-17', checkout: '2026-11-19' }, { a: { status: 'unknown' } });
  assert.equal(result.results.length, 0);
  assert.equal(result.dataFreshness, 'unknown');
});

test('stale calendar cannot produce a free chalet or Airbnb reservation link', () => {
  const chalets = [{ key: 'a', name: 'A', capacity: 5, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/1' }];
  const state = { adults: 2, children: 0, babies: 0, pets: 0, checkin: '2026-11-17', checkout: '2026-11-19' };
  const result = core.search(chalets, state, { a: { status: 'stale', periods: [] } });
  assert.equal(result.results.length, 0);
  assert.deepEqual(result.unknownChalets, ['a']);
  assert.equal(result.reason, 'availability_unknown');
});

test('snapshot without a known freshness status cannot claim availability', () => {
  const chalets = [{ key: 'a', name: 'A', capacity: 5, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/1' }];
  const state = { adults: 2, children: 0, babies: 0, pets: 0, checkin: '2026-11-17', checkout: '2026-11-19' };
  const result = core.search(chalets, state, { a: { periods: [] } });
  assert.equal(result.results.length, 0);
  assert.deepEqual(result.unknownChalets, ['a']);
});
