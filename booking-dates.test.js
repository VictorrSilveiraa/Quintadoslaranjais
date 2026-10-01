const test = require('node:test');
const assert = require('node:assert/strict');
const dates = require('./booking-dates.js');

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
