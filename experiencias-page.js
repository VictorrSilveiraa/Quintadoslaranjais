const siteHeader = document.querySelector('.site-header');
const siteNav = document.querySelector('.site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const updateHeader = () => {
  siteHeader?.classList.toggle('is-scrolled', window.scrollY > 8 || document.body.classList.contains('experiences-page'));
};

const setMenuOpen = (open) => {
  if (!siteNav || !menuToggle) return;
  siteNav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};

menuToggle?.addEventListener('click', () => setMenuOpen(!siteNav.classList.contains('is-open')));
siteNav?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});

document.addEventListener('pointerdown', (event) => {
  if (siteNav?.classList.contains('is-open') && !siteHeader?.contains(event.target)) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteNav?.classList.contains('is-open')) {
    setMenuOpen(false);
    menuToggle?.focus();
  }
});

window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', () => {
  updateHeader();
  if (window.innerWidth > 900) setMenuOpen(false);
}, { passive: true });
updateHeader();

const revealItems = document.querySelectorAll('[data-reveal]');

if ('IntersectionObserver' in window && !prefersReducedMotion) {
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
