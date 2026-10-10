(function attachBookingMobile(root, factory) {
  const api = factory();
  if (root) root.BookingMobile = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
}(typeof window !== 'undefined' ? window : globalThis, () => {
  const initialMonths = 4;
  const monthBatch = 3;
  const maximumMonths = 15;

  const nextMonthCount = (current) => Math.min(
    maximumMonths,
    Math.max(initialMonths, current) + monthBatch,
  );

  const monthsNeeded = (start, target) => {
    const difference = ((target.getFullYear() - start.getFullYear()) * 12)
      + target.getMonth() - start.getMonth();
    return Math.min(maximumMonths, Math.max(1, difference + 1));
  };

  const shouldDismissDrag = ({ distance, velocity, height }) => {
    if (distance <= 0) return false;
    const distanceThreshold = Math.min(140, Math.max(96, height * 0.2));
    return distance >= distanceThreshold || (distance >= 40 && velocity >= 0.65);
  };

  return {
    initialMonths,
    monthBatch,
    maximumMonths,
    nextMonthCount,
    monthsNeeded,
    shouldDismissDrag,
  };
}));
