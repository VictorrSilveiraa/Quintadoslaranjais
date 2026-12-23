// Rolagem suave (D042): Lenis só com mouse/trackpad, sem brigar com janelas, mapa e âncoras.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { QUERY, LIBRARY, pageLocked } = require('../js/smooth-scroll.js');
const js = fs.readFileSync('js/smooth-scroll.js', 'utf8');

const fakeDoc = ({ intro = 'done', fullscreen = null, match = null } = {}) => ({
  documentElement: { dataset: { intro } }, fullscreenElement: fullscreen, body: {}, querySelector: () => match,
});
const style = (overflowY = 'visible', position = 'static') => () => ({ overflowY, position });

test('só mouse ou trackpad, e nunca com movimento reduzido', () => {
  assert.match(QUERY, /hover: hover/);
  assert.match(QUERY, /pointer: fine/);
  assert.match(QUERY, /prefers-reduced-motion: no-preference/);
});

test('com algo na frente da página, a roda volta ao comportamento nativo', () => {
  assert.equal(pageLocked(fakeDoc(), style()), false);
  assert.equal(pageLocked({ ...fakeDoc(), documentElement: { dataset: {} } }, style()), true, 'abertura na tela');
  assert.equal(pageLocked(fakeDoc({ intro: 'leaving' }), style()), true);
  assert.equal(pageLocked(fakeDoc({ fullscreen: {} }), style()), true);
  assert.equal(pageLocked(fakeDoc({ match: {} }), style()), true);
  assert.equal(pageLocked(fakeDoc(), style('hidden')), true, 'menu e modais travam o body');
  assert.equal(pageLocked(fakeDoc(), style('visible', 'fixed')), true);
  assert.match(js, /!event\.defaultPrevented/);
});

test('o deslize para ao pressionar, antes do clique', () => {
  assert.match(js, /addEventListener\('pointerdown', halt, true\)/);
  assert.match(js, /addEventListener\('click', halt, true\)/);
});

test('a biblioteca é local, com licença, e toda página carrega o script', () => {
  const library = fs.readFileSync(path.join('js', LIBRARY), 'utf8');
  assert.match(library, /MIT License/);
  assert.match(library, /globalThis\.Lenis=/);
  assert.equal(require('../serve-lan.cjs').isPublicPath('assets/vendor/lenis-1.3.32.min.js'), true);
  const pages = fs.readdirSync('.').filter((file) => file.endsWith('.html') && file !== '404.html')
    .concat(['chales', 'guia'].flatMap((dir) => fs.readdirSync(dir).filter((file) => file.endsWith('.html')).map((file) => `${dir}/${file}`)));
  pages.forEach((file) => {
    assert.equal((fs.readFileSync(file, 'utf8').match(/js\/smooth-scroll\.js\?v=/g) || []).length, 1, file);
  });
});
