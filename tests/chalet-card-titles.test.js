const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(path.join(__dirname, '..'), 'index.html'), 'utf8');

test('títulos dos chalés separam a primeira palavra do complemento em destaque', () => {
  assert.match(html, /<h2 id="chalets-title"[^>]*>Nossos <strong><em>chalés<\/em><\/strong><\/h2>/);
  assert.match(html, /<h3 id="chalet-lima-title"><a class="chalet-card-link" href="\/chales\/laranja-lima">Chalé Laranja <strong><em>Lima<\/em><\/strong><\/a><\/h3>/);
  assert.match(html, /<h3 id="chalet-terra-title"><a class="chalet-card-link" href="\/chales\/laranja-da-terra">Chalé Laranja <strong><em>da Terra<\/em><\/strong><\/a><\/h3>/);
  assert.match(html, /<h3 id="chalet-tangerina-title"><a class="chalet-card-link" href="\/chales\/tangerina">Chalé <strong><em>Tangerina<\/em><\/strong><\/a><\/h3>/);
  assert.match(html, /<h3 id="chalet-beija-flor-title"><a class="chalet-card-link" href="\/chales\/beija-flor">Chalé <strong><em>Beija-flor<\/em><\/strong><\/a><\/h3>/);
  assert.match(html, /<h3 id="chalet-bromelia-title"><a class="chalet-card-link" href="\/chales\/bromelia">Chalé <strong><em>Bromélia<\/em><\/strong><\/a><\/h3>/);
});
