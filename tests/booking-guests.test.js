const test = require('node:test');
const assert = require('node:assert/strict');
const guests = require('../js/booking-guests.js');

test('adultos e crianças compõem o total de hóspedes; bebês e pets aparecem à parte', () => {
  assert.deepEqual(guests.summarize({ adults: 1, children: 1, babies: 1, pets: 1 }), {
    text: '2 hóspedes, 1 bebê, 1 animal de estimação',
    guestTotal: 2,
    hasDetails: true,
  });
  assert.equal(guests.summarize({ adults: 2, children: 0, babies: 2, pets: 2 }).text,
    '2 hóspedes, 2 bebês, 2 animais de estimação');
  assert.equal(guests.summarize({ adults: 1, children: 0, babies: 0, pets: 0 }).text, '1 hóspede');
});

test('um adulto é obrigatório e os outros contadores podem voltar a zero', () => {
  const initial = { adults: 1, children: 0, babies: 0, pets: 0 };
  assert.deepEqual(guests.changeCount(initial, 'adults', -1), initial);
  assert.equal(guests.changeCount(initial, 'children', 1).children, 1);
  assert.equal(guests.changeCount(initial, 'pets', -1).pets, 0);
});
