(function exposeBookingMorph(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.BookingMorph = api;
}(typeof window !== 'undefined' ? window : globalThis, () => {
  const clamp01 = (value) => Math.min(1, Math.max(0, value));
  const lerp = (start, end, progress) => start + ((end - start) * clamp01(progress));

  const getMorphProgress = (scrollY, handoffScroll) => {
    if (handoffScroll <= 0) return scrollY > 0 ? 1 : 0;
    return clamp01(scrollY / handoffScroll);
  };

  const getSummaryProgress = (morphProgress) => clamp01((morphProgress - 0.7) / 0.3);
  const getSummaryCoverProgress = (summaryProgress) => clamp01(summaryProgress * 2);

  const getHandoffScroll = ({ dockDocumentTop, dockTopSpace, heroBarBottom, targetHeight }) => Math.max(
    1,
    dockDocumentTop + dockTopSpace - (heroBarBottom - targetHeight),
  );

  const getCenteredOffset = (containerWidth, elementWidth) => (containerWidth - elementWidth) / 2;

  const shouldSuspendStickyHero = ({ scrollY, coverStart, isMobile }) => (
    Boolean(isMobile) && scrollY >= Math.max(0, coverStart)
  );

  const interpolateBookingMetrics = (start, end, progress) => Object.fromEntries(
    Object.keys(start).map((key) => [key, lerp(start[key], end[key], progress)]),
  );

  return {
    clamp01,
    lerp,
    getMorphProgress,
    getSummaryProgress,
    getSummaryCoverProgress,
    getHandoffScroll,
    getCenteredOffset,
    shouldSuspendStickyHero,
    interpolateBookingMetrics,
  };
}));
