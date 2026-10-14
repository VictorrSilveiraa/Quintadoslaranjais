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
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    const revealItems = [...document.querySelectorAll('[data-reveal]')];
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    } else {
      body.classList.add('gastronomy-motion');
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealItems.forEach((item) => revealObserver.observe(item));
    }
    renderFloatingCta();
  }

  return Object.freeze({ shouldShowFloatingCta, init });
});
