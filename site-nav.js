(() => {
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const siteHeader = document.querySelector('.site-header');
const brand = siteHeader.querySelector('.brand');
const curtainSection = document.body.classList.contains('home-page') ? document.querySelector('.highlights') : null;
const bookingDock = document.querySelector('[data-booking-dock]');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const calculateStableAnchorTop = window.AnchorNavigation?.calculateStableAnchorTop;
const getElementDocumentTop = window.AnchorNavigation?.getElementDocumentTop;
const navLinks = Array.from(siteNav.querySelectorAll('a.nav-link'));
const sectionNavLinks = navLinks.map((link) => ({
  link,
  section: document.getElementById(link.hash.slice(1))
})).filter(({ section }) => section);
let activeNavLink = null;

const updateHeaderOnScroll = () => {
  const heroIsCovered = curtainSection ? curtainSection.getBoundingClientRect().top <= siteHeader.offsetHeight : window.scrollY > 24;
  siteHeader.classList.toggle('is-scrolled', heroIsCovered);
};

const updateActiveNav = () => {
  if (document.body.classList.contains("search-page") || document.body.classList.contains('reveillon-page')) return;
  const threshold = siteHeader.offsetHeight + 36;
  const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = sectionNavLinks[0];
  if (atPageEnd) current = sectionNavLinks.at(-1);
  else for (const entry of sectionNavLinks) {
    if (entry.section.getBoundingClientRect().top > threshold) break;
    current = entry;
  }
  if (current?.link === activeNavLink) return;
  activeNavLink = current?.link;
  navLinks.forEach((link) => {
    const active = link === current?.link;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};

let navUpdateQueued = false;
const scheduleNavUpdate = () => {
  if (navUpdateQueued) return;
  navUpdateQueued = true;
  requestAnimationFrame(() => {
    navUpdateQueued = false;
    updateActiveNav();
    updateHeaderOnScroll();
  });
};

window.addEventListener('scroll', scheduleNavUpdate, { passive: true });
window.addEventListener('resize', scheduleNavUpdate, { passive: true });
document.addEventListener('site:scrollrestored', scheduleNavUpdate);
updateHeaderOnScroll();
updateActiveNav();

const menuExitDuration = prefersReducedMotion ? 0 : 320;
let menuCloseTimer = 0;

const finishMenuClose = () => {
  siteNav.classList.remove('is-closing');
  siteHeader.classList.remove('menu-is-open', 'menu-is-closing');
  document.body.classList.remove('menu-is-open');
};

const setMenuOpen = (open) => {
  window.clearTimeout(menuCloseTimer);
  if (open) {
    siteNav.classList.remove('is-closing');
    siteNav.classList.add('is-open');
    siteHeader.classList.remove('menu-is-closing');
    siteHeader.classList.add('menu-is-open');
    document.body.classList.add('menu-is-open');
  } else {
    siteNav.classList.remove('is-open');
    siteNav.classList.add('is-closing');
    siteHeader.classList.remove('menu-is-open');
    siteHeader.classList.add('menu-is-closing');
    menuCloseTimer = window.setTimeout(finishMenuClose, menuExitDuration);
  }
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};

const getMenuFocusable = () => [brand, ...siteNav.querySelectorAll('a[href]'), menuToggle];

menuToggle.addEventListener('click', () => {
  setMenuOpen(!siteNav.classList.contains('is-open'));
});

siteNav.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link) return;
  setMenuOpen(false);
});

brand.addEventListener('click', () => setMenuOpen(false));

document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || event.defaultPrevented) return;
  if (!calculateStableAnchorTop || !getElementDocumentTop) return;
  const destination = new URL(link.href, window.location.href);
  const isSameDocument = destination.origin === window.location.origin
    && destination.pathname === window.location.pathname
    && destination.search === window.location.search;
  if (!isSameDocument || !destination.hash) return;

  const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
  if (!target) return;

  event.preventDefault();
  scrollToStableAnchor(target, {
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    hash: destination.hash,
  });
});

function scrollToStableAnchor(target, { behavior = 'auto', hash = null } = {}) {
  if (!calculateStableAnchorTop || !getElementDocumentTop || !target) return;
  const targetDocumentTop = getElementDocumentTop(target);
  const scrollMarginTop = parseFloat(getComputedStyle(target).scrollMarginTop)
    || siteHeader.offsetHeight + 24;
  const dockRect = bookingDock?.getBoundingClientRect();
  const dockDocumentBottom = dockRect ? dockRect.bottom + window.scrollY : 0;
  const collapsingHeight = dockRect
    && dockRect.height > 0
    && targetDocumentTop >= dockDocumentBottom
      ? dockRect.height
      : 0;
  const top = calculateStableAnchorTop({ targetDocumentTop, scrollMarginTop, collapsingHeight });

  if (hash && window.location.hash !== hash) history.pushState(null, '', hash);
  window.scrollTo({ top, behavior });
}

window.addEventListener('load', () => {
  if (window.PageLifecycle?.isRestoredNavigation()) return;
  if (!window.location.hash) return;
  const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if (!target) return;
  requestAnimationFrame(() => scrollToStableAnchor(target));
}, { once: true });

document.addEventListener('pointerdown', (event) => {
  if (siteNav.classList.contains('is-open') && !siteHeader.contains(event.target)) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' && siteNav.classList.contains('is-open')) {
    const focusable = getMenuFocusable();
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900 && siteNav.classList.contains('is-open')) setMenuOpen(false);
}, { passive: true });

})();
