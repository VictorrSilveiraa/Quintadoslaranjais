const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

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
