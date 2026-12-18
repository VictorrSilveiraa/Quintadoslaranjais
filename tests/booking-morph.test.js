const test = require('node:test');
const assert = require('node:assert/strict');

const {
  clamp01,
  lerp,
  getMorphProgress,
  getSummaryProgress,
  getSummaryCoverProgress,
  getHandoffScroll,
  getCenteredOffset,
  shouldSuspendStickyHero,
  interpolateBookingMetrics,
} = require('../js/booking-morph.js');

test('limita o progresso da compactação ao trecho entre o topo e o encaixe', () => {
  assert.equal(getMorphProgress(-30, 160), 0);
  assert.equal(getMorphProgress(0, 160), 0);
  assert.equal(getMorphProgress(40, 160), 0.25);
  assert.equal(getMorphProgress(160, 160), 1);
  assert.equal(getMorphProgress(400, 160), 1);
  assert.equal(getMorphProgress(30, 0), 1);
});

test('inicia a transição para o resumo móvel somente nos 30% finais', () => {
  assert.equal(getSummaryProgress(0.69), 0);
  assert.equal(getSummaryProgress(0.7), 0);
  assert.ok(Math.abs(getSummaryProgress(0.85) - 0.5) < 1e-9);
  assert.equal(getSummaryProgress(1), 1);
  assert.equal(getSummaryCoverProgress(0), 0);
  assert.equal(getSummaryCoverProgress(0.25), 0.5);
  assert.equal(getSummaryCoverProgress(0.5), 1);
});

test('calcula o encontro quando o topo do encaixe coincide com o topo final da barra', () => {
  const handoff = getHandoffScroll({
    dockDocumentTop: 976,
    dockTopSpace: 24,
    heroBarBottom: 930,
    targetHeight: 72,
  });

  assert.equal(handoff, 142);
  assert.equal(976 + 24 - handoff, 930 - 72);
});

test('centraliza pela largura útil do documento sem incluir a barra de rolagem', () => {
  assert.equal(getCenteredOffset(1425, 920), 252.5);
  assert.equal(getCenteredOffset(375, 343), 16);
});

test('suspende a pintura da hero mobile somente depois que o conteúdo a cobre', () => {
  assert.equal(shouldSuspendStickyHero({ scrollY: 895, coverStart: 896, isMobile: true }), false);
  assert.equal(shouldSuspendStickyHero({ scrollY: 896, coverStart: 896, isMobile: true }), true);
  assert.equal(shouldSuspendStickyHero({ scrollY: 5100, coverStart: 896, isMobile: true }), true);
  assert.equal(shouldSuspendStickyHero({ scrollY: 5100, coverStart: 896, isMobile: false }), false);
});

test('interpola dimensões reais sem escalar textos ou ícones', () => {
  const metrics = interpolateBookingMetrics({
    width: 1000,
    height: 95,
    paddingBlock: 10,
    paddingInline: 12,
    fieldPadding: 22,
    searchHeight: 52,
    backgroundAlpha: 0.9,
    shadowAlpha: 0.22,
  }, {
    width: 920,
    height: 72,
    paddingBlock: 8,
    paddingInline: 10,
    fieldPadding: 18,
    searchHeight: 50,
    backgroundAlpha: 0.98,
    shadowAlpha: 0.2,
  }, 0.5);

  assert.deepEqual(metrics, {
    width: 960,
    height: 83.5,
    paddingBlock: 9,
    paddingInline: 11,
    fieldPadding: 20,
    searchHeight: 51,
    backgroundAlpha: 0.94,
    shadowAlpha: 0.21000000000000002,
  });
  assert.equal(clamp01(4), 1);
  assert.equal(lerp(10, 20, 0.25), 12.5);
});
