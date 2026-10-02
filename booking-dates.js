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
  const rangeState = (iso, checkin, checkout = '', previewCheckout = '', monthIso = '') => {
    const previewIsValid = !checkout && checkin && previewCheckout > checkin;
    const end = checkout || (previewIsValid ? previewCheckout : '');
    const hasInterval = Boolean(checkin && end && end > checkin);
    const inBand = Boolean(hasInterval && iso >= checkin && iso <= end);
    const preview = Boolean(previewIsValid && iso > checkin && iso <= end);
    const rangeStart = Boolean(checkin && iso === checkin);
    const rangeEnd = Boolean(end && iso === end);
    const weekday = fromISO(iso).getDay();
    let bridgeBefore = 0;
    let bridgeAfter = 0;

    if (monthIso && inBand) {
      const month = fromISO(monthIso);
      const monthStart = toISO(new Date(month.getFullYear(), month.getMonth(), 1));
      const monthEnd = toISO(new Date(month.getFullYear(), month.getMonth() + 1, 0));
      if (iso === monthStart && checkin < monthStart && weekday > 0) bridgeBefore = weekday;
      if (iso === monthEnd && end > monthEnd && weekday < 6) bridgeAfter = 6 - weekday;
    }

    const segmentStart = Boolean(inBand && !bridgeBefore && (rangeStart || weekday === 0));
    const segmentEnd = Boolean(inBand && !bridgeAfter && (rangeEnd || weekday === 6));
    const classes = [
      rangeStart && 'range-start',
      rangeEnd && 'range-end',
      segmentStart && 'segment-start',
      segmentEnd && 'segment-end',
      bridgeBefore && 'bridge-before',
      bridgeAfter && 'bridge-after',
      previewIsValid && inBand && 'preview'
    ].filter(Boolean).join(' ');

    return {
      selected: rangeStart || rangeEnd,
      rangeStart,
      rangeEnd,
      inRange: Boolean(checkin && end && iso > checkin && iso < end),
      hasRange: Boolean(end && (rangeStart || rangeEnd)),
      preview,
      inBand,
      segmentStart,
      segmentEnd,
      bridgeBefore,
      bridgeAfter,
      classes
    };
  };
  const previewEnd = (activeField, checkout, hovered, focused, inputMethod = 'pointer') => {
    if (activeField !== 'checkout' || checkout) return '';
    return inputMethod === 'keyboard' ? focused : hovered;
  };
  const shiftMonth = (date, direction) => new Date(date.getFullYear(), date.getMonth() + (direction < 0 ? -1 : 1), 1);

  const api = { toISO, fromISO, addDays, monthGrid, isCheckoutValid, shortDate, rangeState, previewEnd, shiftMonth };
  global.BookingDates = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
