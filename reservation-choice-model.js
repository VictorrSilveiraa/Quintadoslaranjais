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

  function buildWhatsAppMessage(chalet = {}, state = {}) {
    const current = normalizeState(state);
    const subject = chalet.combo && Array.isArray(chalet.names) ? `os chalés ${joinNames(chalet.names)}` : `o ${chalet.name || 'chalé'}`;
    return [
      `Olá! Gostaria de solicitar um orçamento para ${subject}.`,
      '',
      `Check-in: ${formatDate(current.checkin)}`,
      `Check-out: ${formatDate(current.checkout)}`,
      `Adultos: ${current.adults}`,
      `Crianças: ${current.children}`,
      `Bebês: ${current.babies}`,
      `Animais de estimação: ${current.pets}`,
      '',
      'Vi no site a condição especial para reserva direta pelo WhatsApp.'
    ].join('\n');
  }

  function buildWhatsAppUrl(phone, chalet, state) {
    const digits = String(phone || '').replace(/\D/g, '');
    const url = new URL(`https://wa.me/${digits}`);
    url.searchParams.set('text', buildWhatsAppMessage(chalet, state));
    return url.toString();
  }

  const api = { normalizeState, formatDate, formatChoiceDetails, formatSummary, choiceCovers, buildWhatsAppMessage, onlineHint, buildWhatsAppUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (globalScope) globalScope.ReservationChoiceModel = api;
})(typeof window !== 'undefined' ? window : globalThis);

