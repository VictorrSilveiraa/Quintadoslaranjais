(function attachChaletArrival(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ChaletArrival = api;
})(typeof globalThis !== 'undefined' ? globalThis : window, function createChaletArrival() {
  const getCardViewportTop = (card) => card.getBoundingClientRect().top;

  const getArrivalAction = (top, viewportHeight) => {
    if (top <= viewportHeight * 0.72) return 'arrive';
    if (top > viewportHeight + 24) return 'reset';
    return 'keep';
  };

  return { getCardViewportTop, getArrivalAction };
});
