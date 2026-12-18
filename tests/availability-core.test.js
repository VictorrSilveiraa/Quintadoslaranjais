const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../server/availability-core.js');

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
  assert.equal(new URL(results.results[0].bookingUrl).searchParams.get('filter_room'), '2');
});

test('unknown snapshot never becomes a free result', () => {
  const chalets = [{ key: 'a', name: 'A', capacity: 5, petCapacity: 2, airbnb: 'https://www.airbnb.com.br/rooms/1' }];
  const result = core.search(chalets, { adults: 2, children: 0, babies: 0, pets: 0, checkin: '2026-11-17', checkout: '2026-11-19' }, { a: { status: 'unknown' } });
  assert.equal(result.results.length, 0);
  assert.equal(result.dataFreshness, 'unknown');
});

test('stale calendar cannot produce a free chalet or reservation link', () => {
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

const catalog = require('../js/chalet-data.js');
const priority = ['terra', 'beija-flor', 'bromelia', 'lima', 'tangerina'].map(key => catalog.chaletData[key]);
const allFree = Object.fromEntries(priority.map(chalet => [chalet.key, { status: 'fresh', periods: [] }]));
const stay = (adults, children = 0) => ({ adults, children, babies: 0, pets: 0, checkin: '2027-01-15', checkout: '2027-01-17' });
const keys = result => result.chalets.map(item => item.id).join('+');

test('casal recebe primeiro os chalés de menor valor, com link do motor para 1 chalé', () => {
  const { results } = core.search(priority, stay(2), allFree);
  assert.deepEqual(results.map(keys), ['beija-flor', 'bromelia', 'terra', 'lima', 'tangerina']);
  assert.equal(results[0].nightlyFrom, 60000);
  const url = new URL(results[0].bookingUrl);
  assert.equal(url.searchParams.get('filter_room'), '1');
  assert.equal(url.searchParams.get('filter_adult'), '2');
  assert.equal(url.searchParams.get('check_in'), '15 Jan 2027');
});

test('6 pessoas recebem a combinação mais barata: Beija-flor + Bromélia por R$ 1.200 a noite', () => {
  const { results } = core.search(priority, stay(6), allFree);
  assert.ok(results.every(item => item.type === 'combo'));
  assert.ok(results.length <= 3);
  assert.equal(keys(results[0]), 'beija-flor+bromelia');
  assert.equal(results[0].nightlyFrom, 120000);
  assert.deepEqual(results[0].chalets.map(item => item.hospedesSugeridos), [3, 3]);
  const url = new URL(results[0].bookingUrl);
  assert.equal(url.searchParams.get('filter_adult'), '6');
  assert.equal(url.searchParams.get('filter_room'), '2');
  for (let index = 1; index < results.length; index++) assert.ok(results[index - 1].nightlyFrom <= results[index].nightlyFrom);
});

test('4 pessoas recebem só os chalés que comportam o grupo sozinhos', () => {
  const { results } = core.search(priority, stay(4), allFree);
  assert.deepEqual(results.map(keys), ['lima', 'tangerina']);
});

test('combinação mais barata que o chalé único também é oferecida, antes dele', () => {
  const chalets = [
    { key: 'a', name: 'A', capacity: 5, petCapacity: 2, referenceNightly: 100000 },
    { key: 'b', name: 'B', capacity: 3, petCapacity: 2, referenceNightly: 30000 },
    { key: 'c', name: 'C', capacity: 3, petCapacity: 2, referenceNightly: 30000 }
  ];
  const free = { a: { status: 'fresh', periods: [] }, b: { status: 'fresh', periods: [] }, c: { status: 'fresh', periods: [] } };
  const { results } = core.search(chalets, stay(4), free);
  assert.deepEqual(results.map(keys), ['b+c', 'a']);
  assert.equal(results[0].type, 'combo');
});

test('chalé sem preço de referência vem por último e sem valor', () => {
  const chalets = [
    { key: 'a', name: 'A', capacity: 3, petCapacity: 2 },
    { key: 'b', name: 'B', capacity: 3, petCapacity: 2, referenceNightly: 70000 }
  ];
  const { results } = core.search(chalets, stay(2), { a: { status: 'fresh', periods: [] }, b: { status: 'fresh', periods: [] } });
  assert.deepEqual(results.map(keys), ['b', 'a']);
  assert.equal(results[1].nightlyFrom, null);
});

test('grupo com menos adultos que chalés precisa de ajuda e não recebe link do motor', () => {
  const { results } = core.search(priority, { ...stay(1, 5) }, allFree);
  assert.equal(results[0].type, 'combo');
  assert.equal(results[0].requiresAssistance, true);
  assert.equal(results[0].bookingUrl, null);
});

test('combinação explica o motivo: capacidade, animais ou preço', () => {
  assert.equal(core.search(priority, stay(6), allFree).results[0].why, 'capacity');
  assert.equal(core.search(priority, { ...stay(2), pets: 3 }, allFree).results[0].why, 'pets');
  const chalets = [
    { key: 'a', name: 'A', capacity: 5, petCapacity: 2, referenceNightly: 100000 },
    { key: 'b', name: 'B', capacity: 3, petCapacity: 2, referenceNightly: 30000 },
    { key: 'c', name: 'C', capacity: 3, petCapacity: 2, referenceNightly: 30000 }
  ];
  const free = { a: { status: 'fresh', periods: [] }, b: { status: 'fresh', periods: [] }, c: { status: 'fresh', periods: [] } };
  assert.equal(core.search(chalets, stay(4), free).results[0].why, 'price');
});

test('chalé único sem preço não deixa combinação passar como "mais barata"', () => {
  const chalets = [
    { key: 'a', name: 'A', capacity: 5, petCapacity: 2 },
    { key: 'b', name: 'B', capacity: 3, petCapacity: 2, referenceNightly: 30000 },
    { key: 'c', name: 'C', capacity: 3, petCapacity: 2, referenceNightly: 30000 }
  ];
  const free = { a: { status: 'fresh', periods: [] }, b: { status: 'fresh', periods: [] }, c: { status: 'fresh', periods: [] } };
  assert.deepEqual(core.search(chalets, stay(4), free).results.map(keys), ['a']);
});
