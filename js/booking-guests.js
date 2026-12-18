/* Resumo e limites dos contadores de hóspedes, compartilhados com os testes. */
(function attachBookingGuests(global) {
  const maximum = 99;
  const limits = { adults: 1, children: 0, babies: 0, pets: 0 };
  const countLabel = (count, singular, plural) => `${count} ${count === 1 ? singular : plural}`;

  function changeCount(counts, type, step) {
    if (!(type in limits) || ![-1, 1].includes(step)) return counts;
    return { ...counts, [type]: Math.max(limits[type], Math.min(maximum, counts[type] + step)) };
  }

  function summarize(counts) {
    const guestTotal = counts.adults + counts.children;
    const parts = [countLabel(guestTotal, 'hóspede', 'hóspedes')];
    if (counts.babies) parts.push(countLabel(counts.babies, 'bebê', 'bebês'));
    if (counts.pets) parts.push(countLabel(counts.pets, 'animal de estimação', 'animais de estimação'));
    return { text: parts.join(', '), guestTotal, hasDetails: counts.babies > 0 || counts.pets > 0 };
  }

  const api = { changeCount, summarize, limits, maximum };
  global.BookingGuests = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
