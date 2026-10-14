(function () {
  function initChaletRail() {
    const rail = document.querySelector('[data-chalet-rail]');
    const previous = document.querySelector('[data-chalet-rail-prev]');
    const next = document.querySelector('[data-chalet-rail-next]');
    if (!rail || !previous || !next) return;

    const desktop = window.matchMedia('(min-width: 1051px)');
    const updateControls = () => {
      const isDesktop = desktop.matches;
      const maximum = Math.max(0, rail.scrollWidth - rail.clientWidth);
      previous.disabled = !isDesktop || rail.scrollLeft <= 1;
      next.disabled = !isDesktop || rail.scrollLeft >= maximum - 1;
    };
    const move = (direction) => {
      if (!desktop.matches) return;
      const card = rail.querySelector('.chalet-card');
      const gap = Number.parseFloat(getComputedStyle(rail).gap) || 0;
      const step = (card?.getBoundingClientRect().width || rail.clientWidth) + gap;
      rail.scrollBy({ left: direction * step, behavior: 'smooth' });
    };

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    rail.addEventListener('scroll', updateControls, { passive: true });
    desktop.addEventListener('change', updateControls);
    window.addEventListener('resize', updateControls, { passive: true });
    updateControls();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initChaletRail, { once: true });
  else initChaletRail();
})();
