(function(global) {
  const sharedAmenities = [['parking', 'Estacionamento gratuito'], ['paw', 'Permitido animais'], ['mountain', 'Vista para as montanhas']];
  const sharedStorySections = [
    { title: 'Acesso do hóspede', paragraphs: ['Estaremos à disposição para receber você na chegada e esclarecer dúvidas sobre o chalé e seu funcionamento.'] },
    { title: 'Durante sua estadia', paragraphs: ['A anfitriã e o coanfitrião podem ajudar com dicas de passeios por Viçosa do Ceará, incluindo trilhas e cachoeiras, e indicar guia turístico quando solicitado.'] },
    { title: 'Outras observações', paragraphs: ['Por ser uma propriedade privada no sítio, você poderá encontrar familiares da anfitriã ou trabalhadores do espaço, sem perder a privacidade da sua estadia.'] }
  ];
  const familyChaletDescription = 'Um chalé para família e amigos, com dormitório e área gourmet integrados, varanda com vista para as montanhas e jacuzzi rústica ao ar livre. Café da manhã incluso.';
  const familyChaletFacts = [['guest', 'Até 5 pessoas', 'Família ou amigos'], ['bed', 'Camas e rede', 'King, solteiro e colchão no chão'], ['mountain', 'Vista para as montanhas', 'Varanda e natureza']];
  const familyChaletAmenities = [['wifi', 'Wi-Fi'], ['snow', 'Ar-condicionado'], ['tv', 'Smart TV'], ['coffee', 'Café da manhã incluso'], ['kitchen', 'Área gourmet equipada'], ['bed', 'Cama king e de solteiro'], ['hammock', 'Rede'], ['bath', 'Jacuzzi rústica externa'], ['shower', 'Chuveiro externo'], ['fire', 'Lareira externa'], ['parking', 'Estacionamento gratuito'], ['mountain', 'Vista para as montanhas'], ['paw', 'Permitido animais']];
  const familyChaletSpace = { title: 'O espaço', paragraphs: [
    'Acomoda até 5 pessoas: uma cama king, uma cama de solteiro, um colchão no chão e uma rede. O dormitório e a área gourmet são integrados. Há ar-condicionado, Smart TV e Wi-Fi.',
    'A área gourmet dispõe de pia, fogão elétrico, utensílios, micro-ondas, cafeteira e sanduicheira. Do lado de fora, a varanda tem vista para as montanhas; o chuveiro e a jacuzzi rústica convidam a relaxar. Há espaço para fogueira e caminhadas pelo sítio.'
  ] };
  const intimateChaletFacts = [['guest', 'Até 3 pessoas', 'Ideal para casal'], ['bed', '2 camas', 'Conforto intimista'], ['leaf', 'Vista para o jardim', 'Natureza e sossego']];
  const intimateChaletAmenities = [['wifi', 'Wi-Fi'], ['hammock', 'Varanda com rede'], ['coffee', 'Café da manhã incluso'], ['snow', 'Ar-condicionado'], ['bath', 'Banheiro privado'], ['minibar', 'Frigobar'], ['fire', 'Lareira externa'], ['bed', 'Cama queen e de solteiro'], ['tv', 'Smart TV'], ...sharedAmenities];
  const intimateChaletSpace = { title: 'O espaço', paragraphs: [
    'O chalé acomoda até 3 hóspedes em uma proposta acolhedora e intimista, com 2 camas e banheiro privado. Conta com ar-condicionado, Smart TV, frigobar e Wi-Fi.',
    'Na área externa, a varanda com rede se abre para o jardim e para a natureza da Quinta. A área de jantar e o jardim compartilhados completam a experiência com conforto e tranquilidade.'
  ] };
  const data = {
    lima: {
      name: 'Laranja Lima', capacity: 5, petCapacity: 2,
      description: familyChaletDescription,
      facts: familyChaletFacts,
      amenities: familyChaletAmenities,
      airbnb: 'https://www.airbnb.com.br/rooms/819817143471556212',
      story: {
        intro: 'O Chalé Laranja Lima fica na Quinta dos Laranjais, no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará. O acesso é por asfalto, com apenas os últimos 500 m em estrada de terra. Café da manhã incluso e uma fogueira à noite completam a estadia em meio à natureza.',
        sections: [
          familyChaletSpace,
          ...sharedStorySections
        ]
      }
    },
    terra: {
      name: 'Laranja da Terra', capacity: 3, petCapacity: 2,
      description: 'Um chalé acolhedor em contato com a natureza e o canto dos pássaros, a 4 km do centro de Viçosa do Ceará. Acorde com café da manhã incluso e aproveite a fogueira à noite.',
      facts: [['guest', 'Até 3 pessoas', 'Para família ou amigos'], ['bed', '2 camas', 'Queen e solteiro'], ['leaf', 'Vista para o jardim', 'E para as montanhas']],
      amenities: [['wifi', 'Wi-Fi'], ['hammock', 'Varanda com rede'], ['coffee', 'Café da manhã incluso'], ['snow', 'Ar-condicionado'], ['bath', 'Banheiro interno'], ['fire', 'Lareira externa'], ['bed', 'Cama queen e de solteiro'], ['bath', 'Jacuzzi rústica externa'], ['tv', 'Smart TV'], ...sharedAmenities],
      airbnb: 'https://www.airbnb.com.br/rooms/883176059632724325',
      story: {
        intro: 'O Chalé Laranja da Terra fica na Quinta dos Laranjais, no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará. O acesso é por asfalto, com apenas os últimos 500 m em estrada de terra. Aqui, o canto dos pássaros acompanha dias de paz e aconchego. O café da manhã está incluso, e a fogueira à noite é uma cortesia.',
        sections: [
          { title: 'O espaço', paragraphs: [
            'Ambiente familiar e agradável para reunir família e amigos. O chalé acomoda até 3 pessoas, com uma cama queen, uma cama de solteiro e um colchonete extra se necessário. Conta com ar-condicionado, Smart TV, banheiro interno e Wi-Fi de ótima qualidade.',
            'Na área externa, há varanda com vista para as montanhas e o jardim, local para fogueira, muito verde e espaço para caminhar com tranquilidade pelo sítio.'
          ] },
          ...sharedStorySections
        ]
      }
    },
    tangerina: {
      name: 'Chalé Tangerina', capacity: 5, petCapacity: 2,
      description: familyChaletDescription,
      facts: familyChaletFacts,
      amenities: familyChaletAmenities,
      airbnb: 'https://www.airbnb.com.br/rooms/1058823188884866940',
      story: {
        intro: 'O Chalé Tangerina fica na Quinta dos Laranjais Chalés, no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará. O acesso é por asfalto, com apenas os últimos 500 m em estrada de terra. Viva uma experiência em contato com a natureza, o canto dos pássaros, a paz e o aconchego. Café da manhã incluso e uma fogueira à noite como cortesia.',
        sections: [familyChaletSpace, ...sharedStorySections]
      }
    },
    'beija-flor': {
      name: 'Chalé Beija-flor', capacity: 3, petCapacity: 2,
      description: 'O Chalé Beija-flor é ideal para casal que busca uma proposta mais intimista e exclusiva. Você não vai querer sair desse lugar charmoso e único.',
      facts: intimateChaletFacts,
      amenities: intimateChaletAmenities,
      airbnb: 'https://www.airbnb.com.br/rooms/1706240776584966660',
      story: {
        intro: 'O Chalé Beija-flor fica na Quinta dos Laranjais, no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará. Uma proposta intimista e exclusiva em contato com a natureza, com café da manhã incluso.',
        sections: [intimateChaletSpace, ...sharedStorySections]
      }
    },
    bromelia: {
      name: 'Chalé Bromélia', capacity: 3, petCapacity: 2,
      description: 'O Chalé Bromélia é ideal para casal que busca uma proposta mais intimista e exclusiva. Reúne bom gosto e conforto para dias inesquecíveis. Você não vai querer sair desse lugar charmoso e único.',
      facts: intimateChaletFacts,
      amenities: intimateChaletAmenities,
      airbnb: 'https://www.airbnb.com.br/rooms/1706122426531594159',
      story: {
        intro: 'O Chalé Bromélia fica na Quinta dos Laranjais, no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará. Reúne bom gosto, conforto e uma proposta intimista em contato com a natureza, com café da manhã incluso.',
        sections: [intimateChaletSpace, ...sharedStorySections]
      }
    }
  };
  const paths = {
    guest: '<circle cx="12" cy="7.5" r="3.5"/><path d="M4.5 20v-2c0-3.3 2.8-5.5 7.5-5.5s7.5 2.2 7.5 5.5v2H4.5Z"/>',
    bed: '<path d="M3 20V5m18 15V8M3 16h18M3 10h18v6H3zM6 10V7h5v3m2 0V7h5v3"/>',
    wifi: '<path d="M2.5 8.5a15.5 15.5 0 0 1 19 0M5.5 12a11 11 0 0 1 13 0M8.7 15.5a6 6 0 0 1 6.6 0M12 19h.01"/>',
    leaf: '<path d="M20.5 3.5C10 3.5 4 7 4 14a6 6 0 0 0 6 6c7 0 10.5-6 10.5-16.5Z"/><path d="M5.5 18.5c2.8-4 6.8-7.2 11.5-9.5"/>',
    coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm13 1h1.5a2.5 2.5 0 0 1 0 5H17M3 21h17M8 4v2m4-3v3m4-2v2"/>',
    fire: '<path d="m15.59 1.91 1.02.8C22.17 7.04 25 11.46 25 15.98a8.99 8.99 0 0 1-.5 3.02H31v2h-2v9a1 1 0 0 1-.88 1H4a1 1 0 0 1-1-.88V21H1v-2h6.42c-.28-.9-.42-1.91-.42-3.01 0-2.25 1.1-4.82 3.27-7.75l.27-.35.55-.73 1.78 1.12L15.6 1.9zM27 21H5v8h22v-8zM16.4 5.1l-2.6 6.1-2.21-1.37-.17.24C9.87 12.3 9.07 14.2 9 15.77l-.01.21c0 1.1.17 2.04.48 2.85l.07.17h3a6.1 6.1 0 0 1-.05-.83c0-1.52.86-3.19 2.52-5.07l.24-.27.74-.81.74.8c1.82 2 2.76 3.76 2.76 5.35 0 .3-.02.57-.05.83h3.06l-.14-.07a6.7 6.7 0 0 0 .63-2.95c0-3.42-2.03-6.93-6.17-10.51l-.43-.36zm-.4 9.94-.08.1c-.9 1.14-1.36 2.11-1.41 2.88l-.01.15c0 .35.03.63.09.83h2.82c.06-.2.09-.48.09-.83 0-.79-.46-1.8-1.42-3.04l-.08-.1z"/>',
    snow: '<path d="M17 1v4.03l4.03-2.32 1 1.73L17 7.34v6.93l6-3.47V5h2v4.65l3.49-2.02 1 1.74L26 11.38l4.03 2.33-1 1.73-5.03-2.9L18 16l6 3.46 5.03-2.9 1 1.73L26 20.62l3.49 2.01-1 1.74L25 22.35V27h-2v-5.8l-6-3.47v6.93l5.03 2.9-1 1.73L17 26.97V31h-2v-4.03l-4.03 2.32-1-1.73 5.03-2.9v-6.93L9 21.2V27H7v-4.65l-3.49 2.02-1-1.74L6 20.62l-4.03-2.33 1-1.73L8 19.46 14 16l-6-3.46-5.03 2.9-1-1.73L6 11.38 2.51 9.37l1-1.74L7 9.65V5h2v5.8l6 3.47V7.34l-5.03-2.9 1-1.73L15 5.03V1z"/>',
    tv: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8m-4-4v4"/>',
    bath: '<path d="M4 11h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6Zm2 0V6a3 3 0 0 1 6 0m-2 2h4M7 21v1m10-1v1"/>',
    kitchen: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 10h18M7 15h.01M11 15h.01M16 13h3v4h-3z"/>',
    minibar: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M9 6v1m0 7v2"/>',
    shower: '<path d="M5 20V8a4 4 0 0 1 4-4h3m0 0a4 4 0 0 1 4 4v1m-6 0h12M12 13v1m4-1v1m4-1v1m-8 5v1m4-1v1m4-1v1"/>',
    hammock: '<path d="M2 7v12m20-12v12M3 8c4 8 14 8 18 0M5 9l2 4m12-4-2 4M7 13c2 3 8 3 10 0"/>',
    parking: '<path d="M26 19a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM7 18a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm20.7-5 .41 1.12A4.97 4.97 0 0 1 30 18v9a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2H8v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9c0-1.57.75-2.96 1.89-3.88L4.3 13H2v-2h3v.15L6.82 6.3A2 2 0 0 1 8.69 5h14.62c.83 0 1.58.52 1.87 1.3L27 11.15V11h3v2h-2.3zM6 25H4v2h2v-2zm22 0h-2v2h2v-2zm0-2v-5a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v5h24zm-3-10h.56L23.3 7H8.69l-2.25 6H25zm-15 7h12v-2H10v2z"/>',
    paw: '<path d="M13.7 13.93a4 4 0 0 1 5.28.6l.29.37 4.77 6.75a4 4 0 0 1 .6 3.34 4 4 0 0 1-4.5 2.91l-.4-.08-3.48-.93a1 1 0 0 0-.52 0l-3.47.93a4 4 0 0 1-2.94-.35l-.4-.25a4 4 0 0 1-1.2-5.2l.23-.37 4.77-6.75a4 4 0 0 1 .96-.97zm3.75 1.9a2 2 0 0 0-2.98.08l-.1.14-4.84 6.86a2 2 0 0 0 2.05 3.02l.17-.04 4-1.07a1 1 0 0 1 .5 0l3.97 1.06.15.04a2 2 0 0 0 2.13-2.97l-4.95-7.01zM27 12a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 12a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm22 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm6-10a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm10 0a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM11 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
    mountain: '<path d="m2 20 7-11 4 6 2-3 7 8H2Z"/><path d="m9 9 2 3 1.5-1.5M15 12l2 2 1-1"/>'
  };
  function validateReservationDates(arrival, departure, today) {
    if (!arrival || arrival < today) return 'Selecione uma data de check-in a partir de hoje.';
    if (!departure || departure <= arrival) return 'Selecione um check-out depois do check-in.';
    return '';
  }
  function buildReservationUrl(base, arrival, departure, counts) {
    const url = new URL(base);
    url.searchParams.set('check_in', arrival);
    url.searchParams.set('check_out', departure);
    url.searchParams.set('guests', String(counts.adults + counts.children));
    url.searchParams.set('adults', String(counts.adults));
    if (counts.children) url.searchParams.set('children', String(counts.children));
    if (counts.babies) url.searchParams.set('infants', String(counts.babies));
    if (counts.pets) url.searchParams.set('pets', String(counts.pets));
    return url.toString();
  }
  // Motor de reservas próprio (HotelLink, integrado ao Hospedin). Não permite
  // pré-selecionar o chalé: abre com datas e hóspedes e lista os chalés livres.
  const bookingEngine = Object.freeze({ url: 'https://book.securebookings.net/roomrate', id: 'c3976656-ec5c-1793557467-467d-83cc-fd8a140be930', lang: 'br' });
  const engineMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // O motor ignora datas ISO; aceita "15 Jan 2027".
  function formatEngineDate(iso) {
    return `${Number(iso.slice(8, 10))} ${engineMonths[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
  }
  function buildBookingEngineUrl({ checkin, checkout, adults, children = 0, rooms = 1 }) {
    const url = new URL(bookingEngine.url);
    url.searchParams.set('id', bookingEngine.id);
    url.searchParams.set('lang', bookingEngine.lang);
    url.searchParams.set('check_in', formatEngineDate(checkin));
    url.searchParams.set('check_out', formatEngineDate(checkout));
    url.searchParams.set('filter_adult', String(adults));
    url.searchParams.set('filter_child', String(children));
    url.searchParams.set('filter_room', String(rooms));
    return url.toString();
  }
  function stayNights(arrival, departure) {
    if (!arrival || !departure || departure <= arrival) return 0;
    const utc = (iso) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
    return Math.round((utc(departure) - utc(arrival)) / 86400000);
  }
  function getListingMeta(chalet) {
    if (chalet?.statusLabel) return { kind: 'status', label: chalet.statusLabel };
    return {
      kind: 'rating',
      rating: chalet.rating,
      reviews: chalet.reviews,
      label: `${chalet.rating} · ${chalet.reviews} avaliações`
    };
  }
  // Diária de referência (centavos) para 2 adultos com café, lida no motor em 2026-12-18.
  // Ordena a busca e aparece como "a partir de"; o valor final é o do motor.
  const referenceNightly = { lima: 75000, terra: 68000, tangerina: 75000, 'beija-flor': 60000, bromelia: 60000 };
  for (const [key, cents] of Object.entries(referenceNightly)) data[key].referenceNightly = cents;
  Object.assign(data.lima, { key: 'lima', rating: '5,0', reviews: 14, cover: 'assets/laranja-lima/exterior/01.webp' });
  Object.assign(data.terra, { key: 'terra', rating: '5,0', reviews: 21, cover: 'assets/laranja-da-terra/quintal/chale-fogueira-noite.webp' });
  Object.assign(data.tangerina, { key: 'tangerina', statusLabel: 'Novo', cover: 'assets/chale-tangerina/exterior/01.webp' });
  Object.assign(data['beija-flor'], { key: 'beija-flor', statusLabel: 'Novo', cover: 'assets/chale-beija-flor/exterior/capa.webp' });
  Object.assign(data.bromelia, { key: 'bromelia', statusLabel: 'Novo', cover: 'assets/chale-bromelia/exterior/capa.webp' });
  const api = { chaletData: data, paths, validateReservationDates, buildReservationUrl, bookingEngine, formatEngineDate, buildBookingEngineUrl, stayNights, getListingMeta };
  global.ChaletCatalog = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
