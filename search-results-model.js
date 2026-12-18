(function (global) {
  function assertCount(value) {
    if (!Number.isInteger(value) || value < 0) throw new TypeError('A contagem de resultados deve ser um inteiro não negativo.');
  }

  function describe({ compatibleCount, incompatibleCount }) {
    assertCount(compatibleCount);
    assertCount(incompatibleCount);
    const alternatives = Math.max(0, compatibleCount - 1);
    return {
      title: compatibleCount
        ? `${compatibleCount} ${compatibleCount === 1 ? 'chalé disponível' : 'chalés disponíveis'} para sua estadia`
        : 'Nenhum chalé disponível para este grupo',
      recommendationLabel: compatibleCount ? 'Recomendado para você' : '',
      alternativesTitle: alternatives
        ? alternatives === 1 ? 'Outra opção disponível' : `Outras ${alternatives} opções disponíveis`
        : '',
      hasRecommendation: compatibleCount > 0,
      hasAlternatives: alternatives > 0,
      hasUnavailable: incompatibleCount > 0
    };
  }

  function cardDescription(chalet) {
    return String(chalet?.shortDescription || chalet?.cardDescription || '').trim();
  }

  function shortConflict(reason) {
    const text = String(reason || '').trim();
    const capacity = text.match(/acomoda até\s+\d+\s+hóspedes?/i)?.[0];
    const pets = text.match(/acima de\s+\d+\s+animais de estimação,\s*consulte o anfitrião antes de reservar\.?/i)?.[0];
    const capitalize = (value) => value ? `${value[0].toUpperCase()}${value.slice(1)}` : '';
    if (capacity && pets) return `${capitalize(capacity)} · ${capitalize(pets)}`;
    return capitalize(capacity || pets) || text;
  }

  function bedSummary(chalet) {
    const fact = chalet?.facts?.find(([icon]) => icon === 'bed');
    if (!fact) return null;
    const explicit = String(fact[1]).match(/\d+\s+camas?/i)?.[0];
    const bedKinds = String(fact[2]).split(/\s*(?:,|\be\b|·)\s*/i).filter((item) => item && !/(colchão|rede)/i.test(item));
    return { count: explicit || (bedKinds.length ? `${bedKinds.length} ${bedKinds.length === 1 ? 'cama' : 'camas'}` : fact[1]), detail: fact[2] };
  }

  function cardFacts(chalet) {
    return (chalet?.facts || []).slice(0, 3).map(([icon, title, detail]) => ({
      icon,
      title: String(title).replace(/\bpessoas?\b/gi, (term) => term.toLowerCase() === 'pessoa' ? 'hóspede' : 'hóspedes'),
      detail
    }));
  }

  const amenityPriority = [
    { icon: 'paw', label: 'Aceita pets', matches: (icon, label, state) => state?.pets > 0 && icon === 'paw' && /animais/i.test(label) },
    { icon: 'coffee', label: 'Café da manhã', matches: (icon, label) => icon === 'coffee' && /café da manhã/i.test(label) },
    { icon: 'bath', label: 'Jacuzzi', matches: (icon, label) => icon === 'bath' && /jacuzzi/i.test(label) },
    { icon: 'fire', label: 'Fogueira', matches: (icon, label) => icon === 'fire' && /(lareira|fogueira)/i.test(label) },
    { icon: 'mountain', label: 'Vista', matches: (icon, label) => icon === 'mountain' && /montanhas/i.test(label) },
    { icon: 'hammock', label: 'Rede', matches: (icon, label) => icon === 'hammock' && /rede/i.test(label) },
    { icon: 'parking', label: 'Estacionamento', matches: (icon, label) => icon === 'parking' && /estacionamento/i.test(label) }
  ];
  const curatedAmenities = {
    lima: [
      ['bath', 'Jacuzzi externa'], ['coffee', 'Café da manhã'], ['kitchen', 'Área gourmet'], ['snow', 'Ar-condicionado'],
      ['paw', 'Aceita pets'], ['fire', 'Lareira externa'], ['bed', 'King + solteiro'], ['wifi', 'Wi-Fi']
    ],
    tangerina: [
      ['bath', 'Jacuzzi externa'], ['coffee', 'Café da manhã'], ['kitchen', 'Área gourmet'], ['snow', 'Ar-condicionado'],
      ['paw', 'Aceita pets'], ['fire', 'Lareira externa'], ['bed', 'King + solteiro'], ['wifi', 'Wi-Fi']
    ],
    terra: [
      ['bath', 'Jacuzzi externa'], ['coffee', 'Café da manhã'], ['snow', 'Ar-condicionado'], ['paw', 'Aceita pets'],
      ['hammock', 'Varanda com rede'], ['fire', 'Lareira externa'], ['shower', 'Banheiro interno'], ['wifi', 'Wi-Fi']
    ],
    'beija-flor': [
      ['coffee', 'Café da manhã'], ['snow', 'Ar-condicionado'], ['hammock', 'Varanda com rede'], ['minibar', 'Frigobar'],
      ['fire', 'Lareira externa'], ['tv', 'Smart TV'], ['parking', 'Estacionamento'], ['wifi', 'Wi-Fi']
    ],
    bromelia: [
      ['coffee', 'Café da manhã'], ['snow', 'Ar-condicionado'], ['hammock', 'Varanda com rede'], ['minibar', 'Frigobar'],
      ['fire', 'Lareira externa'], ['tv', 'Smart TV'], ['parking', 'Estacionamento'], ['wifi', 'Wi-Fi']
    ]
  };
  function cardAmenities(chalet, state, limit = 4) {
    const curated = curatedAmenities[chalet?.key];
    if (curated) return curated.slice(0, limit).map(([icon, label]) => ({ icon, label }));
    const source = chalet?.amenities || [];
    return amenityPriority
      .filter((item) => source.some(([icon, label]) => item.matches(icon, label, state)))
      .slice(0, limit)
      .map(({ icon, label }) => ({ icon, label }));
  }

  function galleryPreview(gallery, limit = 4) {
    const photos = (gallery?.rooms || []).flatMap((room) => {
      const photo = room.fotos?.find((item) => item.src);
      return photo ? [{ src: photo.src, width: photo.width, height: photo.height, room: room.titulo }] : [];
    }).slice(0, limit);
    return { total: gallery?.photos?.length || 0, photos };
  }

  // Diária de referência em reais inteiros, com milhar por ponto (sem depender do ICU).
  function formatNightly(cents) {
    if (!Number.isFinite(cents)) return '';
    return `R$ ${String(Math.round(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  }

  function nameList(slots) {
    const names = slots.map((slot) => String(slot.nome).replace(/^Chalé\s+/, ''));
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : names[0] || '';
  }

  function recommendationText(result, state) {
    const people = (state?.adults || 0) + (state?.children || 0);
    const peopleLabel = `${people} ${people === 1 ? 'pessoa' : 'pessoas'}`;
    if (result?.type === 'combo') {
      const list = nameList(result.chalets || []);
      if (result.why === 'price') return `Para ${peopleLabel}, ${list}, lado a lado, saem por um valor menor que um chalé único livre nessas datas.`;
      const pets = state?.pets || 0;
      const limit = result.why === 'pets' ? `${pets} ${pets === 1 ? 'animal de estimação' : 'animais de estimação'}` : peopleLabel;
      return result.requiresAssistance
        ? `Nenhum chalé recebe ${limit} sozinho. ${list}, lado a lado, acomodam o grupo — a equipe ajuda a organizar a reserva.`
        : `Nenhum chalé recebe ${limit} sozinho, mas ${list}, lado a lado, acomodam todo o grupo pelo menor valor.`;
    }
    return `Para ${peopleLabel}, o ${result?.chalets?.[0]?.nome || 'chalé'} é a opção de menor valor livre nessas datas.`;
  }

  const api = { describe, cardDescription, shortConflict, bedSummary, cardFacts, cardAmenities, galleryPreview, formatNightly, nameList, recommendationText };
  global.SearchResultsModel = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
