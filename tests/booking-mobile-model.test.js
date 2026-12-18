const test = require('node:test');
const assert = require('node:assert/strict');

const BookingMobile = require('../js/booking-mobile-model.js');

test('carrega meses em lotes limitados sem duplicar o intervalo já exibido', () => {
  assert.equal(BookingMobile.initialMonths, 4);
  assert.equal(BookingMobile.nextMonthCount(4), 7);
  assert.equal(BookingMobile.nextMonthCount(13), 15);
  assert.equal(BookingMobile.nextMonthCount(15), 15);
});

test('calcula quantos meses são necessários para revelar uma data futura', () => {
  assert.equal(BookingMobile.monthsNeeded(new Date(2026, 9, 1), new Date(2026, 9, 20)), 1);
  assert.equal(BookingMobile.monthsNeeded(new Date(2026, 9, 1), new Date(2027, 0, 8)), 4);
  assert.equal(BookingMobile.monthsNeeded(new Date(2026, 9, 1), new Date(2028, 9, 1)), 15);
});

test('fecha o sheet por distância ou velocidade e preserva arrastes curtos', () => {
  assert.equal(BookingMobile.shouldDismissDrag({ distance: 150, velocity: 0.2, height: 600 }), true);
  assert.equal(BookingMobile.shouldDismissDrag({ distance: 52, velocity: 0.72, height: 600 }), true);
  assert.equal(BookingMobile.shouldDismissDrag({ distance: 52, velocity: 0.25, height: 600 }), false);
  assert.equal(BookingMobile.shouldDismissDrag({ distance: -30, velocity: 2, height: 600 }), false);
});
