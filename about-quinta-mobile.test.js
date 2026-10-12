const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./styles.css', 'utf8');

test('a foto da faixa Sobre a Quinta usa a cabana rústica e o selo de localização simplificado', () => {
  assert.match(html, /<figcaption>Viçosa do Ceará<\/figcaption>/);
  assert.match(html, /srcset="assets\/performance\/about-quinta-640\.avif 640w, assets\/performance\/about-quinta-960\.avif 960w"/);
  assert.match(html, /src="assets\/performance\/about-quinta-960\.webp"/);
  assert.match(html, /alt="Chalé rústico da Quinta dos Laranjais entre jardim e redes"/);
});

test('os indicadores da foto recebem composição própria no mobile', () => {
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.about-quinta-visual img\s*\{[^}]*object-position:\s*center 54%/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.about-quinta-facts > div\s*\{[^}]*display:\s*grid/);
});
