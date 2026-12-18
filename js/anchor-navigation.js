(function exposeAnchorNavigation(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AnchorNavigation = api;
}(typeof window !== 'undefined' ? window : globalThis, () => {
  const getElementDocumentTop = (element) => {
    if (element?.id === 'inicio' || element?.closest?.('#inicio')) return 0;
    let top = 0;
    let current = element;
    while (current) {
      top += Number(current.offsetTop) || 0;
      current = current.offsetParent;
    }
    return top;
  };

  const calculateStableAnchorTop = ({
    targetDocumentTop,
    scrollMarginTop = 0,
    collapsingHeight = 0,
  }) => Math.max(0, targetDocumentTop - scrollMarginTop - collapsingHeight);

  return { calculateStableAnchorTop, getElementDocumentTop };
}));
