(function initReservationChoiceModel(globalScope) {
  const MONTHS = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

  function safeCount(value, fallback) {
    const count = Number(value);
    return Number.isInteger(count) && count >= 0 ? count : fallback;
  }

  function normalizeState(state = {}) {
    return {
      checkin: typeof state.checkin === 'string' ? state.checkin : '',
      checkout: typeof state.checkout === 'string' ? state.checkout : '',
      adults: safeCount(state.adults, 1),
      children: safeCount(state.children, 0),
      babies: safeCount(state.babies, 0),
      pets: safeCount(state.pets, 0)
    };
  }

  function parseISODate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    return { year, month, day };
  }

  function formatDate(value) {
    const date = parseISODate(value);
    if (!date) return 'A definir';
    return `${String(date.day).padStart(2, '0')}/${String(date.month).padStart(2, '0')}/${date.year}`;
  }

  function formatPeriod(checkin, checkout) {
    const start = parseISODate(checkin);
    const end = parseISODate(checkout);
    if (!start || !end) return 'Datas a definir';
    if (start.year === end.year && start.month === end.month) {
      return `${start.day}–${end.day} ${MONTHS[start.month - 1]} ${start.year}`;
    }
    if (start.year === end.year) {
      return `${start.day} ${MONTHS[start.month - 1]}–${end.day} ${MONTHS[end.month - 1]} ${start.year}`;
    }
    return `${start.day} ${MONTHS[start.month - 1]} ${start.year}–${end.day} ${MONTHS[end.month - 1]} ${end.year}`;
  }

  function formatChoicePeriod(checkin, checkout) {
    const start = parseISODate(checkin);
    const end = parseISODate(checkout);
    if (!start || !end) return 'A definir';
    if (start.year === end.year && start.month === end.month) {
      return `${start.day}–${end.day} ${MONTHS[start.month - 1]}`;
    }
    return `${start.day} ${MONTHS[start.month - 1]}–${end.day} ${MONTHS[end.month - 1]}`;
  }

  function quantity(count, singular, plural) {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  function formatSummary(chalet = {}, state = {}) {
    const current = normalizeState(state);
    const parts = [chalet.name || 'Chalé', formatPeriod(current.checkin, current.checkout)];
    parts.push(quantity(current.adults, 'adulto', 'adultos'));
    if (current.children) parts.push(quantity(current.children, 'criança', 'crianças'));
    if (current.babies) parts.push(quantity(current.babies, 'bebê', 'bebês'));
    if (current.pets) parts.push(quantity(current.pets, 'animal de estimação', 'animais de estimação'));
    return parts.join(' · ');
  }

  function formatChoiceDetails(chalet = {}, state = {}) {
    const current = normalizeState(state);
    const guests = current.adults + current.children;
    return {
      chalet: chalet.name || 'Chalé',
      dates: formatChoicePeriod(current.checkin, current.checkout),
      guests: quantity(guests, 'hóspede', 'hóspedes')
    };
  }

  // Fotos de capa para o resumo: uma por chalé, no máximo três.
  function choiceCovers(chalet = {}) {
    const list = Array.isArray(chalet.covers) ? chalet.covers : [chalet.cover];
    return list.filter((src) => typeof src === 'string' && src.trim()).slice(0, 3);
  }

  function joinNames(names) {
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0] || '';
  }

  // O motor lista todos os chalés livres; o texto lembra qual escolher.
  function onlineHint(chalet = {}) {
    const choice = chalet.combo && Array.isArray(chalet.names) ? `os chalés ${joinNames(chalet.names)}` : `o ${chalet.name || 'chalé'}`;
    return `Confira os valores e conclua no sistema de reservas da Quinta. Na próxima tela, escolha ${choice}.`;
  }

  function countNights(checkin, checkout) {
    const start = parseISODate(checkin);
    const end = parseISODate(checkout);
    if (!start || !end) return 0;
    const nights = Math.round((Date.UTC(end.year, end.month - 1, end.day) - Date.UTC(start.year, start.month - 1, start.day)) / 86400000);
    return nights > 0 ? nights : 0;
  }

  // "Laranja Lima" vira "o chalé Laranja Lima"; "Chalé Tangerina" fica como está.
  function chaletSubject(chalet = {}) {
    if (chalet.combo && Array.isArray(chalet.names)) return `os chalés ${joinNames(chalet.names)}`;
    const name = String(chalet.name || '').trim();
    if (!name) return 'um chalé';
    return /^chalé\s/i.test(name) ? `o ${name}` : `o chalé ${name}`;
  }

  // Bloco de dados da estadia, igual em todas as mensagens que levam datas e hóspedes.
  function stayLines(state = {}) {
    const current = normalizeState(state);
    const nights = countNights(current.checkin, current.checkout);
    const checkout = formatDate(current.checkout);
    return [
      `Check-in: ${formatDate(current.checkin)}`,
      `Check-out: ${nights ? `${checkout} (${quantity(nights, 'noite', 'noites')})` : checkout}`,
      `Adultos: ${current.adults}`,
      `Crianças: ${current.children}`,
      `Bebês: ${current.babies}`,
      `Animais de estimação: ${current.pets}`
    ];
  }

  // Botão "Reservar pelo WhatsApp" do pop-up de reserva (chalé único ou combinação).
  function buildWhatsAppMessage(chalet = {}, state = {}) {
    return [
      `Olá! Gostaria de reservar ${chaletSubject(chalet)} pela reserva direta, com a condição especial do site.`,
      '',
      ...stayLines(state),
      '',
      'Vocês podem confirmar a disponibilidade e o valor para essas datas?'
    ].join('\n');
  }

  function formatAllocation(slot = {}) {
    const parts = [quantity(safeCount(slot.adults, 0), 'adulto', 'adultos')];
    if (safeCount(slot.children, 0)) parts.push(quantity(slot.children, 'criança', 'crianças'));
    if (safeCount(slot.babies, 0)) parts.push(quantity(slot.babies, 'bebê', 'bebês'));
    if (safeCount(slot.pets, 0)) parts.push(quantity(slot.pets, 'animal de estimação', 'animais de estimação'));
    return `• ${slot.nome || slot.name || 'Chalé'}: ${joinNames(parts)}`;
  }

  // Botão "Pedir ajuda pelo WhatsApp" de uma combinação de chalés na busca.
  function buildComboHelpMessage(slots = [], state = {}, options = {}) {
    const names = slots.map((slot) => String(slot.nome || slot.name || '').replace(/^Chalé\s+/i, '')).filter(Boolean);
    const opening = options.requiresAssistance
      ? `Olá! Gostaria de ajuda para organizar a hospedagem do meu grupo nos chalés ${joinNames(names)}.`
      : `Olá! Gostaria de reservar os chalés ${joinNames(names)} juntos para o meu grupo.`;
    return [
      opening,
      '',
      ...stayLines(state),
      '',
      'Divisão sugerida pelo site:',
      ...slots.map(formatAllocation),
      '',
      'Vocês podem confirmar a disponibilidade e o valor?'
    ].join('\n');
  }

  // Link de ajuda da busca quando não há resultado ou o calendário não respondeu.
  const SEARCH_HELP_OPENINGS = {
    no_availability: 'Olá! Fiz uma busca no site e não encontrei chalés livres para essas datas. Vocês têm alguma alternativa?',
    insufficient_capacity: 'Olá! Fiz uma busca no site e os chalés livres não acomodam todo o meu grupo nessas datas. Vocês têm alguma alternativa?',
    capacity: 'Olá! Tenho um grupo grande e gostaria de saber se é possível nos hospedar na Quinta.'
  };

  function buildSearchHelpMessage(state = {}, reason = '') {
    return [
      SEARCH_HELP_OPENINGS[reason] || 'Olá! Fiz uma busca no site e gostaria de confirmar a disponibilidade dos chalés para essas datas.',
      '',
      ...stayLines(state)
    ].join('\n');
  }

  function whatsAppUrl(phone, text) {
    const digits = String(phone || '').replace(/\D/g, '');
    const url = new URL(`https://wa.me/${digits}`);
    url.searchParams.set('text', text);
    return url.toString();
  }

  function buildWhatsAppUrl(phone, chalet, state) {
    return whatsAppUrl(phone, buildWhatsAppMessage(chalet, state));
  }

  const api = { normalizeState, formatDate, formatChoiceDetails, formatSummary, choiceCovers, buildWhatsAppMessage, buildComboHelpMessage, buildSearchHelpMessage, whatsAppUrl, onlineHint, buildWhatsAppUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (globalScope) globalScope.ReservationChoiceModel = api;
})(typeof window !== 'undefined' ? window : globalThis);

