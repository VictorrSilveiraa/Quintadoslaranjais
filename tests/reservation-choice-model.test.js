const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeState,
  formatDate,
  formatChoiceDetails,
  formatSummary,
  buildWhatsAppMessage,
  onlineHint,
  buildWhatsAppUrl,
  choiceCovers
} = require('../js/reservation-choice-model.js');

const chalet = { name: 'Chalé Laranja da Terra' };
const state = {
  checkin: '2026-10-15',
  checkout: '2026-10-16',
  adults: 3,
  children: 0,
  babies: 1,
  pets: 1
};

test('compõe a mensagem de orçamento com todos os dados selecionados', () => {
  assert.equal(buildWhatsAppMessage(chalet, state), [
    'Olá! Gostaria de solicitar um orçamento para o Chalé Laranja da Terra.',
    '',
    'Check-in: 15/10/2026',
    'Check-out: 16/10/2026',
    'Adultos: 3',
    'Crianças: 0',
    'Bebês: 1',
    'Animais de estimação: 1',
    '',
    'Vi no site a condição especial para reserva direta pelo WhatsApp.'
  ].join('\n'));
});

test('gera a URL oficial do WhatsApp sem perder acentos ou quebras de linha', () => {
  const url = new URL(buildWhatsAppUrl('5588999279960', chalet, state));
  assert.equal(url.origin + url.pathname, 'https://wa.me/5588999279960');
  assert.equal(url.searchParams.get('text'), buildWhatsAppMessage(chalet, state));
});

test('normaliza contagens inválidas e preserva zeros no contexto da reserva', () => {
  assert.deepEqual(normalizeState({ adults: '2', children: -1, babies: 'x', pets: 0 }), {
    checkin: '', checkout: '', adults: 2, children: 0, babies: 0, pets: 0
  });
  const message = buildWhatsAppMessage(chalet, { adults: 2 });
  assert.match(message, /Crianças: 0/);
  assert.match(message, /Bebês: 0/);
  assert.match(message, /Animais de estimação: 0/);
});

test('formata datas ISO sem deslocamento de fuso e trata datas ausentes', () => {
  assert.equal(formatDate('2026-10-15'), '15/10/2026');
  assert.equal(formatDate(''), 'A definir');
  assert.equal(formatDate('data-inválida'), 'A definir');
});

test('resume chalé, período e composição com flexão em português', () => {
  assert.equal(
    formatSummary(chalet, state),
    'Chalé Laranja da Terra · 15–16 out. 2026 · 3 adultos · 1 bebê · 1 animal de estimação'
  );
  assert.equal(
    formatSummary(chalet, { checkin: '', checkout: '', adults: 1, children: 1, babies: 0, pets: 0 }),
    'Chalé Laranja da Terra · Datas a definir · 1 adulto · 1 criança'
  );
});

test('separa o resumo compacto nas três colunas do diálogo', () => {
  assert.deepEqual(formatChoiceDetails(chalet, state), {
    chalet: 'Chalé Laranja da Terra',
    dates: '15–16 out.',
    guests: '3 hóspedes'
  });
  assert.deepEqual(formatChoiceDetails(chalet, { adults: 1 }), {
    chalet: 'Chalé Laranja da Terra',
    dates: 'A definir',
    guests: '1 hóspede'
  });
});


test('a mensagem de uma combinação cita todos os chalés', () => {
  const message = buildWhatsAppMessage({ name: 'Beija-flor + Bromélia', combo: true, names: ['Beija-flor', 'Bromélia'] }, { adults: 6 });
  assert.match(message, /^Olá! Gostaria de solicitar um orçamento para os chalés Beija-flor e Bromélia\./);
});

test('o texto da reserva online diz qual chalé escolher no motor', () => {
  assert.equal(onlineHint({ name: 'Chalé Bromélia' }), 'Confira os valores e conclua no sistema de reservas da Quinta. Na próxima tela, escolha o Chalé Bromélia.');
  assert.equal(onlineHint({ name: 'Beija-flor + Bromélia', combo: true, names: ['Beija-flor', 'Bromélia'] }), 'Confira os valores e conclua no sistema de reservas da Quinta. Na próxima tela, escolha os chalés Beija-flor e Bromélia.');
});

test('resume as capas do chalé ou da combinação, no máximo três', () => {
  assert.deepEqual(choiceCovers({ cover: 'a.webp' }), ['a.webp']);
  assert.deepEqual(choiceCovers({ covers: ['a.webp', undefined, 'b.webp', 'c.webp', 'd.webp'] }), ['a.webp', 'b.webp', 'c.webp']);
  assert.deepEqual(choiceCovers({ name: 'Sem foto' }), []);
  assert.deepEqual(choiceCovers(), []);
});
