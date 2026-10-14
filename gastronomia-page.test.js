const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('Gastronomia possui página oficial e todos os acessos deixam a antiga âncora', () => {
  const SiteConfig = require('./site-config.js');
  assert.equal(SiteConfig.resolvePage('gastronomy'), 'http://localhost:8765/gastronomia.html');

  for (const page of ['index.html', 'experiencias.html', 'busca.html', 'contato.html']) {
    const html = read(page);
    assert.match(html, /href="gastronomia\.html"/, `${page} precisa acessar a página do restaurante`);
    assert.doesNotMatch(html, /experiencias\.html#gastronomia|href="#gastronomia"/);
  }

  assert.equal(fs.existsSync(path.join(root, 'gastronomia.html')), true);
});
