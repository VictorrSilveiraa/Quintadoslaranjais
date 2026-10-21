(() => {
  const campaign = window.ReveillonCampaign;
  if (!campaign?.isActive() || document.body.classList.contains('reveillon-page')) return;
  let seen = false;
  try { seen = sessionStorage.getItem(campaign.sessionKey) === '1'; } catch { /* file:// and private storage can fail */ }
  if (seen) return;

  const overlay = document.createElement('div');
  overlay.className = 'reveillon-promo';
  overlay.innerHTML = `
    <div class="reveillon-promo-backdrop" data-reveillon-close></div>
    <section class="reveillon-promo-dialog" role="dialog" aria-modal="true" aria-label="Convite para conhecer o Réveillon 2027" tabindex="-1">
      <a class="reveillon-promo-image" href="reveillon.html" aria-label="Conhecer a programação do Réveillon 2027">
        <img src="assets/reveillon/cartaz-banda-640.webp" srcset="assets/reveillon/cartaz-banda-640.webp 640w, assets/reveillon/cartaz-banda-1080.webp 1080w" sizes="(max-width: 700px) calc(100vw - 28px), 46vh" width="1080" height="1350" alt="Cartaz do Réveillon com Dyego Moraes e Gandhi Lobão, 31 de dezembro às 22h" decoding="async" />
      </a>
      <button class="reveillon-promo-close" type="button" data-reveillon-close aria-label="Fechar convite do Réveillon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      <a class="reveillon-promo-action" href="reveillon.html">Conhecer o Réveillon</a>
    </section>`;

  let previousFocus;
  let previousOverflow;
  let inertStates = [];
  const dialog = overlay.querySelector('[role="dialog"]');
  const closeButton = overlay.querySelector('.reveillon-promo-close');

  function close() {
    overlay.remove();
    document.removeEventListener('keydown', onKeydown, true);
    document.body.style.overflow = previousOverflow;
    inertStates.forEach(([element, wasInert]) => { element.inert = wasInert; });
    previousFocus?.focus?.({ preventScroll: true });
  }

  function onKeydown(event) {
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const focusables = [...dialog.querySelectorAll('a[href], button:not([disabled])')];
    if (!focusables.length) { event.preventDefault(); dialog.focus(); return; }
    const first = focusables[0];
    const last = focusables.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function open() {
    if (document.body.classList.contains('menu-is-open') || [...document.querySelectorAll('[aria-modal="true"]')].some((element) => element.getClientRects().length > 0)) return;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    document.body.append(overlay);
    inertStates = [...document.body.children].filter((element) => element !== overlay && element.tagName !== 'SCRIPT').map((element) => [element, element.inert]);
    inertStates.forEach(([element]) => { element.inert = true; });
    document.body.style.overflow = 'hidden';
    overlay.querySelectorAll('[data-reveillon-close]').forEach((element) => element.addEventListener('click', close));
    document.addEventListener('keydown', onKeydown, true);
    closeButton.focus({ preventScroll: true });
    try { sessionStorage.setItem(campaign.sessionKey, '1'); } catch { /* show normally even without storage */ }
  }

  window.setTimeout(open, 750);
})();
