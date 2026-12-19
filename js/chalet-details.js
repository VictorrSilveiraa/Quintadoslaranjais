(() => {
  const catalog = typeof module !== 'undefined' && module.exports ? require('./chalet-data.js') : window.ChaletCatalog;
  const { chaletData: data, paths, validateReservationDates, buildReservationUrl, buildBookingEngineUrl, stayNights, getListingMeta } = catalog;
  function compactMonthGrid(days) {
    let end = days.length;
    while (end > 7 && days.slice(end - 7, end).every((day) => !day.inMonth)) end -= 7;
    return days.slice(0, end);
  }
  function eventCameFrom(event, region, related = []) {
    // O calendário substitui o botão do dia durante o clique; o caminho do evento preserva sua origem.
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];
    return path.includes(region) || related.some((element) => path.includes(element));
  }
  function modalBookingState(state) {
    return {
      checkin: '', checkout: '', adults: 1, children: 0, babies: 0, pets: 0,
      ...(state && typeof state === 'object' ? state : {})
    };
  }
  // Versões de 160px (scripts/generate-gallery-variants.cjs): os PNGs originais têm ~1,5 MB
  // cada e eram baixados a cada abertura do modal para ocupar 54px.
  const factArtwork = Object.freeze({
    guest: 'assets/chalet-details/guests-watercolor-160.webp',
    bed: 'assets/chalet-details/bed-watercolor-160.webp',
    mountain: 'assets/chalet-details/mountains-watercolor-160.webp',
    leaf: 'assets/chalet-details/leaf-watercolor-160.webp'
  });
  function factArtworkFor(name) {
    return factArtwork[name] || '';
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { chaletData: data, validateReservationDates, buildReservationUrl, stayNights, compactMonthGrid, eventCameFrom, modalBookingState, factArtworkFor };
  if (typeof document === 'undefined') return;
  const backdrop = document.querySelector('.chalet-modal-backdrop');
  if (!backdrop) return;
  const modal = backdrop.querySelector('.chalet-modal');
  const $ = (selector) => backdrop.querySelector(selector);
  const closeButton = $('.chalet-modal-close');
  const amenities = $('.chalet-amenities-list'), facts = $('.chalet-modal-facts');
  const story = $('.chalet-modal-story');
  const form = $('.chalet-modal-availability');
  const mobileAvailability = $('.chalet-modal-mobile-availability');
  const checkin = form.elements.checkin, checkout = form.elements.checkout;
  const dateTriggers = Array.from(backdrop.querySelectorAll('.chalet-modal-date-trigger'));
  const calendar = $('.chalet-modal-calendar');
  const calendarMonths = Array.from(calendar.querySelectorAll('.chalet-modal-calendar-month'));
  const calendarGrids = Array.from(calendar.querySelectorAll('.chalet-modal-calendar-days'));
  const calendarSelections = Array.from(calendar.querySelectorAll('.chalet-modal-calendar-selection'));
  const calendarSelectButtons = Array.from(calendar.querySelectorAll('.chalet-modal-calendar-select'));
  const calendarRemoveButtons = Array.from(calendar.querySelectorAll('.chalet-modal-calendar-remove'));
  const calendarSummary = calendar.querySelector('.chalet-modal-calendar-summary');
  const availabilityNotice = document.createElement('p');
  availabilityNotice.className = 'availability-calendar-notice';
  availabilityNotice.setAttribute('role', 'status');
  availabilityNotice.setAttribute('aria-live', 'polite');
  calendarSummary.after(availabilityNotice);
  const calendarClear = calendar.querySelector('.chalet-modal-calendar-clear');
  const calendarClose = calendar.querySelector('.chalet-modal-calendar-close');
  const calendarPrev = $('.chalet-modal-calendar-prev'), calendarNext = $('.chalet-modal-calendar-next');
  const guestTrigger = $('.chalet-modal-guest-trigger'), guestMenu = $('.chalet-modal-guest-menu');
  const guestDone = $('.chalet-modal-guests-done');
  const guestLimit = $('.chalet-modal-guest-limit');
  const message = $('.chalet-modal-form-message'), defaultMessage = message.textContent;
  let active, activeKey, opener, guestCounts = { adults: 1, children: 0, babies: 0, pets: 0 };
  let availability = { blocked: new Set(), status: 'loading' };
  let availabilityRequest = 0;
  const defaultBookLabel = form.querySelector('.chalet-modal-book').textContent;
  let calendarField = null, displayedMonth = new Date(), popupPositionFrame = 0;
  let previewCheckout = '', hoveredCheckout = '', focusedCheckout = '', previewInput = 'pointer';
  const fullDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
  const shortFullDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
  backdrop.append(calendar, guestMenu);
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', ['paw', 'parking', 'snow', 'fire'].includes(name) ? '0 0 32 32' : '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('role', 'presentation');
    svg.setAttribute('focusable', 'false');
    svg.dataset.icon = name;
    svg.innerHTML = paths[name];
    return svg;
  }
  function render() {
    $('#chalet-modal-title').textContent = active.name;
    const listingMeta = getListingMeta(active);
    const meta = $('.chalet-modal-meta');
    const ratingValue = $('.chalet-modal-rating-value');
    const reviewCount = $('.chalet-modal-review-count');
    meta.classList.toggle('is-status', listingMeta.kind === 'status');
    meta.setAttribute('aria-label', listingMeta.label);
    ratingValue.hidden = listingMeta.kind === 'status';
    if (listingMeta.kind === 'rating') ratingValue.querySelector('strong').textContent = listingMeta.rating;
    reviewCount.classList.toggle('is-status', listingMeta.kind === 'status');
    reviewCount.textContent = listingMeta.kind === 'status' ? listingMeta.label : `(${listingMeta.reviews} avaliações)`;
    $('#chalet-modal-description').textContent = active.description;
    $('.chalet-modal-capacity').textContent = `Até ${active.capacity} hóspedes`;
    guestLimit.textContent = `Este espaço acomoda no máximo ${active.capacity} hóspedes, não incluindo bebês. Se você for levar mais de dois animais de estimação, avise ao anfitrião.`;
    facts.replaceChildren();
    active.facts.forEach(([glyph, title, detail]) => {
      const item = document.createElement('div'), image = document.createElement('img'), heading = document.createElement('strong'), description = document.createElement('span');
      item.className = 'chalet-modal-fact'; heading.textContent = title.replace(/pessoas/gi, 'hóspedes'); description.textContent = detail;
      image.className = 'chalet-modal-fact-artwork';
      image.src = factArtworkFor(glyph);
      image.alt = '';
      image.setAttribute('aria-hidden', 'true');
      image.setAttribute('decoding', 'async');
      image.width = 54;
      image.height = 54;
      image.dataset.icon = glyph;
      item.append(image, heading, description); facts.append(item);
    });
    amenities.replaceChildren();
    active.amenities.forEach(([glyph, label]) => {
      const item = document.createElement('li'), text = document.createElement('span');
      text.textContent = label; item.append(icon(glyph), text); amenities.append(item);
    });
    form.hidden = false;
    story.hidden = !active.story;
    story.replaceChildren();
    if (active.story) {
      const heading = document.createElement('h3'), intro = document.createElement('p');
      heading.textContent = 'Sobre este espaço';
      intro.textContent = active.story.intro;
      story.append(heading, intro);
      active.story.sections.forEach(({ title, paragraphs }) => {
        const section = document.createElement('details'), summary = document.createElement('summary');
        summary.textContent = title;
        section.append(summary);
        paragraphs.forEach((copy) => {
          const paragraph = document.createElement('p');
          paragraph.textContent = copy;
          section.append(paragraph);
        });
        story.append(section);
      });
    }
  }
  function renderGuests() {
    guestTrigger.querySelector('strong').textContent = BookingGuests.summarize(guestCounts).text;
    guestLimit.hidden = !active.petCapacity || guestCounts.pets < active.petCapacity;
    guestMenu.querySelectorAll('.chalet-modal-guest-row').forEach((row) => {
      const type = row.dataset.type;
      row.querySelector('output').textContent = String(guestCounts[type]);
      row.querySelector('[data-step="-1"]').disabled = guestCounts[type] <= BookingGuests.limits[type];
      row.querySelector('[data-step="1"]').disabled = type === 'adults' || type === 'children'
        ? guestCounts.adults + guestCounts.children >= active.capacity
        : guestCounts[type] >= (type === 'pets' ? active.petCapacity ?? BookingGuests.maximum : BookingGuests.maximum);
    });
    updateCompatibility();
    schedulePopupPosition();
  }
  function updateCompatibility() {
    const conflict = BookingSearch.reason(active, guestCounts);
    const blocked = checkin.value && checkout.value && !AvailabilityClient.rangeIsClear(checkin.value, checkout.value, availability.blocked);
    const issue = conflict || (blocked ? 'O período atravessa uma noite indisponível. Ajuste as datas.' : '');
    const book = form.querySelector('.chalet-modal-book');
    book.disabled = Boolean(issue) || availability.status === 'loading';
    book.textContent = availability.status === 'unknown' ? 'Perguntar pelo WhatsApp' : defaultBookLabel;
    message.textContent = issue || (availability.status === 'unknown' ? 'Não foi possível confirmar a disponibilidade. Fale com a Quinta.' : availability.status === 'stale' ? 'Calendário desatualizado. Confirme a disponibilidade final.' : defaultMessage);
    message.classList.toggle('is-error', Boolean(issue));
    syncMobileAvailabilityAction(issue);
  }
  function syncMobileAvailabilityAction(conflict = '') {
    if (!mobileAvailability) return;
    const today = BookingDates.toISO(new Date());
    const ready = Boolean(active) && !conflict && availability.status !== 'loading' && !validateReservationDates(checkin.value, checkout.value, today);
    mobileAvailability.hidden = !active;
    mobileAvailability.dataset.ready = String(ready);
    mobileAvailability.querySelector('span').textContent = ready ? availability.status === 'unknown' ? 'Perguntar pelo WhatsApp' : 'Reservar' : 'Conferir disponibilidade';
    mobileAvailability.setAttribute('aria-label', ready ? `Reservar ${active?.name || 'chalé'}` : 'Conferir disponibilidade');
  }
  function syncOverlayAccessibility() {
    const popupOpen = !calendar.hidden || !guestMenu.hidden;
    modal.inert = popupOpen;
    modal.classList.toggle('has-chalet-picker', popupOpen);
    if (popupOpen) modal.setAttribute('aria-hidden', 'true');
    else modal.removeAttribute('aria-hidden');
  }
  // Popups saem com um fade curto; só depois ficam ocultos e o modal volta a ser navegável.
  function closeGuestMenu(restoreFocus = false) {
    guestTrigger.setAttribute('aria-expanded', 'false');
    const finish = () => {
      guestMenu.hidden = true;
      syncOverlayAccessibility();
      if (restoreFocus) guestTrigger.focus({ preventScroll: true });
    };
    if (guestMenu.hidden || CalendarMotion.isLeaving(guestMenu)) return;
    CalendarMotion.leave(guestMenu, finish);
  }
  function refreshDateLabels() {
    dateTriggers.forEach((trigger) => {
      const value = form.elements[trigger.dataset.field].value;
      trigger.textContent = value ? BookingDates.shortDate(value) : 'Selecionar data';
    });
  }
  function minimumCalendarDate() {
    const today = BookingDates.toISO(new Date());
    return calendarField === 'checkout' && checkin.value ? BookingDates.addDays(checkin.value, 1) : today;
  }
  function positionPopup(panel, trigger, align) {
    if (window.innerWidth <= 700) return;
    const rect = trigger.getBoundingClientRect();
    const width = panel.offsetWidth, height = panel.offsetHeight;
    const left = Math.max(14, Math.min((align === 'calendar' ? form.getBoundingClientRect().right : rect.right) - width, window.innerWidth - width - 14));
    const preferredTop = align === 'calendar' ? rect.top - 25 : rect.bottom + 8;
    const top = Math.max(14, Math.min(preferredTop, window.innerHeight - height - 14));
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  }
  function paintRangeVisuals() {
    const isPreviewing = calendarField === 'checkout' && checkin.value && !checkout.value && previewCheckout > checkin.value;
    calendar.querySelectorAll('.chalet-modal-calendar-days button[data-date]').forEach((button) => {
      const iso = button.dataset.date;
      const state = BookingDates.rangeState(iso, checkin.value, checkout.value, isPreviewing ? previewCheckout : '', button.dataset.calendarMonth);
      button.classList.toggle('is-selected', state.selected);
      button.classList.toggle('is-range-start', state.rangeStart);
      button.classList.toggle('is-range-end', state.rangeEnd);
      button.classList.toggle('is-in-range', state.inRange);
      button.classList.toggle('is-in-band', state.inBand);
      button.classList.toggle('is-segment-start', state.segmentStart);
      button.classList.toggle('is-segment-end', state.segmentEnd);
      button.classList.toggle('has-bridge-before', state.bridgeBefore > 0);
      button.classList.toggle('has-bridge-after', state.bridgeAfter > 0);
      button.classList.toggle('has-range', state.hasRange);
      button.classList.toggle('is-preview-range', Boolean(isPreviewing && iso >= checkin.value && iso <= previewCheckout));
      button.classList.toggle('is-preview-end', Boolean(isPreviewing && iso === previewCheckout));
      if (state.bridgeBefore) button.style.setProperty('--bridge-before-width', `${state.bridgeBefore * 100}%`);
      else button.style.removeProperty('--bridge-before-width');
      if (state.bridgeAfter) button.style.setProperty('--bridge-after-width', `${state.bridgeAfter * 100}%`);
      else button.style.removeProperty('--bridge-after-width');
      if (iso === checkin.value || iso === checkout.value) button.setAttribute('aria-pressed', 'true');
      else button.removeAttribute('aria-pressed');
      const suffix = iso === checkin.value ? ', check-in' : iso === checkout.value ? ', check-out' : state.preview && state.rangeEnd ? ', possível check-out' : '';
      button.setAttribute('aria-label', `${button.dataset.label}${suffix}`);
    });
  }
  function updatePreviewCheckout() {
    const next = BookingDates.previewEnd(calendarField, checkout.value, hoveredCheckout, focusedCheckout, previewInput);
    if (next === previewCheckout) return;
    previewCheckout = next;
    paintRangeVisuals();
  }
  function clearPreviewCheckout() {
    previewCheckout = ''; hoveredCheckout = ''; focusedCheckout = ''; previewInput = 'pointer';
  }
  function renderCalendar() {
    const today = BookingDates.toISO(new Date()), minimum = minimumCalendarDate();
    const previousMonthEnd = BookingDates.toISO(new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), 0));
    calendarPrev.disabled = previousMonthEnd < today;
    calendarMonths.forEach((heading, index) => {
      const month = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + index, 1);
      heading.textContent = monthName.format(month);
      const grid = calendarGrids[index];
      grid.replaceChildren();
      compactMonthGrid(BookingDates.monthGrid(month.getFullYear(), month.getMonth())).forEach((day) => {
        if (!day.inMonth) {
          const blank = document.createElement('span');
          blank.setAttribute('aria-hidden', 'true');
          grid.append(blank);
          return;
        }
        const button = document.createElement('button');
        const number = document.createElement('span');
        button.type = 'button';
        number.className = 'chalet-modal-day-number';
        number.textContent = String(day.day);
        button.append(number);
        button.dataset.label = fullDate.format(BookingDates.fromISO(day.iso));
        button.dataset.date = day.iso;
        button.dataset.calendarMonth = BookingDates.toISO(month);
        button.disabled = day.iso < minimum || (calendarField === 'checkin' && availability.blocked.has(day.iso)) || (calendarField === 'checkout' && checkin.value && !AvailabilityClient.rangeIsClear(checkin.value, day.iso, availability.blocked));
        AvailabilityClient.markDay(button, AvailabilityClient.dayStatus(day.iso, availability.blocked, today));
        button.setAttribute('aria-label', button.dataset.label);
        button.addEventListener('click', () => selectDate(day.iso));
        grid.append(button);
      });
    });
    paintRangeVisuals();
    const nights = stayNights(checkin.value, checkout.value);
    CalendarMotion.setText(calendar.querySelector('.chalet-modal-calendar-title'), nights
      ? `${nights} ${nights === 1 ? 'noite' : 'noites'}`
      : checkin.value ? 'Selecione o check-out' : 'Selecionar datas');
    CalendarMotion.setText(calendarSummary, nights
      ? `${shortFullDate.format(BookingDates.fromISO(checkin.value))} – ${shortFullDate.format(BookingDates.fromISO(checkout.value))}`
      : checkin.value ? 'Escolha a data de saída da sua estadia.' : 'Adicione suas datas de viagem para ver os preços exatos.');
    calendarSelections[0].parentElement.dataset.active = calendarField || '';
    // Sem aviso durante a consulta: ele piscava e empurrava o calendário.
    availabilityNotice.textContent = availability.status === 'unknown' ? 'Bloqueios indisponíveis no momento. Consulte a Quinta.' : availability.status === 'stale' ? 'Calendário desatualizado. Confirme na reserva online.' : '';
    calendarSelections.forEach((selection) => {
      const field = selection.dataset.field, value = form.elements[field].value;
      selection.classList.toggle('is-active', field === calendarField);
      selection.classList.toggle('has-date', Boolean(value));
      CalendarMotion.setText(selection.querySelector('.chalet-modal-calendar-select strong'), value
        ? `${value.slice(8,10)}/${value.slice(5,7)}/${value.slice(0,4)}` : 'Adicionar data');
      selection.querySelector('.chalet-modal-calendar-remove').hidden = !value;
    });
    calendarClear.disabled = !checkin.value && !checkout.value;
  }
  function closeCalendar(restoreFocus = false) {
    const field = calendarField;
    calendarField = null;
    clearPreviewCheckout();
    dateTriggers.forEach((trigger) => trigger.setAttribute('aria-expanded', 'false'));
    const finish = () => {
      calendar.hidden = true;
      syncOverlayAccessibility();
      if (restoreFocus) dateTriggers.find((trigger) => trigger.dataset.field === field)?.focus({ preventScroll: true });
    };
    if (calendar.hidden || CalendarMotion.isLeaving(calendar)) return;
    CalendarMotion.leave(calendar, finish);
  }
  function openCalendar(field, animate = false, keepMonth = false) {
    CalendarMotion.cancelLeave(calendar);
    closeGuestMenu();
    if (field === 'checkout' && !checkin.value) field = 'checkin';
    calendarField = field;
    clearPreviewCheckout();
    if (!keepMonth) {
      const today = BookingDates.toISO(new Date());
      const starting = form.elements[field].value || checkin.value || today;
      const date = BookingDates.fromISO(starting >= today ? starting : today);
      displayedMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    }
    calendar.hidden = false;
    dateTriggers.forEach((trigger) => trigger.setAttribute('aria-expanded', String(trigger.dataset.field === field)));
    renderCalendar();
    positionPopup(calendar, dateTriggers.find((trigger) => trigger.dataset.field === field), 'calendar');
    syncOverlayAccessibility();
    calendar.classList.remove('is-sliding');
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void calendar.offsetWidth;
      calendar.classList.add('is-sliding');
    }
    calendarSelectButtons.find((button) => button.dataset.field === field).focus({ preventScroll: true });
  }
  function selectDate(iso) {
    if (CalendarMotion.isSettling(calendar)) return;
    if (calendarField === 'checkin') {
      checkin.value = iso;
      checkout.value = '';
      const selected = BookingDates.fromISO(iso), previousMonth = displayedMonth;
      displayedMonth = new Date(selected.getFullYear(), selected.getMonth(), 1);
      refreshDateLabels();
      openCalendar('checkout', false, true);
      // O mês escolhido passa para a primeira coluna deslizando, sem salto seco.
      CalendarMotion.slideMonths(calendar, CalendarMotion.monthDirection(previousMonth, displayedMonth));
      CalendarMotion.popDay(calendar, iso);
    } else {
      checkout.value = iso;
      refreshDateLabels();
      renderCalendar();
      CalendarMotion.popDay(calendar, iso);
      CalendarMotion.sweepRange(calendar);
      // Datas completas: o calendário dá lugar ao seletor de hóspedes, próximo passo.
      CalendarMotion.settleThenClose(calendar, () => toggleGuestMenu(true), { exit: false });
    }
    updateCompatibility();
  }
  function syncBooking(state) {
    state = modalBookingState(state);
    const today = BookingDates.toISO(new Date());
    const arrival = state.checkin || '', departure = state.checkout || '';
    checkin.value = arrival >= today ? arrival : '';
    const earliestCheckout = checkin.value ? BookingDates.addDays(checkin.value, 1) : BookingDates.addDays(today, 1);
    checkout.value = BookingDates.isCheckoutValid(checkin.value, departure) && departure >= earliestCheckout ? departure : '';
    guestCounts = { adults: state.adults, children: state.children, babies: state.babies, pets: state.pets };
    renderGuests(); closeGuestMenu();
    refreshDateLabels(); closeCalendar();
    updateCompatibility();
  }
  // Entrada em uma só gesto, com hierarquia:
  // 1. o fundo escurece (280ms) enquanto a foto principal termina de decodificar (no máx. 140ms);
  // 2. o painel sobe trazendo todo o conteúdo junto — no celular, como uma folha nativa;
  // 3. a foto, já presente, assenta de 1.05 para 1 (lead) e o botão fixo do celular chega por último.
  // Só transform/opacity via Web Animations: roda no compositor e pode ser interrompida.
  const entranceEase = 'cubic-bezier(.23, 1, .32, 1)';
  const sheetEase = 'cubic-bezier(.32, .72, 0, 1)';
  let entrance = [];
  function stopEntrance() {
    entrance.forEach((animation) => animation.cancel());
    entrance = [];
  }
  function playEntrance(photoReady) {
    stopEntrance();
    if (typeof modal.animate !== 'function') return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phone = matchMedia('(max-width: 600px)').matches;
    const run = (element, frames, options) => {
      if (!element || typeof element.animate !== 'function') return null;
      const animation = element.animate(frames, { easing: entranceEase, fill: 'backwards', ...options });
      entrance.push(animation);
      return animation;
    };
    run(backdrop, [{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? 160 : 280, easing: 'ease-out' });
    if (reduce) return;
    const stage = backdrop.querySelector('.gal-main-open');
    const cta = phone && !mobileAvailability.hidden ? mobileAvailability : null;
    const parts = [
      run(modal, phone
        ? [{ transform: 'translate3d(0, 100%, 0)' }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'translate3d(0, 28px, 0) scale(.975)' }, { opacity: 1, transform: 'none' }],
      { duration: phone ? 540 : 520, easing: phone ? sheetEase : entranceEase }),
      run(stage, [{ transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 1200 }),
      run(cta, [{ opacity: 0, transform: 'translateX(50%) translateY(18px)' }, { opacity: 1, transform: 'translateX(50%)' }], { duration: 420, delay: 300 })
    ].filter(Boolean);
    // Painel parado no primeiro quadro até a foto estar pronta: nada entra pela metade.
    parts.forEach((animation) => animation.pause());
    const start = () => parts.forEach((animation) => { if (entrance.includes(animation)) animation.play(); });
    Promise.race([photoReady, new Promise((resolve) => setTimeout(resolve, 140))]).then(start, start);
  }
  function open(key, button, state) {
    active = data[key]; activeKey = key; if (!active) return;
    const request = ++availabilityRequest;
    availability = { blocked: new Set(), status: 'loading' };
    window.BookingBar.close();
    opener = button; render(); syncBooking(state);
    const photoReady = window.ChaletGallery.mount(key, active.name);
    CalendarMotion.cancelLeave(backdrop);
    backdrop.hidden = false; document.body.classList.add('has-chalet-modal');
    playEntrance(photoReady);
    document.querySelector('main').inert = true; document.querySelector('.site-header').inert = true;
    document.querySelector('.site-footer')?.setAttribute('inert', '');
    document.querySelector('.search-footer')?.setAttribute('inert', '');
    modal.scrollTop = 0; closeButton.focus({ preventScroll: true });
    AvailabilityClient.getBlocked(key).then(value => {
      if (request !== availabilityRequest || activeKey !== key) return;
      availability = value;
      if (checkin.value && availability.blocked.has(checkin.value)) { checkin.value = ''; checkout.value = ''; refreshDateLabels(); }
      else if (checkin.value && checkout.value && !AvailabilityClient.rangeIsClear(checkin.value, checkout.value, availability.blocked)) { checkout.value = ''; refreshDateLabels(); }
      updateCompatibility();
      if (!calendar.hidden) renderCalendar();
    });
  }
  function close() {
    if (backdrop.hidden) return;
    availabilityRequest++;
    // Saída mais curta que a entrada, tudo junto: o painel desce e some enquanto o fundo
    // clareia; só então sai da página. No celular a folha desce mais, como ao dispensar.
    stopEntrance();
    const phone = matchMedia('(max-width: 600px)').matches;
    CalendarMotion.leave(backdrop, () => { backdrop.hidden = true; }, { fade: true, duration: phone ? 260 : 220, together: [[modal, { offset: phone ? 96 : 16, duration: phone ? 260 : 220 }]] });
    document.body.classList.remove('has-chalet-modal');
    document.querySelector('main').inert = false; document.querySelector('.site-header').inert = false;
    document.querySelector('.site-footer')?.removeAttribute('inert');
    document.querySelector('.search-footer')?.removeAttribute('inert');
    closeGuestMenu(); closeCalendar(); active = null; activeKey = null; opener?.focus({ preventScroll: true });
    const tip = $('.chalet-modal-share-tip'); if (tip) tip.hidden = true;
  }
  function syncMobileBooking(key, state) {
    if (key === activeKey && active) syncBooking(state);
  }
  function reserveFromMobileBooking(key, state) {
    const chalet = data[key];
    if (!chalet) return { error: 'Não foi possível abrir a reserva deste chalé.' };
    const conflict = BookingSearch.reason(chalet, state);
    if (conflict) return { error: conflict };
    if (availability.status === 'loading') return { error: 'Aguarde a consulta do calendário.' };
    if (state.checkin && state.checkout && !AvailabilityClient.rangeIsClear(state.checkin, state.checkout, availability.blocked)) return { error: 'O período atravessa uma noite indisponível. Ajuste as datas.' };
    if (availability.status === 'unknown') return { ok: true, reservation: { chalet, state, onlyWhatsApp: true } };
    const url = buildBookingEngineUrl({ checkin: state.checkin, checkout: state.checkout, adults: state.adults, children: state.children, rooms: 1 });
    return { ok: true, reservation: { chalet, state, bookingUrl: url } };
  }
  window.ChaletDetails = { open, close, syncMobileBooking, reserveFromMobileBooking };

  // Compartilhar: o link curto (/chales/laranja-lima) tem prévia própria (banner, título e descrição do chalé)
  // e, aberto, volta para a home já com estes detalhes. No celular usa a folha de compartilhar do sistema;
  // no computador copia o link e avisa.
  const shareButton = $('.chalet-modal-share');
  const shareTip = $('.chalet-modal-share-tip');
  const shareStatus = $('.chalet-modal-share-status');
  let shareTipTimer = 0;
  function chaletShareUrl(key) {
    const sharePath = window.QuintaSharePages?.chaletPath(key);
    if (!sharePath) return null;
    const base = /^https?:$/.test(location.protocol) ? location.origin : window.QuintaSiteConfig?.publicOrigin;
    return base ? new URL(sharePath, base).href : null;
  }
  function showShareTip(message) {
    clearTimeout(shareTipTimer);
    shareTip.textContent = message; shareTip.hidden = false;
    shareTip.classList.toggle('is-url', /^https?:/.test(message));
    shareStatus.textContent = message;
    shareTipTimer = setTimeout(() => { shareTip.hidden = true; shareStatus.textContent = ''; }, 2600);
  }
  if (shareButton) {
    shareButton.hidden = !window.QuintaSharePages;
    shareButton.addEventListener('click', async () => {
      const chalet = active; const url = chaletShareUrl(activeKey);
      if (!chalet || !url) return;
      const shareData = { title: `${chalet.name} — Quinta dos Laranjais`, text: `${chalet.name}, na Quinta dos Laranjais`, url };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        try { await navigator.share(shareData); } catch { /* fechou a folha sem compartilhar */ }
        return;
      }
      try {
        await navigator.clipboard.writeText(url);
        showShareTip('Link copiado');
      } catch {
        showShareTip(url);
      }
    });
  }

  // Chegada por /chales/<slug>: a página de compartilhamento manda para /?chale=<chave>#acomodacoes.
  const sharedChalet = new URLSearchParams(location.search).get('chale');
  if (sharedChalet && data[sharedChalet]) {
    history.replaceState(history.state, '', `${location.pathname}${location.hash}`);
    const openShared = () => open(sharedChalet, document.querySelector(`.chalets .chalet-details-button[data-chalet="${sharedChalet}"]`) || document.querySelector(`.chalet-details-button[data-chalet="${sharedChalet}"]`));
    if (window.ChaletGallery) openShared();
    else window.addEventListener('DOMContentLoaded', openShared, { once: true });
  }
  // Intenção de abrir (cursor sobre o card, foco ou toque): fotos começam a baixar antes do clique.
  const prefetchFrom = (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-chalet], .chalet-card') : null;
    const chaletKey = target?.dataset.chalet || target?.querySelector?.('.chalet-details-button')?.dataset.chalet;
    if (chaletKey && data[chaletKey]) window.ChaletGallery?.prefetch?.(chaletKey);
  };
  document.addEventListener('pointerover', prefetchFrom, { passive: true });
  document.addEventListener('focusin', prefetchFrom);
  document.addEventListener('touchstart', prefetchFrom, { passive: true });
  document.querySelectorAll('.chalet-details-button').forEach((button) => button.addEventListener('click', () => open(button.dataset.chalet, button)));
  document.querySelectorAll('.chalets-grid .chalet-card').forEach((card) => {
    const button = card.querySelector('.chalet-details-button');
    if (!button) return;
    card.addEventListener('click', (event) => {
      // Native controls keep their own action and keyboard behavior.
      if (event.target.closest('button, a, input, select, textarea')) return;
      if (window.getSelection()?.toString()) return;
      open(button.dataset.chalet, button);
    });
  });
  mobileAvailability.addEventListener('click', () => {
    const state = { checkin: checkin.value, checkout: checkout.value, ...guestCounts };
    if (window.matchMedia('(max-width: 600px)').matches && window.BookingMobileExperience?.openForChalet?.({ chalet: { key: activeKey }, state, returnFocus: mobileAvailability })) return;
    if (mobileAvailability.dataset.ready === 'true') {
      form.requestSubmit();
      return;
    }
    openCalendar('checkin', true);
  });
  closeButton.addEventListener('click', close);
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      if (!calendar.hidden) closeCalendar();
      else if (!guestMenu.hidden) closeGuestMenu();
      else close();
      return;
    }
    if (!guestMenu.hidden && !eventCameFrom(event, guestMenu, [guestTrigger])) closeGuestMenu();
    if (!calendar.hidden && !eventCameFrom(event, calendar, [...dateTriggers, mobileAvailability])) closeCalendar();
  });
  function schedulePopupPosition() {
    if (popupPositionFrame || (calendar.hidden && guestMenu.hidden)) return;
    popupPositionFrame = requestAnimationFrame(() => {
      popupPositionFrame = 0;
      if (backdrop.hidden) return;
      if (!calendar.hidden) positionPopup(calendar, dateTriggers.find((trigger) => trigger.dataset.field === calendarField), 'calendar');
      if (!guestMenu.hidden) positionPopup(guestMenu, guestTrigger, 'guests');
    });
  }
  modal.addEventListener('scroll', schedulePopupPosition, { passive: true });
  window.addEventListener('resize', schedulePopupPosition);
  dateTriggers.forEach((trigger) => trigger.addEventListener('click', () => {
    if (!calendar.hidden && calendarField === trigger.dataset.field) closeCalendar(true);
    else openCalendar(trigger.dataset.field);
  }));
  calendarSelectButtons.forEach((button) => button.addEventListener('click', () => openCalendar(button.dataset.field, false, true)));
  calendarRemoveButtons.forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.field === 'checkin') { checkin.value = ''; checkout.value = ''; calendarField = 'checkin'; }
    else { checkout.value = ''; calendarField = 'checkout'; }
    refreshDateLabels(); openCalendar(calendarField, false, true);
  }));
  calendarClear.addEventListener('click', () => {
    checkin.value = ''; checkout.value = ''; calendarField = 'checkin';
    refreshDateLabels(); openCalendar('checkin', false, true);
  });
  calendarClose.addEventListener('click', () => closeCalendar(true));
  calendarPrev.addEventListener('click', () => {
    displayedMonth = BookingDates.shiftMonth(displayedMonth, -1);
    renderCalendar();
    CalendarMotion.slideMonths(calendar, -1);
  });
  calendarNext.addEventListener('click', () => {
    displayedMonth = BookingDates.shiftMonth(displayedMonth, 1);
    renderCalendar();
    CalendarMotion.slideMonths(calendar, 1);
  });
  calendar.addEventListener('pointerover', (event) => {
    const day = event.target.closest('.chalet-modal-calendar-days button:not(:disabled)');
    previewInput = 'pointer';
    hoveredCheckout = day && calendarField === 'checkout' && checkin.value && !checkout.value && day.dataset.date > checkin.value ? day.dataset.date : '';
    updatePreviewCheckout();
  });
  calendar.addEventListener('pointerleave', () => {
    hoveredCheckout = '';
    updatePreviewCheckout();
  });
  calendar.addEventListener('focusin', (event) => {
    const day = event.target.closest('.chalet-modal-calendar-days button:not(:disabled)');
    focusedCheckout = day && calendarField === 'checkout' && checkin.value && !checkout.value && day.dataset.date > checkin.value ? day.dataset.date : '';
    updatePreviewCheckout();
  });
  calendar.addEventListener('focusout', () => queueMicrotask(() => {
    if (!calendar.querySelector('.chalet-modal-calendar-days button:focus')) {
      focusedCheckout = '';
      updatePreviewCheckout();
    }
  }));
  calendar.addEventListener('keydown', (event) => {
    const day = event.target.closest('.chalet-modal-calendar-days button');
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key === 'Tab' || event.key in steps) {
      previewInput = 'keyboard';
      hoveredCheckout = '';
      updatePreviewCheckout();
    }
    if (!day || !(event.key in steps)) return;
    event.preventDefault();
    let target = BookingDates.addDays(day.dataset.date, steps[event.key]);
    const minimum = minimumCalendarDate();
    if (target < minimum) target = minimum;
    if (!calendar.querySelector(`[data-date="${target}"]`)) {
      const date = BookingDates.fromISO(target);
      displayedMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    }
    renderCalendar();
    (calendar.querySelector(`[data-date="${target}"]:not(:disabled)`) || calendar.querySelector('.chalet-modal-calendar-days button:not(:disabled)'))?.focus({ preventScroll: true });
  });
  function toggleGuestMenu(open = guestMenu.hidden || CalendarMotion.isLeaving(guestMenu)) {
    closeCalendar();
    if (!open) return closeGuestMenu();
    CalendarMotion.cancelLeave(guestMenu);
    guestMenu.hidden = !open;
    guestTrigger.setAttribute('aria-expanded', String(open));
    if (open) {
      positionPopup(guestMenu, guestTrigger, 'guests');
      syncOverlayAccessibility();
      guestMenu.querySelector('button:not([disabled])')?.focus({ preventScroll: true });
    } else syncOverlayAccessibility();
  }
  guestTrigger.addEventListener('click', () => toggleGuestMenu());
  guestDone.addEventListener('click', () => closeGuestMenu(true));
  guestMenu.addEventListener('click', (event) => {
    const stepper = event.target.closest('button[data-step]');
    if (!stepper) return;
    const type = stepper.closest('[data-type]').dataset.type;
    const step = Number(stepper.dataset.step);
    if (step > 0 && (type === 'adults' || type === 'children') && guestCounts.adults + guestCounts.children >= active.capacity) return;
    if (step > 0 && type === 'pets' && guestCounts.pets >= (active.petCapacity ?? BookingGuests.maximum)) return;
    guestCounts = BookingGuests.changeCount(guestCounts, type, step);
    renderGuests();
  });
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;
    if (backdrop.hidden) return;
    if (window.ChaletGallery.isOverlayOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (!guestMenu.hidden) closeGuestMenu(true);
      else if (!calendar.hidden) closeCalendar(true);
      else close();
      return;
    }
    if (event.key === 'Tab') {
      const focusRoot = !calendar.hidden ? calendar : !guestMenu.hidden ? guestMenu : modal;
      const focusable = Array.from(focusRoot.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, a[href]')).filter((element) => !element.closest('[hidden]'));
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      else if (!focusRoot.contains(document.activeElement)) { event.preventDefault(); first?.focus(); }
      return;
    }
    if (!calendar.hidden || !guestMenu.hidden) return;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault(); if (!active) return;
    if (BookingSearch.reason(active, guestCounts)) { updateCompatibility(); return; }
    const today = BookingDates.toISO(new Date());
    const error = validateReservationDates(checkin.value, checkout.value, today);
    if (error) {
      message.textContent = error; message.classList.add('is-error');
      dateTriggers[checkin.value && checkin.value >= today ? 1 : 0].focus();
      return;
    }
    if (availability.status === 'loading') { message.textContent = 'Aguarde a consulta do calendário.'; return; }
    if (!AvailabilityClient.rangeIsClear(checkin.value, checkout.value, availability.blocked)) { message.textContent = 'O período atravessa uma noite indisponível. Ajuste as datas.'; return; }
    if (availability.status === 'unknown') {
      window.ReservationChoice.open({
        chalet: active,
        state: { checkin: checkin.value, checkout: checkout.value, ...guestCounts },
        onlyWhatsApp: true,
        returnFocus: form.querySelector('.chalet-modal-book')
      });
      return;
    }
    const url = buildBookingEngineUrl({ checkin: checkin.value, checkout: checkout.value, adults: guestCounts.adults, children: guestCounts.children, rooms: 1 });
    const state = { checkin: checkin.value, checkout: checkout.value, ...guestCounts };
    message.textContent = 'Escolha como prefere concluir sua reserva.';
    message.classList.remove('is-error');
    window.ReservationChoice.open({
      chalet: active,
      state,
      bookingUrl: url,
      returnFocus: form.querySelector('.chalet-modal-book')
    });
  });
})();
