const assert = require('node:assert/strict');
const test = require('node:test');

const { getCardViewportTop, getArrivalAction } = require('./chalet-arrival');

test('mede a posição do card no viewport mesmo quando offsetTop pertence à grade', () => {
  const card = {
    offsetTop: 90,
    getBoundingClientRect: () => ({ top: 1672 })
  };

  assert.equal(getCardViewportTop(card), 1672);
});

test('mantém o card preparado até ele alcançar o gatilho da cascata', () => {
  assert.equal(getArrivalAction(1672, 720), 'reset');
  assert.equal(getArrivalAction(500, 720), 'arrive');
  assert.equal(getArrivalAction(700, 720), 'keep');
});
