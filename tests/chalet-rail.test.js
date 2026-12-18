const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const script = fs.readFileSync('js/chalet-rail.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

test('a faixa desktop possui controles acessíveis e não interfere na composição mobile', () => {
  assert.match(html, /data-chalet-rail/);
  assert.match(html, /aria-label="Ver chalés anteriores"/);
  assert.match(html, /aria-label="Ver próximos chalés"/);
  assert.match(script, /matchMedia\('\(min-width: 1051px\)'\)/);
  assert.match(script, /scrollBy\(\{ left: direction \* step, behavior: 'smooth' \}\)/);
  assert.match(script, /previous\.disabled = !isDesktop \|\|/);
  assert.match(script, /next\.disabled = !isDesktop \|\|/);
});
