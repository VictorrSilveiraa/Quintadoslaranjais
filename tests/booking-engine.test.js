const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chaletData, bookingEngine, formatEngineDate, buildBookingEngineUrl } = require('../js/chalet-data.js');
const { externalOrigins } = require('../js/site-config.js');

test('converte a data ISO para o formato aceito pelo motor de reservas', () => {
  assert.equal(formatEngineDate('2027-01-05'), '5 Jan 2027');
  assert.equal(formatEngineDate('2026-12-31'), '31 Dec 2026');
});

test('monta o link do motor com datas, adultos, crianças e quantidade de chalés', () => {
  const url = new URL(buildBookingEngineUrl({ checkin: '2026-12-31', checkout: '2027-01-02', adults: 6, children: 1, rooms: 2 }));
  assert.equal(`${url.origin}${url.pathname}`, 'https://book.securebookings.net/roomrate');
  assert.equal(url.searchParams.get('id'), 'c3976656-ec5c-1793557467-467d-83cc-fd8a140be930');
  assert.equal(url.searchParams.get('lang'), 'br');
  assert.equal(url.searchParams.get('check_in'), '31 Dec 2026');
  assert.equal(url.searchParams.get('check_out'), '2 Jan 2027');
  assert.equal(url.searchParams.get('filter_adult'), '6');
  assert.equal(url.searchParams.get('filter_child'), '1');
  assert.equal(url.searchParams.get('filter_room'), '2');
  for (const name of ['infants', 'babies', 'pets']) assert.equal(url.searchParams.has(name), false);
});

test('um chalé e nenhuma criança são o padrão do link do motor', () => {
  const url = new URL(buildBookingEngineUrl({ checkin: '2027-02-10', checkout: '2027-02-12', adults: 2 }));
  assert.equal(url.searchParams.get('filter_child'), '0');
  assert.equal(url.searchParams.get('filter_room'), '1');
});

test('guarda o preço de referência por noite (2 adultos) lido no motor em 2026-12-18', () => {
  const prices = Object.fromEntries(Object.entries(chaletData).map(([key, chalet]) => [key, chalet.referenceNightly]));
  assert.deepEqual(prices, { lima: 75000, terra: 68000, tangerina: 75000, 'beija-flor': 60000, bromelia: 60000 });
});

test('a origem do motor está registrada entre as origens externas do site', () => {
  assert.equal(externalOrigins.bookingEngine, 'https://book.securebookings.net');
  assert.equal(new URL(bookingEngine.url).origin, externalOrigins.bookingEngine);
});
