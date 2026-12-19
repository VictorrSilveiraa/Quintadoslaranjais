const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeState,
  formatDate,
  formatChoiceDetails,
  formatSummary,
  buildWhatsAppMessage,
  buildComboHelpMessage,
  buildSearchHelpMessage,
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

test('compõe a mensagem de reserva direta com todos os dados selecionados', () => {
  assert.equal(buildWhatsAppMessage(chalet, state), [
    'Olá! Gostaria de reservar o Chalé Laranja da Terra pela reserva direta, com a condição especial do site.',
    '',
    'Check-in: 15/10/2026',
    'Check-out: 16/10/2026 (1 noite)',
    'Adultos: 3',
    'Crianças: 0',
    'Bebês: 1',
    'Animais de estimação: 1',
    '',
    'Vocês podem confirmar a disponibilidade e o valor para essas datas?'
  ].join('\n'));
});

test('nomes sem "Chalé" ganham o artigo certo e as noites aparecem no plural', () => {
  const message = buildWhatsAppMessage({ name: 'Laranja Lima' }, { checkin: '2026-12-28', checkout: '2027-01-02', adults: 2 });
  assert.match(message, /^Olá! Gostaria de reservar o chalé Laranja Lima pela reserva direta/);
  assert.match(message, /Check-in: 28\/12\/2026\nCheck-out: 02\/01\/2027 \(5 noites\)/);
});

test('a ajuda de combinação traz datas formatadas e a divisão por chalé', () => {
  const slots = [
    { nome: 'Chalé Beija-flor', adults: 2, children: 1, babies: 0, pets: 0 },
    { nome: 'Chalé Bromélia', adults: 2, children: 0, babies: 1, pets: 1 }
  ];
  const stay = { checkin: '2026-10-15', checkout: '2026-10-17', adults: 4, children: 1, babies: 1, pets: 1 };
  const message = buildComboHelpMessage(slots, stay);
  assert.match(message, /^Olá! Gostaria de reservar os chalés Beija-flor e Bromélia juntos para o meu grupo\./);
  assert.match(message, /Check-out: 17\/10\/2026 \(2 noites\)/);
  assert.match(message, /• Chalé Beija-flor: 2 adultos e 1 criança/);
  assert.match(message, /• Chalé Bromélia: 2 adultos, 1 bebê e 1 animal de estimação/);
  assert.doesNotMatch(message, /\d{4}-\d{2}-\d{2}/);
  assert.match(buildComboHelpMessage(slots, stay, { requiresAssistance: true }), /^Olá! Gostaria de ajuda para organizar a hospedagem do meu grupo/);
});

test('a ajuda da busca muda a abertura conforme o motivo', () => {
  const stay = { checkin: '2026-10-15', checkout: '2026-10-16', adults: 1 };
  assert.match(buildSearchHelpMessage(stay, 'no_availability'), /não encontrei chalés livres/);
  assert.match(buildSearchHelpMessage(stay, 'insufficient_capacity'), /não acomodam todo o meu grupo/);
  assert.match(buildSearchHelpMessage(stay, 'capacity'), /grupo grande/);
  assert.match(buildSearchHelpMessage(stay, 'availability_unknown'), /confirmar a disponibilidade/);
  assert.match(buildSearchHelpMessage(stay), /Check-in: 15\/10\/2026\nCheck-out: 16\/10\/2026 \(1 noite\)\nAdultos: 1/);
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
  assert.match(message, /^Olá! Gostaria de reservar os chalés Beija-flor e Bromélia pela reserva direta/);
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
