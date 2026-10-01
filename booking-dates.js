/* Funções de data sem dependências, compartilhadas pela interface e pelos testes. */
(function attachBookingDates(global) {
  const shortMonths = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const pad = (number) => String(number).padStart(2, '0');

  const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const fromISO = (iso) => {
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(year, month - 1, day);
  };
  const addDays = (iso, amount) => {
    const date = fromISO(iso);
    date.setDate(date.getDate() + amount);
    return toISO(date);
  };
  const monthGrid = (year, monthIndex) => {
    const firstWeekday = new Date(year, monthIndex, 1).getDay();
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(year, monthIndex, 1 - firstWeekday + index);
      return { iso: toISO(date), day: date.getDate(), inMonth: date.getMonth() === monthIndex };
    });
  };
  const isCheckoutValid = (checkin, checkout) => Boolean(checkin && checkout && checkout > checkin);
  const shortDate = (iso) => {
    const date = fromISO(iso);
    return `${pad(date.getDate())} ${shortMonths[date.getMonth()]} ${date.getFullYear()}`;
  };

  const api = { toISO, fromISO, addDays, monthGrid, isCheckoutValid, shortDate };
  global.BookingDates = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
