const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const css = fs.readFileSync('./css/styles.css', 'utf8');

test('os cards de chalé equilibram foto, informações e ação somente no mobile', () => {
  const mobile = css.slice(css.lastIndexOf('@media (max-width: 650px)'));
  assert.match(mobile, /\.chalet-card-media img\s*\{[^}]*aspect-ratio:\s*4 \/ 3/);
  assert.match(mobile, /\.chalet-card-footer\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:\s*minmax\(0, 1fr\) auto/);
  assert.match(mobile, /\.chalet-card-footer\s*\{[^}]*padding-top:\s*20px/);
  assert.match(mobile, /\.chalet-rating svg\s*\{[^}]*width:\s*18px/);
  assert.match(mobile, /\.chalet-rating strong\s*\{[^}]*font-weight:\s*400/);
  assert.match(mobile, /\.chalet-details-button\s*\{[^}]*min-height:\s*48px/);
});