const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const css = fs.readFileSync('./styles.css', 'utf8');

test('o degradê da hero preserva leitura sem pesar sobre a fotografia', () => {
  assert.match(css, /linear-gradient\(90deg, rgba\(11,31,23,\.68\) 0%, rgba\(14,42,30,\.5\) 34%, rgba\(14,42,30,\.16\) 57%, rgba\(14,42,30,\.01\) 78%\)/);
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?linear-gradient\(90deg, rgba\(11,31,23,\.7\) 0%, rgba\(14,42,30,\.54\) 45%, rgba\(14,42,30,\.18\) 72%, rgba\(14,42,30,\.01\) 100%\)/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?linear-gradient\(180deg, rgba\(10,31,22,\.72\) 0%, rgba\(12,38,27,\.56\) 46%, rgba\(12,38,27,\.2\) 68%, rgba\(12,38,27,\.01\) 82%\)/);
});
