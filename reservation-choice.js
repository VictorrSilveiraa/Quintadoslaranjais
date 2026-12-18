(function initReservationChoice(globalScope) {
  function captureInertState(elements) {
    return Array.from(elements || []).filter(Boolean).map((element) => ({
      element,
      wasInert: element.hasAttribute('inert')
    }));
  }

  function isolateElements(snapshot) {
    snapshot.forEach(({ element }) => element.setAttribute('inert', ''));
  }

  function restoreInertState(snapshot) {
    snapshot.forEach(({ element, wasInert }) => {
      if (wasInert) element.setAttribute('inert', '');
      else element.removeAttribute('inert');
    });
  }

  const helpers = { captureInertState, isolateElements, restoreInertState };
  if (typeof module !== 'undefined' && module.exports) module.exports = helpers;
  if (typeof document === 'undefined') return;

  const model = globalScope.ReservationChoiceModel;
  const backdrop = document.querySelector('.reservation-choice-backdrop');
  if (!model || !backdrop) return;

  const modal = backdrop.querySelector('.reservation-choice-modal');
  const closeButton = backdrop.querySelector('.reservation-choice-close');
  const choiceChalet = backdrop.querySelector('[data-reservation-choice-chalet]');
  const choiceDates = backdrop.querySelector('[data-reservation-choice-dates]');
  const choiceGuests = backdrop.querySelector('[data-reservation-choice-guests]');
  const choiceThumbs = backdrop.querySelector('[data-reservation-choice-thumbs]');
  const whatsapp = backdrop.querySelector('.reservation-choice-whatsapp');
  const online = backdrop.querySelector('.reservation-choice-online');
  const onlineHint = backdrop.querySelector('[data-reservation-choice-online-hint]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let returnFocusTarget = null;
  let isolatedElements = [];
  let closeCallback = null;
  let closeTimer = 0;

  function focusableElements() {
    return Array.from(modal.querySelectorAll('button:not([disabled]), a[href]')).filter((element) => !element.closest('[hidden]'));
  }

  function finishClose(restoreFocus) {
    window.clearTimeout(closeTimer);
    backdrop.hidden = true;
    backdrop.classList.remove('is-open');
    document.body.classList.remove('has-reservation-choice');
    restoreInertState(isolatedElements);
    isolatedElements = [];
    const callback = closeCallback;
    closeCallback = null;
    if (restoreFocus && returnFocusTarget?.isConnected) returnFocusTarget.focus({ preventScroll: true });
    returnFocusTarget = null;
    callback?.();
  }

  function close(restoreFocus = true) {
    if (backdrop.hidden) return;
    backdrop.classList.remove('is-open');
    if (reduceMotion.matches) finishClose(restoreFocus);
    else closeTimer = window.setTimeout(() => finishClose(restoreFocus), 220);
  }

  function open(options = {}) {
    const { chalet, state, bookingUrl, onlyWhatsApp = false, returnFocus, onClose } = options;
    if (!chalet || (!bookingUrl && !onlyWhatsApp)) return false;
    window.clearTimeout(closeTimer);
    returnFocusTarget = returnFocus || document.activeElement;
    closeCallback = typeof onClose === 'function' ? onClose : null;
    const details = model.formatChoiceDetails(chalet, state);
    choiceChalet.textContent = details.chalet;
    choiceDates.textContent = details.dates;
    choiceGuests.textContent = details.guests;
    const covers = model.choiceCovers(chalet);
    choiceThumbs.replaceChildren(...covers.map((src) => {
      const image = document.createElement('img');
      image.src = src;
      image.alt = '';
      image.width = 144;
      image.height = 144;
      image.decoding = 'async';
      return image;
    }));
    choiceThumbs.hidden = covers.length === 0;
    choiceThumbs.dataset.count = String(covers.length);
    whatsapp.href = model.buildWhatsAppUrl('5588999279960', chalet, state);
    whatsapp.setAttribute('aria-label', `Reservar ${chalet.name} pelo WhatsApp (abre em nova aba)`);
    online.hidden = Boolean(onlyWhatsApp);
    if (bookingUrl) online.href = bookingUrl;
    else online.removeAttribute('href');
    onlineHint.textContent = model.onlineHint(chalet);
    online.setAttribute('aria-label', `Reservar ${chalet.name} online (abre em nova aba)`);

    const siblings = Array.from(document.body.children).filter((element) => element !== backdrop && element.tagName !== 'SCRIPT');
    isolatedElements = captureInertState(siblings);
    isolateElements(isolatedElements);
    backdrop.hidden = false;
    document.body.classList.add('has-reservation-choice');
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      whatsapp.focus({ preventScroll: true });
    });
    return true;
  }

  closeButton.addEventListener('click', () => close());
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) close(); });
  whatsapp.addEventListener('click', () => close(false));
  online.addEventListener('click', () => close(false));
  document.addEventListener('keydown', (event) => {
    if (backdrop.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = focusableElements();
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (!modal.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  });

  globalScope.ReservationChoice = { open, close };
})(typeof window !== 'undefined' ? window : globalThis);

