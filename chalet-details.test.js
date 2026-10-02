const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chaletData, validateReservationDates, buildReservationUrl, stayNights, compactMonthGrid, eventCameFrom, modalBookingState } = require('./chalet-details.js');
const BookingDates = require('./booking-dates.js');

test('Tangerina compartilha capacidade, comodidades e espaço com Laranja Lima, com localização própria', () => {
  const lima = chaletData.lima, tangerina = chaletData.tangerina;
  assert.equal(tangerina.capacity, 5);
  assert.equal(tangerina.petCapacity, lima.petCapacity);
  assert.equal(tangerina.description, lima.description);
  assert.deepEqual(tangerina.facts, lima.facts);
  assert.deepEqual(tangerina.amenities, lima.amenities);
  assert.deepEqual(tangerina.story.sections, lima.story.sections);
  assert.match(tangerina.story.intro, /Chalé Tangerina/);
  assert.match(tangerina.story.intro, /Sítio Tabatinga/);
  assert.match(tangerina.story.intro, /500 m/);
  assert.equal(tangerina.airbnb, 'https://www.airbnb.com.br/rooms/1058823188884866940');
  const reservation = new URL(buildReservationUrl(tangerina.airbnb, '2026-10-01', '2026-10-05', { adults: 2, children: 1, babies: 0, pets: 1 }));
  assert.equal(reservation.pathname, '/rooms/1058823188884866940');
  assert.equal(reservation.searchParams.get('check_in'), '2026-10-01');
  assert.equal(reservation.searchParams.get('guests'), '3');
  assert.equal(reservation.searchParams.get('pets'), '1');
});

test('exige uma estadia futura com saída posterior à entrada', () => {
  assert.match(validateReservationDates('', '', '2026-09-29'), /check-in/);
  assert.match(validateReservationDates('2026-09-28', '2026-09-30', '2026-09-29'), /check-in/);
  assert.match(validateReservationDates('2026-09-29', '2026-09-29', '2026-09-29'), /check-out/);
  assert.equal(validateReservationDates('2026-09-29', '2026-09-30', '2026-09-29'), '');
});

test('leva datas e hóspedes ao anúncio correto do Airbnb', () => {
  const url = new URL(buildReservationUrl(
    'https://www.airbnb.com.br/rooms/883176059632724325',
    '2026-10-01', '2026-10-05', { adults: 2, children: 1, babies: 1, pets: 1 }
  ));
  assert.equal(url.pathname, '/rooms/883176059632724325');
  assert.equal(url.searchParams.get('check_in'), '2026-10-01');
  assert.equal(url.searchParams.get('check_out'), '2026-10-05');
  assert.equal(url.searchParams.get('guests'), '3');
  assert.equal(url.searchParams.get('adults'), '2');
  assert.equal(url.searchParams.get('children'), '1');
  assert.equal(url.searchParams.get('infants'), '1');
  assert.equal(url.searchParams.get('pets'), '1');
});

test('conta as noites mesmo quando o intervalo muda de mês ou ano', () => {
  assert.equal(stayNights('2026-10-05', '2026-10-09'), 4);
  assert.equal(stayNights('2026-12-30', '2027-01-02'), 3);
  assert.equal(stayNights('2028-02-28', '2028-03-01'), 2);
  assert.equal(stayNights('2026-10-09', '2026-10-05'), 0);
});

test('remove semanas inteiras vazias do fim do mês no calendário', () => {
  const october = compactMonthGrid(BookingDates.monthGrid(2026, 9));
  const november = compactMonthGrid(BookingDates.monthGrid(2026, 10));
  assert.equal(october.length, 35);
  assert.equal(november.length, 35);
  assert.equal(october.at(-1).iso, '2026-10-31');
});

test('um clique em dia redesenhado continua sendo reconhecido como clique no calendário', () => {
  const detachedDay = {}, calendar = {}, backdrop = {}, trigger = {};
  const click = { target: detachedDay, composedPath: () => [detachedDay, calendar, backdrop] };
  assert.equal(eventCameFrom(click, calendar, [trigger]), true);
  assert.equal(eventCameFrom(click, trigger), false);
  assert.equal(eventCameFrom({ target: trigger, composedPath: () => [trigger, backdrop] }, calendar, [trigger]), true);
});

test('detalhes abertos diretamente começam sem datas e resultados preservam a busca explícita', () => {
  assert.deepEqual(modalBookingState(), {
    checkin: '', checkout: '', adults: 1, children: 0, babies: 0, pets: 0
  });

  const search = {
    checkin: '2026-10-08', checkout: '2026-10-12', adults: 2, children: 1, babies: 1, pets: 1
  };
  assert.deepEqual(modalBookingState(search), search);
  assert.notEqual(modalBookingState(search), search);
});
