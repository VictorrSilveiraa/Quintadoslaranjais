(function gastronomyPageFactory(globalScope, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (globalScope) globalScope.GastronomyPage = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', api.init, { once: true });
    else api.init();
  }
})(typeof window !== 'undefined' ? window : globalThis, function createGastronomyPage() {
  function shouldShowFloatingCta({ heroVisible, finalVisible, menuOpen }) {
    return !heroVisible && !finalVisible && !menuOpen;
  }

  function init() {
    const body = document.body;
    const header = document.querySelector('[data-gastronomy-header]');
    const hero = document.querySelector('[data-restaurant-hero]');
    const heroCta = hero?.querySelector('[data-restaurant-reservation]');
    const finalSection = document.querySelector('.restaurant-closing');
    const floatingCta = document.querySelector('[data-restaurant-floating]');
    const state = { heroVisible: true, finalVisible: false, menuOpen: body.classList.contains('menu-is-open') };

    const renderFloatingCta = () => {
      if (!floatingCta) return;
      floatingCta.classList.toggle('is-visible', shouldShowFloatingCta(state));
    };

    const updateHeader = () => {
      if (!header || !hero) return;
      header.classList.toggle('is-scrolled', hero.getBoundingClientRect().bottom <= header.offsetHeight + 12);
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    const menuObserver = new MutationObserver(() => {
      state.menuOpen = body.classList.contains('menu-is-open');
      renderFloatingCta();
    });
    menuObserver.observe(body, { attributes: true, attributeFilter: ['class'] });

    if ('IntersectionObserver' in window) {
      if (heroCta) new IntersectionObserver(([entry]) => { state.heroVisible = entry.isIntersecting; renderFloatingCta(); }, { threshold: 0.1 }).observe(heroCta);
      if (finalSection) new IntersectionObserver(([entry]) => { state.finalVisible = entry.isIntersecting; renderFloatingCta(); }, { threshold: 0.08 }).observe(finalSection);
    }

    // Entradas das seções: home-motion.js (data-motion), o mesmo sistema da home.
    renderFloatingCta();
  }

  return Object.freeze({ shouldShowFloatingCta, init });
});
