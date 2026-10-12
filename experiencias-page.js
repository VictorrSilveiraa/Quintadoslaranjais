const siteHeader = document.querySelector('.site-header');
const siteNav = document.querySelector('.site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const brand = siteHeader?.querySelector('.brand');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isRestoredNavigation = window.PageLifecycle?.isRestoredNavigation() ?? false;
const experiencesNavLink = siteNav?.querySelector('a[href="experiencias.html"]');
const gastronomyNavLink = siteNav?.querySelector('a[href="#gastronomia"]');
const experiencesHero = document.querySelector('.experience-page-hero');
const gastronomySection = document.getElementById('gastronomia');
const getActiveSectionKey = window.SectionNavigation?.getActiveSectionKey;
const menuExitDuration = prefersReducedMotion ? 0 : 460;
let menuCloseTimer = 0;

const updateHeader = () => {
  siteHeader?.classList.toggle('is-scrolled', window.scrollY > 8 || document.body.classList.contains('experiences-page'));
};

const updateActiveNav = () => {
  if (!getActiveSectionKey || !experiencesHero || !gastronomySection) return;
  const threshold = (siteHeader?.offsetHeight || 0) + 24;
  const activeKey = getActiveSectionKey([
    { key: 'experiencias', top: experiencesHero.getBoundingClientRect().top },
    { key: 'gastronomia', top: gastronomySection.getBoundingClientRect().top },
  ], threshold);

  const gastronomyIsActive = activeKey === 'gastronomia';
  experiencesNavLink?.classList.toggle('is-active', !gastronomyIsActive);
  gastronomyNavLink?.classList.toggle('is-active', gastronomyIsActive);
  if (gastronomyIsActive) {
    experiencesNavLink?.removeAttribute('aria-current');
    gastronomyNavLink?.setAttribute('aria-current', 'location');
  } else {
    gastronomyNavLink?.removeAttribute('aria-current');
    experiencesNavLink?.setAttribute('aria-current', 'page');
  }
};

const setMenuOpen = (open) => {
  if (!siteNav || !menuToggle) return;
  window.clearTimeout(menuCloseTimer);
  if (open) {
    siteNav.classList.remove('is-closing');
    siteNav.classList.add('is-open');
    siteHeader?.classList.remove('menu-is-closing');
    siteHeader?.classList.add('menu-is-open');
    document.body.classList.add('menu-is-open');
  } else {
    siteNav.classList.remove('is-open');
    siteNav.classList.add('is-closing');
    siteHeader?.classList.remove('menu-is-open');
    siteHeader?.classList.add('menu-is-closing');
    menuCloseTimer = window.setTimeout(() => {
      siteNav.classList.remove('is-closing');
      siteHeader?.classList.remove('menu-is-closing');
      document.body.classList.remove('menu-is-open');
    }, menuExitDuration);
  }
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};

const getMenuFocusable = () => menuToggle && siteNav && brand
  ? [brand, ...siteNav.querySelectorAll('a[href]'), menuToggle]
  : [];

menuToggle?.addEventListener('click', () => setMenuOpen(!siteNav.classList.contains('is-open')));
siteNav?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});
brand?.addEventListener('click', () => setMenuOpen(false));

document.addEventListener('pointerdown', (event) => {
  if (siteNav?.classList.contains('is-open') && !siteHeader?.contains(event.target)) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' && siteNav?.classList.contains('is-open')) {
    const focusable = getMenuFocusable();
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  if (event.key === 'Escape' && siteNav?.classList.contains('is-open')) {
    setMenuOpen(false);
    menuToggle?.focus();
  }
});

let pageUpdateFrame = 0;
const schedulePageUpdate = () => {
  if (pageUpdateFrame) return;
  pageUpdateFrame = requestAnimationFrame(() => {
    pageUpdateFrame = 0;
    updateHeader();
    updateActiveNav();
  });
};

window.addEventListener('scroll', schedulePageUpdate, { passive: true });
document.addEventListener('site:scrollrestored', schedulePageUpdate);
window.addEventListener('resize', () => {
  schedulePageUpdate();
  if (window.innerWidth > 900) setMenuOpen(false);
}, { passive: true });
updateHeader();
updateActiveNav();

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
