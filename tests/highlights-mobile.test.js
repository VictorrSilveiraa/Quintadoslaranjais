const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const css = fs.readFileSync('./css/styles.css', 'utf8');

test('os destaques da estadia formam uma grade 2 × 2 somente no mobile', () => {
  const mobile = css.match(/@media \(max-width: 600px\) \{([\s\S]*?)\n\}/)?.[1] || '';
  assert.match(mobile, /\.highlights-list\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(mobile, /\.highlight\s*\{[^}]*min-height:\s*96px/);
  assert.match(mobile, /\.highlight-icon\s*\{[^}]*width:\s*42px/);
  assert.match(mobile, /\.highlight:nth-child\(even\)::before\s*\{[^}]*display:\s*block/);
  assert.match(mobile, /\.highlight:nth-child\(n\+3\)\s*\{[^}]*border-top:\s*1px solid var\(--color-line\)/);
});