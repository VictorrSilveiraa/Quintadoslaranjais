const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chaletData } = require('./chalet-data.js');

const root = __dirname;

test('assets dos novos chalés usam caminhos normalizados e capas válidas', () => {
  [
    'assets/chale-beija-flor/exterior/capa.webp',
    'assets/chale-bromelia/exterior/capa.webp'
  ].forEach((relativePath) => {
    const assetPath = path.join(root, relativePath);
    assert.equal(fs.existsSync(assetPath), true, `${relativePath} deve existir`);
    assert.ok(fs.statSync(assetPath).size > 0, `${relativePath} deve ter conteúdo`);
  });
});

test('catálogo descreve os dois novos chalés sem avaliações inventadas', () => {
  const expected = {
    'beija-flor': {
      name: 'Chalé Beija-flor',
      airbnb: 'https://www.airbnb.com.br/rooms/1706240776584966660',
      description: 'O Chalé Beija-flor é ideal para casal que busca uma proposta mais intimista e exclusiva. Você não vai querer sair desse lugar charmoso e único.',
      cover: 'assets/chale-beija-flor/exterior/capa.webp'
    },
    bromelia: {
      name: 'Chalé Bromélia',
      airbnb: 'https://www.airbnb.com.br/rooms/1706122426531594159',
      description: 'O Chalé Bromélia é ideal para casal que busca uma proposta mais intimista e exclusiva. Reúne bom gosto e conforto para dias inesquecíveis. Você não vai querer sair desse lugar charmoso e único.',
      cover: 'assets/chale-bromelia/exterior/capa.webp'
    }
  };

  for (const [key, values] of Object.entries(expected)) {
    const chalet = chaletData[key];
    assert.ok(chalet, `${key} deve existir no catálogo`);
    assert.equal(chalet.name, values.name);
    assert.equal(chalet.capacity, 3);
    assert.equal(chalet.petCapacity, 2);
    assert.equal(chalet.airbnb, values.airbnb);
    assert.equal(chalet.description, values.description);
    assert.equal(chalet.cover, values.cover);
    assert.equal(chalet.statusLabel, 'Novo');
    assert.equal(chalet.rating, undefined);
    assert.equal(chalet.reviews, undefined);
    assert.equal(chalet.amenities.some(([icon, label]) => icon === 'minibar' && label === 'Frigobar'), true);
    assert.equal(chalet.amenities.some(([, label]) => /jacuzzi/i.test(label)), false);
  }
});
