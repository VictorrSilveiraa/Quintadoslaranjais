const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./styles.css', 'utf8');

const icons = [
  'assets/highlights/nota-airbnb.png',
  'assets/highlights/superhost.png',
  'assets/highlights/cafe-da-manha.png',
  'assets/highlights/fogueira.png'
];

test('os quatro destaques usam as ilustrações em aquarela fornecidas', () => {
  for (const icon of icons) {
    assert.match(html, new RegExp(`<img[^>]+src="${icon.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
    assert.ok(fs.existsSync(icon), `${icon} deve existir`);
  }
  assert.equal((html.match(/class="highlight-icon"/g) || []).length, 4);
});

test('as ilustrações têm dimensões reservadas e ajuste sem cortes', () => {
  assert.equal((html.match(/class="highlight-icon"[^>]+width="192"[^>]+height="192"/g) || []).length, 4);
  assert.match(css, /\.highlight-icon\s*\{[^}]*object-fit:\s*contain/);
  assert.match(css, /\.highlight\s*\{[^}]*align-items:\s*center/);
});
