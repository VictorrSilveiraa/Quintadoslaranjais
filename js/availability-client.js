(function attachAvailabilityClient(global) {
  const cache = new Map();
  function addDays(iso, amount) {
    const day = Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
    return new Date(day + amount * 86400000).toISOString().slice(0, 10);
  }
  function rangeIsClear(start, end, blocked) {
    if (!start || !end || end <= start) return false;
    for (let day = start; day < end; day = addDays(day, 1)) if (blocked.has(day)) return false;
    return true;
  }
  // Situação de um dia no calendário. Uma noite ocupada cuja noite anterior está
  // livre (e pode ser reservada a partir de hoje) ainda serve como dia de saída.
  function dayStatus(iso, blocked, today) {
    if (iso < today) return 'past';
    if (!blocked.has(iso)) return 'free';
    const previous = addDays(iso, -1);
    return previous >= today && !blocked.has(previous) ? 'checkout-only' : 'blocked';
  }
  // Marca o botão do dia com a situação, para o estilo e para leitores de tela.
  function markDay(button, status) {
    button.classList.toggle('is-past', status === 'past');
    button.classList.toggle('is-blocked', status === 'blocked');
    button.classList.toggle('is-checkout-only', status === 'checkout-only');
    const suffix = status === 'blocked' ? ', indisponível' : status === 'checkout-only' ? ', disponível somente para check-out' : '';
    if (suffix) button.dataset.label += suffix;
  }
  function endOfWindow(today) {
    const value = new Date(`${today}T12:00:00Z`);
    value.setUTCMonth(value.getUTCMonth() + 15);
    return value.toISOString().slice(0, 10);
  }
  async function getBlocked(chalet = '', options = {}) {
    if (typeof location !== 'undefined' && location.protocol === 'file:') return { blocked: new Set(), status: 'unknown' };
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(part => [part.type, part.value]));
    const from = `${parts.year}-${parts.month}-${parts.day}`;
    const key = `${chalet}:${from}`;
    const cached = cache.get(key);
    if (!options.force && cached && Date.now() - cached.at < 15 * 60000) return cached.value;
    const params = new URLSearchParams({ from, to: endOfWindow(from) });
    if (chalet) params.set('chalet', chalet);
    try {
      const response = await fetch(`/api/blocked-dates?${params}`, { signal: options.signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Calendário indisponível');
      const data = await response.json();
      const freshness = chalet ? data.chaletFreshness : data.dataFreshness;
      const value = { blocked: new Set(chalet ? data.blockedNights : data.allBlockedNights), status: freshness === 'fresh' ? 'fresh' : 'unknown' };
      cache.set(key, { at: Date.now(), value });
      return value;
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      return { blocked: new Set(), status: 'unknown' };
    }
  }
  async function findStay(state, signal) {
    if (typeof location !== 'undefined' && location.protocol === 'file:') return { results: [], dataFreshness: 'unknown', reason: 'availability_unknown' };
    const params = new URLSearchParams({ checkin: state.checkin, checkout: state.checkout, adults: String(state.adults), children: String(state.children), babies: String(state.babies), pets: String(state.pets) });
    const response = await fetch(`/api/availability?${params}`, { signal, cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Não foi possível consultar a disponibilidade.');
    return data;
  }
  const api = { addDays, rangeIsClear, dayStatus, markDay, getBlocked, findStay };
  global.AvailabilityClient = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
