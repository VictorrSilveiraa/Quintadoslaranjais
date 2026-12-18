(() => {
  const mobileQuery = window.matchMedia('(max-width: 600px)');
  const bookingHome = document.querySelector('[data-booking-form]');
  const bookingForm = bookingHome?.querySelector('.booking-bar');
  const bookingSentinel = document.querySelector('.booking-dock-sentinel');
  const highlights = document.querySelector('.highlights');
  const floatingButton = document.querySelector('.booking-mobile-fab');
  const backdrop = document.querySelector('.booking-mobile-backdrop');
  const panel = document.querySelector('#booking-mobile-panel');
  const panelSlot = document.querySelector('[data-booking-mobile-panel-slot]');
  const closeButton = panel?.querySelector('.booking-mobile-panel-close');
  const submitButton = bookingForm?.querySelector('.button-search');
  const calendar = document.querySelector('#booking-calendar');
  const guestMenu = document.querySelector('#booking-guests-menu');
  const serviceBackdrop = document.querySelector('.service-modal-backdrop');
  if (!bookingHome || !bookingForm || !bookingSentinel || !highlights || !floatingButton || !backdrop || !panel || !panelSlot || !closeButton || !submitButton) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const excludedFromInert = new Set([backdrop, calendar, guestMenu, serviceBackdrop].filter(Boolean));
  let isOpen = false;
  let lockedScrollY = 0;
  let frame = 0;
  let closeTimer = 0;
  let inertState = [];
  let chaletContext = null;
  let returnFocusTarget = null;
  const defaultSubmitLabel = submitButton.textContent;

  const floatingThreshold = () => Math.max(1, highlights.offsetTop - bookingSentinel.offsetTop);

  function setFloatingVisible(visible) {
    floatingButton.classList.toggle('is-visible', visible);
    floatingButton.setAttribute('aria-hidden', String(!visible));
    floatingButton.tabIndex = visible ? 0 : -1;
  }

  // Some quando o rodapé (check-in/redes sociais) entra na tela, para não cobrir os botões finais.
  const footerMeta = document.querySelector('.site-footer-meta');
  const reachedFooter = () => Boolean(footerMeta) && footerMeta.getBoundingClientRect().top < window.innerHeight;

  function updateFloatingButton() {
    frame = 0;
    const visible = mobileQuery.matches && !isOpen && window.scrollY >= floatingThreshold() && !reachedFooter();
    setFloatingVisible(visible);
  }

  function scheduleFloatingButton() {
    if (!frame) frame = requestAnimationFrame(updateFloatingButton);
  }

  function isolatePanel() {
    inertState = [];
    [...document.body.children].forEach((element) => {
      if (excludedFromInert.has(element)) return;
      inertState.push({ element, inert: element.inert });
      element.inert = true;
    });
  }

  function restorePage() {
    inertState.forEach(({ element, inert }) => { element.inert = inert; });
    inertState = [];
  }

  function lockPageScroll() {
    lockedScrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.right = '0';
    document.body.style.left = '0';
    document.body.style.width = '100%';
  }

  function unlockPageScroll() {
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    document.body.style.removeProperty('position');
    document.body.style.removeProperty('top');
    document.body.style.removeProperty('right');
    document.body.style.removeProperty('left');
    document.body.style.removeProperty('width');
    window.scrollTo(0, lockedScrollY);
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
  }

  function finishClosing(returnFocus, afterClose) {
    clearTimeout(closeTimer);
    const closingContext = chaletContext;
    if (closingContext) window.ChaletDetails?.syncMobileBooking?.(closingContext.key, window.BookingBar.getState());
    window.BookingBar.clearSubmitOverride();
    window.BookingBar.setAvailabilityChalet('');
    chaletContext = null;
    submitButton.textContent = defaultSubmitLabel;
    bookingHome.append(bookingForm);
    backdrop.hidden = true;
    document.body.classList.remove('has-booking-mobile-panel');
    restorePage();
    unlockPageScroll();
    updateFloatingButton();
    if (returnFocus && returnFocusTarget?.isConnected) returnFocusTarget.focus({ preventScroll: true });
    else if (returnFocus && floatingButton.classList.contains('is-visible')) floatingButton.focus({ preventScroll: true });
    returnFocusTarget = null;
    afterClose?.();
  }

  function closePanel(returnFocus = true, immediate = false, afterClose = null) {
    if (!isOpen) return;
    isOpen = false;
    floatingButton.setAttribute('aria-expanded', 'false');
    backdrop.classList.remove('is-open');
    document.dispatchEvent(new CustomEvent('booking:mobilepanelchange', { detail: { open: false } }));
    if (immediate || prefersReducedMotion.matches) return finishClosing(returnFocus, afterClose);
    const finish = (event) => {
      if (event && (event.target !== panel || event.propertyName !== 'transform')) return;
      panel.removeEventListener('transitionend', finish);
      finishClosing(returnFocus, afterClose);
    };
    panel.addEventListener('transitionend', finish);
    closeTimer = window.setTimeout(() => finish(), 340);
  }

  function updateSubmitLabel() {
    submitButton.textContent = 'BUSCAR DISPONIBILIDADE';
    if (chaletContext) submitButton.textContent = 'RESERVAR';
  }
  function openPanel() {
    const options = arguments[0] || {};
    if (!mobileQuery.matches || isOpen) return false;
    chaletContext = options.chalet || null;
    window.BookingBar.setAvailabilityChalet(chaletContext?.key || '');
    returnFocusTarget = options.returnFocus || null;
    if (options.state) window.BookingBar.setState(options.state);
    if (chaletContext) {
      window.BookingBar.setSubmitOverride((state) => {
        const result = window.ChaletDetails?.reserveFromMobileBooking?.(chaletContext.key, state);
        if (result?.error) return result;
        const focusTarget = returnFocusTarget;
        closePanel(false, true, () => window.ReservationChoice.open({
          ...result.reservation,
          returnFocus: focusTarget
        }));
        return result;
      });
    } else window.BookingBar.clearSubmitOverride();
    isOpen = true;
    clearTimeout(closeTimer);
    lockPageScroll();
    panelSlot.append(bookingForm);
    updateSubmitLabel();
    backdrop.hidden = false;
    document.body.classList.add('has-booking-mobile-panel');
    isolatePanel();
    floatingButton.setAttribute('aria-expanded', 'true');
    setFloatingVisible(false);
    document.dispatchEvent(new CustomEvent('booking:mobilepanelchange', { detail: { open: true } }));
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      closeButton.focus({ preventScroll: true });
    });
    return true;
  }

  function internalDialogIsClosed() {
    return calendar.hidden && guestMenu.hidden && serviceBackdrop.hidden;
  }

  function openForChalet(options) { return openPanel(options); }
  window.BookingMobileExperience = { openForChalet, close: closePanel };

  floatingButton.addEventListener('click', () => openPanel());
  closeButton.addEventListener('click', () => closePanel());
  backdrop.addEventListener('pointerdown', (event) => {
    if (event.target === backdrop && internalDialogIsClosed()) closePanel();
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen || !internalDialogIsClosed()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closePanel();
      return;
    }
    if (event.key === 'Tab') {
      const focusables = [...panel.querySelectorAll('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])')]
        .filter((element) => !element.hidden && element.getClientRects().length);
      if (!focusables.length) return event.preventDefault();
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('scroll', scheduleFloatingButton, { passive: true });
  document.addEventListener('site:scrollrestored', scheduleFloatingButton);
  window.addEventListener('resize', () => {
    if (!mobileQuery.matches && isOpen) closePanel(false, true);
    scheduleFloatingButton();
  });
  window.addEventListener('load', scheduleFloatingButton);
  updateFloatingButton();
})();
