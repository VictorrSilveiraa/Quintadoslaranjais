(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.QuintaFAQModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function nextSlideIndex(currentIndex, length) {
    if (!Number.isInteger(length) || length <= 0) return 0;
    const normalized = Number.isInteger(currentIndex) ? currentIndex : 0;
    return (normalized + 1) % length;
  }

  function accordionState(length, openIndex) {
    const itemCount = Number.isInteger(length) && length > 0 ? length : 0;
    return Array.from({ length: itemCount }, (_, index) => index === openIndex);
  }

  return { nextSlideIndex, accordionState };
});
