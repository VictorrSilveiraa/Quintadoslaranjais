(() => {
/*
 * Cabeçalho e menu do site (18/12/2026) — portado da Casa PraiaMar; estilos em site-menu.css.
 * Barra transparente sobre a hero e papel depois dela; ao descer além da hero ela sai pelo topo e volta
 * com qualquer rolagem para cima, com foco dentro dela ou ao retornar à hero.
 * Estados do menu (data-state em .site-menu):
 *   closed   → fora da tela (display: none); as fotos só carregam na primeira abertura.
 *   entering → painel dobrado no canto superior esquerdo por um quadro.
 *   open     → o painel desdobra, as fotos entram em foco, os links sobem um a um.
 *   leaving  → links saem de baixo para cima, fotos desfocam, o painel dobra de volta para o canto.
 */
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const siteHeader = document.querySelector('.site-header');
const siteMenu = siteHeader.querySelector('.site-menu');
const menuPanel = siteMenu?.querySelector('.site-menu-panel');
const brand = siteHeader.querySelector('.brand');
const siteHero = document.querySelector('[data-site-hero]');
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
  if (document.body.classList.contains("search-page")) return;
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

/* Menu: fechamento acompanha a coreografia de site-menu.css (links, fotos e a dobra do painel). */
const menuCloseDuration = prefersReducedMotion ? 160 : 1080;
let menuState = 'closed';
let menuCloseTimer = 0;
let menuEnterFrame = 0;
let inertSurfaces = [];

const isMenuOpen = () => menuState === 'entering' || menuState === 'open';

const setMenuState = (state) => {
  menuState = state;
  if (siteMenu) siteMenu.dataset.state = state;
  const open = isMenuOpen();
  siteHeader.classList.toggle('menu-is-open', open);
  siteHeader.classList.toggle('menu-is-closing', state === 'leaving');
  // A rolagem volta já no fechamento: um link de âncora do menu rola a página enquanto o painel dobra.
  document.body.classList.toggle('menu-is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  if (open) showHeader();
};

/* Enquanto o menu está aberto, a página atrás fica inerte (leitores de tela e Tab não a alcançam). */
const setBackgroundInert = (inert) => {
  if (inert) {
    inertSurfaces = Array.from(document.body.children)
      .filter((element) => element !== siteHeader && !['SCRIPT', 'TEMPLATE', 'NOSCRIPT'].includes(element.tagName) && !element.inert);
    inertSurfaces.forEach((element) => { element.inert = true; });
  } else {
    inertSurfaces.forEach((element) => { element.inert = false; });
    inertSurfaces = [];
  }
};

const openMenu = () => {
  if (!siteMenu) return;
  window.clearTimeout(menuCloseTimer);
  cancelAnimationFrame(menuEnterFrame);
  setMenuState('entering');
  setBackgroundInert(true);
  // "entering" pinta o painel dobrado por um quadro, para que o desdobrar seja uma transição de verdade.
  menuEnterFrame = requestAnimationFrame(() => {
    menuEnterFrame = requestAnimationFrame(() => { if (menuState === 'entering') setMenuState('open'); });
  });
  requestAnimationFrame(() => menuPanel?.querySelector('a[href]')?.focus({ preventScroll: true }));
};

function closeMenu(returnFocus = false) {
  if (menuState === 'closed') return;
  window.clearTimeout(menuCloseTimer);
  cancelAnimationFrame(menuEnterFrame);
  setMenuState('leaving');
  setBackgroundInert(false);
  menuCloseTimer = window.setTimeout(() => setMenuState('closed'), menuCloseDuration);
  if (returnFocus) menuToggle.focus({ preventScroll: true });
}

const getMenuFocusable = () => [menuToggle, ...(menuPanel?.querySelectorAll('a[href], button') ?? [])]
  .filter((element) => element && element.getClientRects().length);

menuToggle.addEventListener('click', () => {
  if (isMenuOpen()) closeMenu();
  else openMenu();
});

siteMenu?.querySelector('[data-menu-backdrop]')?.addEventListener('click', () => closeMenu(true));

menuPanel?.addEventListener('click', (event) => {
  if (event.target.closest('a[href]')) closeMenu(false);
});

brand.addEventListener('click', () => closeMenu(false));
siteHeader.querySelector('.button-header')?.addEventListener('click', () => closeMenu(false));

/* Some ao descer depois da hero; volta com qualquer rolagem para cima, com foco dentro dela ou na hero. */
let lastScrollY = window.scrollY;
let headerHidden = false;

const isPastHero = () => {
  if (curtainSection) return curtainSection.getBoundingClientRect().top <= 0;
  if (siteHero) return siteHero.getBoundingClientRect().bottom <= 0;
  return window.scrollY > window.innerHeight;
};

function setHeaderHidden(hidden) {
  if (hidden === headerHidden) return;
  headerHidden = hidden;
  siteHeader.classList.toggle('is-hidden', hidden);
}

function showHeader() { setHeaderHidden(false); }

let lastPageHeight = document.documentElement.scrollHeight;

const updateHeaderVisibility = () => {
  const y = window.scrollY;
  const delta = y - lastScrollY;
  const pageHeight = document.documentElement.scrollHeight;
  const layoutShifted = pageHeight !== lastPageHeight;
  lastScrollY = y;
  lastPageHeight = pageHeight;
  if (menuState !== 'closed' || !isPastHero()) return showHeader();
  // A barra de reserva que recolhe muda a altura da página e o navegador corrige a rolagem: não é o visitante subindo.
  if (layoutShifted) return;
  if (delta < -8) showHeader();
  // Só o foco de teclado segura a barra; um clique deixa o foco no botão sem impedir que ela saia.
  else if (delta > 4 && !siteHeader.querySelector(':focus-visible')) setHeaderHidden(true);
};

siteHeader.addEventListener('focusin', showHeader);

let navUpdateQueued = false;
const scheduleNavUpdate = () => {
  if (navUpdateQueued) return;
  navUpdateQueued = true;
  requestAnimationFrame(() => {
    navUpdateQueued = false;
    updateActiveNav();
    updateHeaderOnScroll();
    updateHeaderVisibility();
  });
};

window.addEventListener('scroll', scheduleNavUpdate, { passive: true });
window.addEventListener('resize', scheduleNavUpdate, { passive: true });
document.addEventListener('site:scrollrestored', () => {
  lastScrollY = window.scrollY;
  showHeader();
});
document.addEventListener('site:scrollrestored', scheduleNavUpdate);
updateHeaderOnScroll();
updateActiveNav();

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

  // #inicio é o topo da página: o endereço fica limpo (só o domínio), sem âncora.
  const address = hash === '#inicio' ? `${window.location.pathname}${window.location.search}` : hash;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (hash && current !== (hash === '#inicio' ? address : `${window.location.pathname}${window.location.search}${hash}`)) {
    history.pushState(null, '', address);
  }
  window.scrollTo({ top, behavior });
}

window.addEventListener('load', () => {
  if (window.PageLifecycle?.isRestoredNavigation()) return;
  if (!window.location.hash) return;
  const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if (!target) return;
  requestAnimationFrame(() => scrollToStableAnchor(target));
}, { once: true });

/* Aberto: Escape fecha e devolve o foco ao botão; Tab circula entre MENU/FECHAR e os links do painel. */
document.addEventListener('keydown', (event) => {
  if (!isMenuOpen()) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu(true);
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = getMenuFocusable();
  const current = focusable.indexOf(document.activeElement);
  if (event.shiftKey && current <= 0) {
    event.preventDefault();
    focusable.at(-1)?.focus();
  } else if (!event.shiftKey && current === focusable.length - 1) {
    event.preventDefault();
    focusable[0]?.focus();
  }
});

})();
