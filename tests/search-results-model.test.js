const test = require('node:test');
const assert = require('node:assert/strict');
const ResultsModel = require('../js/search-results-model.js');

test('descreve três resultados com recomendação e duas alternativas', () => {
  assert.deepEqual(ResultsModel.describe({ compatibleCount: 3, incompatibleCount: 0 }), {
    title: '3 chalés disponíveis para sua estadia',
    recommendationLabel: 'Recomendado para você',
    alternativesTitle: 'Outras 2 opções disponíveis',
    hasRecommendation: true,
    hasAlternatives: true,
    hasUnavailable: false
  });
});

test('flexiona a cópia quando existe somente um resultado', () => {
  assert.deepEqual(ResultsModel.describe({ compatibleCount: 1, incompatibleCount: 2 }), {
    title: '1 chalé disponível para sua estadia',
    recommendationLabel: 'Recomendado para você',
    alternativesTitle: '',
    hasRecommendation: true,
    hasAlternatives: false,
    hasUnavailable: true
  });
});

test('mantém o estado vazio separado dos resultados incompatíveis', () => {
  assert.deepEqual(ResultsModel.describe({ compatibleCount: 0, incompatibleCount: 3 }), {
    title: 'Nenhum chalé disponível para este grupo',
    recommendationLabel: '',
    alternativesTitle: '',
    hasRecommendation: false,
    hasAlternatives: false,
    hasUnavailable: true
  });
});

test('usa o singular correto para uma única alternativa', () => {
  assert.equal(ResultsModel.describe({ compatibleCount: 2, incompatibleCount: 0 }).alternativesTitle, 'Outra opção disponível');
});

test('rejeita contagens negativas ou fracionárias', () => {
  assert.throws(() => ResultsModel.describe({ compatibleCount: -1, incompatibleCount: 0 }), /contagem/i);
  assert.throws(() => ResultsModel.describe({ compatibleCount: 2.5, incompatibleCount: 0 }), /contagem/i);
});

test('usa somente um campo curto explícito e não reaproveita a descrição longa', () => {
  assert.equal(ResultsModel.cardDescription({ shortDescription: 'Uma frase curta curada.' }), 'Uma frase curta curada.');
  assert.equal(ResultsModel.cardDescription({ description: 'Uma descrição longa que não deve aparecer no card.' }), '');
});

test('resume as camas sem expor os tipos no card', () => {
  const chalet = {
    facts: [['guest', 'Até 3 pessoas', 'Para família'], ['bed', '2 camas', 'Queen e solteiro']]
  };
  assert.deepEqual(ResultsModel.bedSummary(chalet), { count: '2 camas', detail: 'Queen e solteiro' });
});

test('expõe os três fatos do detalhe com hóspedes, camas e paisagem', () => {
  assert.deepEqual(ResultsModel.cardFacts({ facts: [
    ['guest', 'Até 5 pessoas', 'Família ou amigos'],
    ['bed', 'Camas e rede', 'King, solteiro e colchão no chão'],
    ['mountain', 'Vista para as montanhas', 'Varanda e natureza']
  ] }), [
    { icon: 'guest', title: 'Até 5 hóspedes', detail: 'Família ou amigos' },
    { icon: 'bed', title: 'Camas e rede', detail: 'King, solteiro e colchão no chão' },
    { icon: 'mountain', title: 'Vista para as montanhas', detail: 'Varanda e natureza' }
  ]);
});

test('encurta o motivo de indisponibilidade para a linha compacta', () => {
  assert.equal(
    ResultsModel.shortConflict('Este chalé acomoda até 3 hóspedes, não incluindo bebês.'),
    'Acomoda até 3 hóspedes'
  );
  assert.equal(ResultsModel.shortConflict('Consulte o anfitrião antes de reservar.'), 'Consulte o anfitrião antes de reservar.');
  assert.equal(
    ResultsModel.shortConflict('Este chalé acomoda até 3 hóspedes, não incluindo bebês. Acima de 2 animais de estimação, consulte o anfitrião antes de reservar.'),
    'Acomoda até 3 hóspedes · Acima de 2 animais de estimação, consulte o anfitrião antes de reservar.'
  );
});

test('seleciona comodidades reais pela prioridade do card', () => {
  const chalet = { amenities: [
    ['wifi', 'Wi-Fi'], ['hammock', 'Varanda com rede'], ['coffee', 'Café da manhã incluso'],
    ['bath', 'Banheiro interno'], ['fire', 'Lareira externa'], ['bath', 'Jacuzzi rústica externa'],
    ['parking', 'Estacionamento gratuito'], ['paw', 'Permitido animais']
  ] };
  assert.deepEqual(ResultsModel.cardAmenities(chalet, { pets: 1 }, 4), [
    { icon: 'paw', label: 'Aceita pets' },
    { icon: 'coffee', label: 'Café da manhã' },
    { icon: 'bath', label: 'Jacuzzi' },
    { icon: 'fire', label: 'Fogueira' }
  ]);
  assert.equal(ResultsModel.cardAmenities(chalet, { pets: 0 }, 3).some((item) => item.icon === 'paw'), false);
});

test('entrega as oito comodidades curadas dos chalés familiares', () => {
  assert.deepEqual(ResultsModel.cardAmenities({ key: 'lima' }, {}, 8), [
    { icon: 'bath', label: 'Jacuzzi externa' },
    { icon: 'coffee', label: 'Café da manhã' },
    { icon: 'kitchen', label: 'Área gourmet' },
    { icon: 'snow', label: 'Ar-condicionado' },
    { icon: 'paw', label: 'Aceita pets' },
    { icon: 'fire', label: 'Lareira externa' },
    { icon: 'bed', label: 'King + solteiro' },
    { icon: 'wifi', label: 'Wi-Fi' }
  ]);
  assert.deepEqual(
    ResultsModel.cardAmenities({ key: 'tangerina' }, {}, 8),
    ResultsModel.cardAmenities({ key: 'lima' }, {}, 8)
  );
});

test('entrega as oito comodidades curadas do Laranja da Terra', () => {
  assert.deepEqual(ResultsModel.cardAmenities({ key: 'terra' }, {}, 8), [
    { icon: 'bath', label: 'Jacuzzi externa' },
    { icon: 'coffee', label: 'Café da manhã' },
    { icon: 'snow', label: 'Ar-condicionado' },
    { icon: 'paw', label: 'Aceita pets' },
    { icon: 'hammock', label: 'Varanda com rede' },
    { icon: 'fire', label: 'Lareira externa' },
    { icon: 'shower', label: 'Banheiro interno' },
    { icon: 'wifi', label: 'Wi-Fi' }
  ]);
});

test('entrega oito comodidades curadas aos novos chalés sem jacuzzi', () => {
  const expected = [
    { icon: 'coffee', label: 'Café da manhã' },
    { icon: 'snow', label: 'Ar-condicionado' },
    { icon: 'hammock', label: 'Varanda com rede' },
    { icon: 'minibar', label: 'Frigobar' },
    { icon: 'fire', label: 'Lareira externa' },
    { icon: 'tv', label: 'Smart TV' },
    { icon: 'parking', label: 'Estacionamento' },
    { icon: 'wifi', label: 'Wi-Fi' }
  ];
  for (const key of ['beija-flor', 'bromelia']) {
    assert.deepEqual(ResultsModel.cardAmenities({ key }, {}, 8), expected);
  }
});

test('monta a prévia com a primeira foto de cada ambiente e preserva o total', () => {
  const gallery = {
    rooms: [
      { titulo: 'Exterior', fotos: [{ src: 'exterior.webp', width: 1600, height: 900 }] },
      { titulo: 'Quintal', fotos: [{ src: 'quintal.webp', width: 1200, height: 900 }] },
      { titulo: 'Quarto', fotos: [{ src: 'quarto.webp', width: 900, height: 1200 }] },
      { titulo: 'Banheiro', fotos: [{ src: 'banheiro.webp', width: 900, height: 1200 }] },
      { titulo: 'Cozinha', fotos: [{ src: 'cozinha.webp', width: 1600, height: 900 }] }
    ],
    photos: Array.from({ length: 68 })
  };
  assert.deepEqual(ResultsModel.galleryPreview(gallery, 4), {
    total: 68,
    photos: [
      { src: 'exterior.webp', width: 1600, height: 900, room: 'Exterior' },
      { src: 'quintal.webp', width: 1200, height: 900, room: 'Quintal' },
      { src: 'quarto.webp', width: 900, height: 1200, room: 'Quarto' },
      { src: 'banheiro.webp', width: 900, height: 1200, room: 'Banheiro' }
    ]
  });
});

test('formata a diária de referência em reais, sem centavos', () => {
  assert.equal(ResultsModel.formatNightly(60000), 'R$ 600');
  assert.equal(ResultsModel.formatNightly(120000), 'R$ 1.200');
  assert.equal(ResultsModel.formatNightly(null), '');
});

const slot = (id, nome) => ({ id, nome });
test('explica a combinação recomendada quando nenhum chalé recebe o grupo sozinho', () => {
  const result = { type: 'combo', chalets: [slot('beija-flor', 'Chalé Beija-flor'), slot('bromelia', 'Chalé Bromélia')], requiresAssistance: false };
  assert.equal(ResultsModel.recommendationText(result, { adults: 6, children: 0 }),
    'Nenhum chalé recebe 6 pessoas sozinho, mas Beija-flor e Bromélia, lado a lado, acomodam todo o grupo pelo menor valor.');
  const three = { ...result, chalets: [slot('terra', 'Laranja da Terra'), ...result.chalets] };
  assert.match(ResultsModel.recommendationText(three, { adults: 7, children: 2 }), /recebe 9 pessoas sozinho, mas Laranja da Terra, Beija-flor e Bromélia, lado a lado/);
});

test('combinação que precisa de ajuda indica a equipe em vez do menor valor', () => {
  const result = { type: 'combo', chalets: [slot('beija-flor', 'Chalé Beija-flor'), slot('bromelia', 'Chalé Bromélia')], requiresAssistance: true };
  assert.equal(ResultsModel.recommendationText(result, { adults: 1, children: 5 }),
    'Nenhum chalé recebe 6 pessoas sozinho. Beija-flor e Bromélia, lado a lado, acomodam o grupo — a equipe ajuda a organizar a reserva.');
});

test('explica o chalé único de menor valor, no singular e no plural', () => {
  const result = { type: 'single', chalets: [slot('bromelia', 'Chalé Bromélia')] };
  assert.equal(ResultsModel.recommendationText(result, { adults: 2, children: 0 }), 'Para 2 pessoas, o Chalé Bromélia é a opção de menor valor livre nessas datas.');
  assert.equal(ResultsModel.recommendationText(result, { adults: 1, children: 0 }), 'Para 1 pessoa, o Chalé Bromélia é a opção de menor valor livre nessas datas.');
});

test('a frase cita os animais quando são eles que pedem dois chalés', () => {
  const result = { type: 'combo', why: 'pets', chalets: [slot('beija-flor', 'Chalé Beija-flor'), slot('bromelia', 'Chalé Bromélia')], requiresAssistance: false };
  assert.equal(ResultsModel.recommendationText(result, { adults: 2, children: 0, pets: 3 }),
    'Nenhum chalé recebe 3 animais de estimação sozinho, mas Beija-flor e Bromélia, lado a lado, acomodam todo o grupo pelo menor valor.');
});

test('combinação mais barata que um chalé único não diz que nenhum chalé comporta o grupo', () => {
  const result = { type: 'combo', why: 'price', chalets: [slot('beija-flor', 'Chalé Beija-flor'), slot('bromelia', 'Chalé Bromélia')], requiresAssistance: false };
  assert.equal(ResultsModel.recommendationText(result, { adults: 4, children: 0 }),
    'Para 4 pessoas, Beija-flor e Bromélia, lado a lado, saem por um valor menor que um chalé único livre nessas datas.');
});
