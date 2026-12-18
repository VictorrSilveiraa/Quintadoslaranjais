const test = require('node:test');
const assert = require('node:assert/strict');

const {
  calculateStableAnchorTop,
  getElementDocumentTop,
} = require('../js/anchor-navigation.js');

test('usa a posição de layout de uma seção sticky em vez da posição visual fixada', () => {
  const stickySection = {
    id: 'inicio',
    offsetTop: 1480,
    offsetParent: null,
    getBoundingClientRect: () => ({ top: 0 }),
  };

  assert.equal(getElementDocumentTop(stickySection), 0);
});

test('leva controles internos da Hero sticky para o topo absoluto', () => {
  const bookingForm = {
    id: 'reservas',
    offsetTop: 760,
    offsetParent: { offsetTop: 1480, offsetParent: null },
    closest: (selector) => selector === '#inicio' ? { id: 'inicio' } : null,
  };

  assert.equal(getElementDocumentTop(bookingForm), 0);
});

test('soma os deslocamentos de layout de elementos aninhados', () => {
  const parent = { offsetTop: 80, offsetParent: null };
  const section = { offsetTop: 420, offsetParent: parent };

  assert.equal(getElementDocumentTop(section), 500);
});

test('antecipa o recolhimento do encaixe ao posicionar uma âncora abaixo dele', () => {
  const top = calculateStableAnchorTop({
    targetDocumentTop: 2200,
    scrollMarginTop: 112,
    collapsingHeight: 116,
  });

  assert.equal(top, 1972);
});

test('mantém o posicionamento normal quando o encaixe já está recolhido', () => {
  const top = calculateStableAnchorTop({
    targetDocumentTop: 2200,
    scrollMarginTop: 112,
    collapsingHeight: 0,
  });

  assert.equal(top, 2088);
});

test('nunca solicita uma posição anterior ao começo da página', () => {
  const top = calculateStableAnchorTop({
    targetDocumentTop: 70,
    scrollMarginTop: 112,
    collapsingHeight: 0,
  });

  assert.equal(top, 0);
});
