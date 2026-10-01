const { test } = require('node:test');
const assert = require('node:assert/strict');
const Search = require('./booking-search.js');
const base = { checkin: '2026-12-30', checkout: '2027-01-02', adults: 1, children: 0, babies: 0, pets: 0 };

test('recomenda a capacidade mais próxima com desempate estável', () => {
  for (const count of [1, 3, 4, 5, 6]) {
    const result = Search.rank({ ...base, adults: count });
    assert.equal(result.compatible[0]?.key, count <= 3 ? 'terra' : count <= 5 ? 'lima' : undefined);
    assert.equal(result.compatible.length, count <= 3 ? 3 : count <= 5 ? 2 : 0);
    assert.equal(result.compatible.length + result.incompatible.length, 3);
  }
  assert.deepEqual(Search.rank({ ...base, adults: 2, children: 2 }).compatible.map(x => x.key), ['lima', 'tangerina']);
});
test('bebês não consomem capacidade; excesso de animais impede recomendação', () => {
  assert.equal(Search.rank({ ...base, adults: 3, babies: 2, pets: 2 }).compatible[0].key, 'terra');
  const result = Search.rank({ ...base, pets: 3 });
  assert.equal(result.compatible.length, 0);
  assert.match(result.incompatible[0].reason, /animais/);
});
test('valida datas reais, ordem, passado e limites inteiros dos hóspedes', () => {
  assert.equal(Search.validate(base, '2026-09-30'), '');
  for (const date of ['2026-02-30', '2026-13-01', 'not-a-date', '2026-09-29']) {
    assert.ok(Search.validate({ ...base, checkin: date }, '2026-09-30'));
  }
  for (const adults of [0, -1, 1.5, 100, NaN]) assert.ok(Search.validate({ ...base, adults }, '2026-09-30'));
  assert.ok(Search.validate({ ...base, checkout: base.checkin }, '2026-09-30'));
});
test('URL preserva a composição e rejeita valores malformados', () => {
  const state = { ...base, adults: 2, children: 1, babies: 1, pets: 2 };
  assert.deepEqual(Search.parse(Search.serialize(state)), state);
  assert.ok(Search.validate(Search.parse('check_in=2026-12-30&check_out=2027-01-02&adults=2x'), '2026-09-30'));
  assert.ok(Search.validate(Search.parse(''), '2026-09-30'));
});
