const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./css/styles.css', 'utf8');

test('no mobile o texto fica no topo, o carrossel de painéis vem depois e o CTA geral fecha a seção', () => {
  const mobileStart = css.indexOf('@media (max-width: 600px)');
  const mobileEnd = css.indexOf('@media (prefers-reduced-motion: reduce)', mobileStart);
  const mobile = css.slice(mobileStart, mobileEnd);
  assert.match(mobile, /\.experiences\s*\{[^}]*padding:\s*72px 0 76px/);
  assert.match(mobile, /\.experience-item\s*\{[^}]*flex-basis:\s*82%/);
  assert.match(css, /\.experiences \.experiences-button--end\s*\{\s*display:\s*none/);
  const list = html.indexOf('class="experiences-list"');
  assert.ok(html.indexOf('experiences-button--end') > list, 'o CTA geral do mobile vem depois do carrossel');
});
