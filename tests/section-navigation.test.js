const test = require('node:test');
const assert = require('node:assert/strict');

const { getActiveSectionKey } = require('../js/section-navigation.js');

test('mantém Experiências ativa antes de Gastronomia alcançar o cabeçalho', () => {
  const active = getActiveSectionKey([
    { key: 'experiencias', top: -900 },
    { key: 'gastronomia', top: 180 },
  ], 124);

  assert.equal(active, 'experiencias');
});

test('ativa Gastronomia quando sua seção alcança a área de leitura', () => {
  const active = getActiveSectionKey([
    { key: 'experiencias', top: -1200 },
    { key: 'gastronomia', top: 100 },
  ], 124);

  assert.equal(active, 'gastronomia');
});
