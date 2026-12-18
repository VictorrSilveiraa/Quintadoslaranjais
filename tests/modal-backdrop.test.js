const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(file, 'utf8');
const modalBlur = /backdrop-filter:\s*blur\(var\(--modal-backdrop-blur\)\)/;

test('todos os modais usam a camada marrom translúcida e o blur compartilhado', () => {
  const styles = read('css/styles.css');
  const location = read('css/location.css');
  const chalet = read('css/chalet-details.css');
  const reviews = read('css/reviews.css');

  assert.match(styles, /--color-modal-backdrop:\s*rgba\(40,\s*25,\s*15,\s*\.55\)/);
  assert.match(styles, /--modal-backdrop-blur:\s*4px/);
  for (const css of [location, chalet, reviews]) {
    assert.match(css, /background:\s*var\(--color-modal-backdrop\)/);
    assert.match(css, modalBlur);
  }
});

test('o painel flutuante mantém uma única máscara ao abrir hóspedes no mobile', () => {
  const styles = read('css/styles.css');
  const chalet = read('css/chalet-details.css');

  assert.match(styles, /\.booking-mobile-backdrop\s*\{[^}]*background:\s*var\(--color-modal-backdrop\);[^}]*backdrop-filter:\s*blur\(var\(--modal-backdrop-blur\)\)/);
  // A máscara existe sempre (invisível) para poder entrar e sair em fade.
  assert.match(chalet, /body::after\s*\{[^}]*background:\s*var\(--color-modal-backdrop\);[^}]*backdrop-filter:\s*blur\(var\(--modal-backdrop-blur\)\)[^}]*visibility:\s*hidden/);
  assert.match(chalet, /body\.has-booking-popover::after\s*\{[^}]*opacity:\s*1;[^}]*visibility:\s*visible/);
  assert.match(chalet, /body\.has-booking-mobile-panel\.has-booking-popover::after,[\s\S]*?body\.has-service-modal\.has-booking-popover::after,[\s\S]*?body\.has-chalet-modal\.has-booking-popover::after\s*\{[\s\S]*?background:\s*transparent;[\s\S]*?backdrop-filter:\s*none/);
});
