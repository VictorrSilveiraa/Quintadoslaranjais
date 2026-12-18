const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./css/styles.css', 'utf8');

const icons = [
  'assets/performance/highlight-nota-96.webp',
  'assets/performance/highlight-superhost-96.webp',
  'assets/performance/highlight-cafe-96.webp',
  'assets/performance/highlight-fogueira-96.webp'
];

test('os quatro destaques usam as ilustrações em aquarela fornecidas', () => {
  for (const icon of icons) {
    assert.match(html, new RegExp(`<img[^>]+src="${icon.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    assert.ok(fs.existsSync(icon), `${icon} deve existir`);
  }
  assert.equal((html.match(/class="highlight-icon"/g) || []).length, 4);
});

test('as ilustrações têm dimensões reservadas e ajuste sem cortes', () => {
  assert.equal((html.match(/class="highlight-icon"[^>]+width="96"[^>]+height="96"/g) || []).length, 4);
  assert.match(css, /\.highlight-icon\s*\{[^}]*object-fit:\s*contain/);
  assert.match(css, /\.highlight\s*\{[^}]*align-items:\s*center/);
});
