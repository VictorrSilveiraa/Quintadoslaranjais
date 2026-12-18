const test = require('node:test');
const assert = require('node:assert/strict');
const dates = require('../js/booking-dates.js');
const coreRangeState = ({ selected, rangeStart, rangeEnd, inRange, hasRange, preview }) => ({
  selected, rangeStart, rangeEnd, inRange, hasRange, preview
});

test('avança dias entre meses, anos e no ano bissexto', () => {
  assert.equal(dates.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(dates.addDays('2028-02-28', 1), '2028-02-29');
});

test('monta o mês em semanas começando no domingo', () => {
  const days = dates.monthGrid(2026, 9);
  assert.equal(days.length, 42);
  assert.equal(days[0].iso, '2026-09-27');
  assert.equal(days.filter((day) => day.inMonth).length, 31);
});

test('checkout precisa ser posterior ao check-in', () => {
  assert.equal(dates.isCheckoutValid('2026-10-10', '2026-10-11'), true);
  assert.equal(dates.isCheckoutValid('2026-10-10', '2026-10-10'), false);
  assert.equal(dates.isCheckoutValid('2026-10-10', '2026-10-09'), false);
});

test('mostra a data selecionada em português compacto', () => {
  assert.equal(dates.shortDate('2026-10-09'), '09 out 2026');
});

test('expõe o estado visual de cada dia para intervalos confirmados e provisórios', () => {
  assert.equal(typeof dates.rangeState, 'function');
});

test('divide intervalos longos em segmentos semanais contínuos', () => {
  assert.match(dates.rangeState('2026-10-01', '2026-10-01', '2026-10-31', '', '2026-10-01').classes, /range-start/);
  assert.equal(dates.rangeState('2026-10-04', '2026-10-01', '2026-10-31', '', '2026-10-01').segmentStart, true);
  assert.equal(dates.rangeState('2026-10-10', '2026-10-01', '2026-10-31', '', '2026-10-01').segmentEnd, true);
  assert.equal(dates.rangeState('2026-10-31', '2026-10-01', '2026-10-31', '', '2026-10-01').segmentEnd, true);
});

test('cria pontes graduais somente nos espaços vazios entre meses', () => {
  const novemberEnd = dates.rangeState('2026-11-30', '2026-11-25', '2026-12-02', '', '2026-11-01');
  assert.equal(novemberEnd.bridgeAfter, 5);
  assert.equal(novemberEnd.segmentEnd, false);

  const decemberStart = dates.rangeState('2026-12-01', '2026-11-25', '2026-12-02', '', '2026-12-01');
  assert.equal(decemberStart.bridgeBefore, 2);
  assert.equal(decemberStart.segmentStart, false);

  assert.equal(dates.rangeState('2026-10-31', '2026-10-01', '2026-11-30', '', '2026-10-01').bridgeAfter, 0);
  assert.equal(dates.rangeState('2026-11-01', '2026-10-01', '2026-11-30', '', '2026-11-01').bridgeBefore, 0);
});

test('a prévia usa os mesmos segmentos e pontes do intervalo confirmado', () => {
  const preview = dates.rangeState('2026-11-30', '2026-11-25', '', '2026-12-02', '2026-11-01');
  assert.equal(preview.inBand, true);
  assert.equal(preview.preview, true);
  assert.equal(preview.bridgeAfter, 5);
});

test('calcula pontes corretamente em meses de 28, 29, 30 e 31 dias e na virada do ano', () => {
  const cases = [
    ['2027-02-01', '2027-02-28', '2027-02-20', '2027-03-03', '2027-03-01'],
    ['2028-02-01', '2028-02-29', '2028-02-20', '2028-03-03', '2028-03-01'],
    ['2026-04-01', '2026-04-30', '2026-04-20', '2026-05-03', '2026-05-01'],
    ['2026-12-01', '2026-12-31', '2026-12-20', '2027-01-03', '2027-01-01']
  ];

  cases.forEach(([month, lastDay, checkin, checkout, nextMonth]) => {
    const outgoing = dates.rangeState(lastDay, checkin, checkout, '', month);
    const incoming = dates.rangeState(nextMonth, checkin, checkout, '', nextMonth);
    assert.equal(outgoing.bridgeAfter, 6 - dates.fromISO(lastDay).getDay());
    assert.equal(incoming.bridgeBefore, dates.fromISO(nextMonth).getDay());
  });
});

test('marca círculos nas extremidades e faixa nos dias internos de um intervalo confirmado', () => {
  assert.deepEqual(coreRangeState(dates.rangeState('2026-10-10', '2026-10-10', '2026-10-13')), {
    selected: true, rangeStart: true, rangeEnd: false, inRange: false, hasRange: true, preview: false
  });
  assert.deepEqual(coreRangeState(dates.rangeState('2026-10-11', '2026-10-10', '2026-10-13')), {
    selected: false, rangeStart: false, rangeEnd: false, inRange: true, hasRange: false, preview: false
  });
  assert.deepEqual(coreRangeState(dates.rangeState('2026-10-13', '2026-10-10', '2026-10-13')), {
    selected: true, rangeStart: false, rangeEnd: true, inRange: false, hasRange: true, preview: false
  });
});

test('produz uma faixa provisória até a data apontada durante a escolha do check-out', () => {
  assert.deepEqual(coreRangeState(dates.rangeState('2026-11-02', '2026-10-31', '', '2026-11-05')), {
    selected: false, rangeStart: false, rangeEnd: false, inRange: true, hasRange: false, preview: true
  });
  assert.deepEqual(coreRangeState(dates.rangeState('2026-11-05', '2026-10-31', '', '2026-11-05')), {
    selected: true, rangeStart: false, rangeEnd: true, inRange: false, hasRange: true, preview: true
  });
});

test('ignora prévia anterior ou igual ao check-in e prioriza o check-out confirmado', () => {
  assert.deepEqual(coreRangeState(dates.rangeState('2026-10-10', '2026-10-10', '', '2026-10-09')), {
    selected: true, rangeStart: true, rangeEnd: false, inRange: false, hasRange: false, preview: false
  });
  assert.equal(dates.rangeState('2026-10-12', '2026-10-10', '2026-10-13', '2026-10-15').preview, false);
});

test('a origem da interação decide qual data conduz a prévia do check-out', () => {
  assert.equal(dates.previewEnd('checkout', '', '2026-10-18', '2026-10-20', 'pointer'), '2026-10-18');
  assert.equal(dates.previewEnd('checkout', '', '2026-10-18', '2026-10-20', 'keyboard'), '2026-10-20');
  assert.equal(dates.previewEnd('checkout', '2026-10-22', '2026-10-18', '2026-10-20', 'keyboard'), '');
  assert.equal(dates.previewEnd('checkin', '', '2026-10-18', '2026-10-20', 'pointer'), '');
});

test('cada acionamento das setas desloca exatamente um mês', () => {
  assert.equal(dates.toISO(dates.shiftMonth(new Date(2027, 0, 1), 1)), '2027-02-01');
  assert.equal(dates.toISO(dates.shiftMonth(new Date(2027, 0, 1), 8)), '2027-02-01');
  assert.equal(dates.toISO(dates.shiftMonth(new Date(2027, 0, 1), -4)), '2026-12-01');
});
