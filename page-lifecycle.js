(function attachPageLifecycle(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root?.document) root.PageLifecycle = api;
})(typeof window !== 'undefined' ? window : globalThis, (root) => {
  const navigationType = root?.performance?.getEntriesByType?.('navigation')?.[0]?.type || 'navigate';
  let restoredNavigation = navigationType === 'reload' || navigationType === 'back_forward';

  const isRestoredNavigation = () => restoredNavigation;
  const shouldRestoreScroll = (type) => type === 'reload' || type === 'back_forward';

  if (!root?.document) return { navigationType, isRestoredNavigation, shouldRestoreScroll };

  if ('scrollRestoration' in root.history) root.history.scrollRestoration = 'auto';
  if (restoredNavigation) {
    root.document.documentElement.classList.add('is-restoring-scroll', 'is-restored-navigation');
  }

  const reconcile = () => {
    root.requestAnimationFrame(() => root.requestAnimationFrame(() => {
      root.document.documentElement.classList.remove('is-restoring-scroll');
      root.document.dispatchEvent(new CustomEvent('site:scrollrestored', {
        detail: { navigationType, restored: restoredNavigation },
      }));
    }));
  };

  root.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      restoredNavigation = true;
      root.document.documentElement.classList.add('is-restoring-scroll', 'is-restored-navigation');
    }
    reconcile();
  });

  return { navigationType, isRestoredNavigation, shouldRestoreScroll };
});
