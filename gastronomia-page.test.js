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

test('fotografias da Gastronomia usam derivados responsivos dentro do orçamento', () => {
  const assets = [
    'hero-desktop-960.webp',
    'hero-desktop-1600.webp',
    'hero-mobile-480.webp',
    'hero-mobile-828.webp',
    'ambiente-sala.webp',
    'ambiente-mesa.webp',
    'ambiente-lareira.webp',
    'prato-vela.webp',
    'prato-salmao.webp',
    'prato-risoto.webp'
  ];

  for (const asset of assets) {
    const assetPath = path.join(root, 'assets', 'gastronomia', asset);
    assert.equal(fs.existsSync(assetPath), true, `${asset} precisa existir`);
    assert.ok(fs.statSync(assetPath).size <= 450 * 1024, `${asset} precisa ter no máximo 450 KB`);
  }
});
