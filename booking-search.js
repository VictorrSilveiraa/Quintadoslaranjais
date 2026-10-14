(function (global) {
  const catalog = typeof module !== 'undefined' && module.exports ? require('./chalet-data.js') : global.ChaletCatalog;
  const fields = { checkin: 'check_in', checkout: 'check_out', adults: 'adults', children: 'children', babies: 'infants', pets: 'pets' };
  const minima = { adults: 1, children: 0, babies: 0, pets: 0 };
  function isRealDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  function validate(state, today) {
    if (!isRealDate(state.checkin) || state.checkin < today) return 'Selecione uma data de check-in a partir de hoje.';
    if (!isRealDate(state.checkout) || state.checkout <= state.checkin) return 'Selecione um check-out depois do check-in.';
    for (const [key, minimum] of Object.entries(minima)) {
      if (!Number.isInteger(state[key]) || state[key] < minimum || state[key] > 99) return 'Revise a quantidade de hóspedes e animais e atualize a busca.';
    }
    return '';
  }
  function parse(query) {
    const params = new URLSearchParams(query);
    return Object.fromEntries(Object.entries(fields).map(([key, param]) => {
      const raw = params.get(param);
      if (key === 'checkin' || key === 'checkout') return [key, raw || ''];
      return [key, raw === null ? minima[key] : /^\d+$/.test(raw) && params.getAll(param).length === 1 ? Number(raw) : NaN];
    }));
  }
  function serialize(state) {
    return new URLSearchParams(Object.entries(fields).map(([key, param]) => [param, String(state[key])])).toString();
  }
  function reason(chalet, state) {
    const reasons = [];
    if (state.adults + state.children > chalet.capacity) reasons.push(`Este chalé acomoda até ${chalet.capacity} hóspedes, não incluindo bebês.`);
    if (state.pets > chalet.petCapacity) reasons.push(`Acima de ${chalet.petCapacity} animais de estimação, consulte o anfitrião antes de reservar.`);
    return reasons.join(' ');
  }
  function rank(state) {
    const ordered = ['terra', 'beija-flor', 'bromelia', 'lima', 'tangerina'].map(key => catalog.chaletData[key]).sort((a, b) => a.capacity - b.capacity);
    const compatible = [], incompatible = [];
    for (const chalet of ordered) {
      const conflict = reason(chalet, state);
      if (conflict) incompatible.push({ ...chalet, reason: conflict });
      else compatible.push(chalet);
    }
    return { compatible, incompatible };
  }
  const api = { isRealDate, validate, parse, serialize, reason, rank };
  global.BookingSearch = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
