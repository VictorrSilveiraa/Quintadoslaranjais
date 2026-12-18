const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isRestoredNavigation = window.PageLifecycle?.isRestoredNavigation() ?? false;

// Cabeçalho e menu: site-nav.js (18/12/2026).
const revealItems = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window && !prefersReducedMotion && !isRestoredNavigation) {
  document.body.classList.add('motion-ready');
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const repeatReveal = entry.target.hasAttribute('data-reveal-repeat');
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        if (!repeatReveal) revealObserver.unobserve(entry.target);
      } else if (repeatReveal) {
        entry.target.classList.remove('is-visible');
      }
    }
  }, { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });

  revealItems.forEach((item) => revealObserver.observe(item));
}
