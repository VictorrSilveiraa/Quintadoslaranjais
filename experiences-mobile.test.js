const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./styles.css', 'utf8');

test('a seção de experiências usa foto vertical e composição editorial no mobile', () => {
  assert.match(html, /class="experiences-background experiences-background--mobile"[\s\S]*?experiencias-mobile-480\.avif 480w[\s\S]*?experiencias-mobile-768\.webp 768w/);
  assert.equal(fs.existsSync('./assets/experiencias/jacuzzi-rustica-mobile-central.webp'), true);
  const mobileStart = css.indexOf('@media (max-width: 600px)');
  const mobileEnd = css.indexOf('@media (prefers-reduced-motion: reduce)', mobileStart);
  const mobile = css.slice(mobileStart, mobileEnd);
  assert.match(mobile, /\.experiences\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1/);
  assert.match(mobile, /\.experiences-background--mobile\s*\{[^}]*display:\s*block/);
  assert.match(mobile, /\.experiences-panel-heading,\s*\.experiences-list\s*\{[^}]*display:\s*none/);
  assert.match(mobile, /\.experiences-layout\s*\{[^}]*align-items:\s*center[^}]*text-align:\s*center/);
  assert.match(mobile, /\.experiences-intro h2 > span\s*\{[^}]*display:\s*block/);
  assert.match(mobile, /\.experiences-panel-footer\s*\{[^}]*margin-top:\s*auto/);
  assert.match(mobile, /\.experiences-button\s*\{[^}]*width:\s*100%[^}]*min-height:\s*48px[^}]*background:\s*transparent[^}]*transition:\s*none/);
});
