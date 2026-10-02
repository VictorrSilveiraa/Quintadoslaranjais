(() => {
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('.site-nav');
const siteHeader = document.querySelector('.site-header');
const curtainSection = document.body.classList.contains('home-page') ? document.querySelector('.highlights') : null;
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
updateHeaderOnScroll();
updateActiveNav();

const setMenuOpen = (open) => {
  siteNav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};

menuToggle.addEventListener('click', () => {
  setMenuOpen(!siteNav.classList.contains('is-open'));
});

siteNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    setMenuOpen(false);
  }
});

document.addEventListener('pointerdown', (event) => {
  if (siteNav.classList.contains('is-open') && !siteHeader.contains(event.target)) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900 && siteNav.classList.contains('is-open')) setMenuOpen(false);
}, { passive: true });

})();
