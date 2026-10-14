const assert = require('node:assert/strict');
const test = require('node:test');

const { getCardViewportTop, getArrivalAction } = require('./chalet-arrival');
const fs = require('node:fs');

test('mede a posição do card no viewport mesmo quando offsetTop pertence à grade', () => {
  const card = {
    offsetTop: 90,
    getBoundingClientRect: () => ({ top: 1672 })
  };

  assert.equal(getCardViewportTop(card), 1672);
});

test('a cascata contempla os cinco cards e respeita movimento reduzido', () => {
  const css = fs.readFileSync('./styles.css', 'utf8');
  assert.match(css, /\.chalet-motion \.chalets-grid \.chalet-card:nth-child\(4\)/);
  assert.match(css, /\.chalet-motion \.chalets-grid \.chalet-card:nth-child\(5\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.chalet-motion \.chalets-grid \.chalet-card/);
});

test('mantém o card preparado até ele alcançar o gatilho da cascata', () => {
  assert.equal(getArrivalAction(1672, 720), 'reset');
  assert.equal(getArrivalAction(500, 720), 'arrive');
  assert.equal(getArrivalAction(700, 720), 'keep');
});
