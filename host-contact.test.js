const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const reviewsData = fs.readFileSync(path.join(root, 'assets', 'reviews-data.js'), 'utf8');
const reviewsDataDuplicate = fs.readFileSync(path.join(root, 'reviews-data.js'), 'utf8');

test('o cartão antigo do anfitrião saiu da home e do CSS compartilhado', () => {
  assert.doesNotMatch(home, /class="host-contact|id="contato"/);
  assert.doesNotMatch(css, /\.host-contact/);
  assert.match(home, /<a class="nav-link" href="contato\.html">Contato<\/a>/);
});

test('mantém o total geral de avaliações em mais de 300 em todas as fontes', () => {
  assert.match(home, /data-rv-count-value>300<\/strong>/);
  assert.match(home, /Mais de 300 avaliações/);
  assert.match(reviewsData, /countLabel:\s*['"]Mais de 300['"]/);
  assert.match(reviewsDataDuplicate, /countLabel:\s*['"]Mais de 300['"]/);
});
