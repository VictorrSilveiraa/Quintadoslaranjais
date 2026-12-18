const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const css = fs.readFileSync('./css/styles.css', 'utf8');

test('o degradê desktop se concentra à esquerda e preserva a fotografia', () => {
  assert.match(css, /@media \(min-width: 901px\)[\s\S]*?\.hero::before\s*\{[\s\S]*?linear-gradient\(90deg,[^;]*rgba\(46,22,15,0\) 62%\)/);
});

test('tablet mantém sua proteção lateral e mobile limita o degradê ao alto da foto', () => {
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?linear-gradient\(90deg, rgba\(11,31,23,\.7\) 0%, rgba\(14,42,30,\.54\) 45%, rgba\(14,42,30,\.18\) 72%, rgba\(14,42,30,\.01\) 100%\)/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.hero::before\s*\{[^}]*linear-gradient\(\s*180deg,[^}]*rgba\(24,31,27,\.58\) 0%[^}]*rgba\(24,31,27,0\) 44%/);
  assert.doesNotMatch(css, /@media \(max-width: 600px\)[\s\S]*?\.hero-content::before\s*\{[^}]*radial-gradient/);
});
