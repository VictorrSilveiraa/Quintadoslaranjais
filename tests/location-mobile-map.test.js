const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const css = fs.readFileSync('./css/location.css', 'utf8');
const controller = fs.readFileSync('./js/location.js', 'utf8');

test('o toque no mapa ativa a interação mobile sem exibir uma ação extra', () => {
  const mobile = css.slice(css.lastIndexOf('@media (max-width: 600px)'));
  assert.match(css, /\.loc-map-touch-gate\s*\{[^}]*position:\s*absolute[^}]*inset:\s*0/);
  assert.match(mobile, /\.loc-map-touch-gate\s*\{[^}]*touch-action:\s*pan-y/);
  assert.doesNotMatch(css, /loc-map-touch-toggle/);
  assert.match(controller, /function createMobileMapTouchGate\(\)/);
  assert.match(controller, /mobileMapTouchGate\.addEventListener\('click'/);
  assert.match(controller, /setMobileMapInteraction\(true\)/);
  assert.doesNotMatch(controller, /Explorar mapa|Continuar rolando/);
});
