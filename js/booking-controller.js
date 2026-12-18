(() => {
const form = document.querySelector('.booking-bar');
if (!form) return;
const checkin = form.elements.checkin, checkout = form.elements.checkout;
const submitButton = form.querySelector('.button-search');
const message = form.querySelector('.booking-message');
const triggers = { checkin: form.querySelector('[data-date-field="checkin"]'), checkout: form.querySelector('[data-date-field="checkout"]') };
const calendar = document.querySelector('#booking-calendar');
const calendarMonthsContainer = calendar.querySelector('.chalet-modal-calendar-months');
const calendarScroll = calendar.querySelector('.booking-calendar-scroll');
const calendarLoadMore = calendar.querySelector('.booking-calendar-load-more');
const calendarSelections = [...calendar.querySelectorAll('.chalet-modal-calendar-selection')];
const calendarSelectButtons = [...calendar.querySelectorAll('.chalet-modal-calendar-select')];
const calendarSummary = calendar.querySelector('.chalet-modal-calendar-summary');
const availabilityNotice = document.createElement('p');
availabilityNotice.className = 'availability-calendar-notice';
availabilityNotice.setAttribute('role', 'status');
availabilityNotice.setAttribute('aria-live', 'polite');
calendarSummary.after(availabilityNotice);
let availability = { blocked: new Set(), status: 'loading' };
let availabilityRequest = 0;
let availabilityChalet = '';
const calendarClear = calendar.querySelector('.chalet-modal-calendar-clear');
const previousMonthButton = calendar.querySelector('[data-month-step="-1"]');
const guestTrigger = form.querySelector('.guest-trigger');
const guestMenu = document.querySelector('#booking-guests-menu');
const guestRows = [...guestMenu.querySelectorAll('.chalet-modal-guest-row')];
const serviceBackdrop = document.querySelector('.service-modal-backdrop');
const serviceClose = serviceBackdrop.querySelector('.service-modal-close');
const serviceImage = serviceBackdrop.querySelector('[data-service-animal-image]');
let serviceOpener = guestMenu.querySelector('.service-animal-link');
const today = new Date(), localToday = BookingDates.toISO(today);
const fullDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
let activeField = null;
let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let mobileRenderedMonths = BookingMobile.initialMonths;
let guests = { adults: 1, children: 0, babies: 0, pets: 0 };
let inertState = [];
let previewCheckout = '', hoveredCheckout = '', focusedCheckout = '', previewInput = 'pointer';
let bookingSubmitOverride = null;

const monthStart = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const isMobilePicker = () => window.matchMedia('(max-width: 700px)').matches;
const calendarMonthHeadings = () => [...calendar.querySelectorAll('.chalet-modal-calendar-month')];
const calendarGrids = () => [...calendar.querySelectorAll('.chalet-modal-calendar-days')];
const compactMonthGrid = (days) => {
  let end = days.length;
  while (end > 7 && days.slice(end - 7, end).every((day) => !day.inMonth)) end -= 7;
  return days.slice(0, end);
};
const stayNights = (start, end) => start && end ? Math.max(0, Math.round((BookingDates.fromISO(end) - BookingDates.fromISO(start)) / 86400000)) : 0;
const minimumDate = () => activeField === 'checkout' ? (checkin.value ? BookingDates.addDays(checkin.value, 1) : BookingDates.addDays(localToday, 1)) : localToday;
function updateBookingReadiness() {
  const ready = BookingSearch.isRealDate(checkin.value)
    && BookingSearch.isRealDate(checkout.value)
    && checkout.value > checkin.value
    && AvailabilityClient.rangeIsClear(checkin.value, checkout.value, availability.blocked);
  form.classList.toggle('is-ready', ready);
  submitButton.disabled = !ready;
  submitButton.setAttribute('aria-disabled', String(!ready));
}

function resetDate(field) {
  form.elements[field].value = '';
  const trigger = triggers[field];
  trigger.querySelector('.date-value').textContent = 'Selecionar a data';
  trigger.setAttribute('aria-label', `Selecionar data de ${field === 'checkin' ? 'check-in' : 'check-out'}`);
  trigger.classList.remove('has-value');
  updateBookingReadiness();
}
function setDate(field, value) {
  form.elements[field].value = value;
  const label = BookingDates.shortDate(value), trigger = triggers[field];
  trigger.querySelector('.date-value').textContent = label;
  trigger.setAttribute('aria-label', `${field === 'checkin' ? 'Check-in' : 'Check-out'}: ${label}`);
  trigger.classList.add('has-value');
  updateBookingReadiness();
}
function positionPopover(popover, anchor, width) {
  if (window.innerWidth <= 700) {
    ['width', 'left', 'top'].forEach((property) => popover.style.removeProperty(property));
    popover.dataset.placement = 'fullscreen';
    return;
  }
  const anchorRect = anchor.getBoundingClientRect(), barRect = form.getBoundingClientRect(), gap = 14;
  width = Math.min(width, window.innerWidth - gap * 2);
  popover.style.width = `${width}px`;
  const height = popover.offsetHeight;
  const left = Math.max(gap, Math.min(anchorRect.left + (anchorRect.width - width) / 2, window.innerWidth - width - gap));
  const above = barRect.top - gap, below = innerHeight - barRect.bottom - gap;
  const placement = above >= height || above >= below ? 'above' : 'below';
  const intendedTop = placement === 'above' ? barRect.top - height - gap : barRect.bottom + gap;
  popover.style.left = `${left}px`;
  popover.style.top = `${Math.max(gap, Math.min(intendedTop, innerHeight - height - gap))}px`;
  popover.dataset.placement = placement;
}
function positionCalendar() {
  if (calendar.hidden || !activeField) return;
  positionPopover(calendar, form, 660);
}
function positionGuests() { if (!guestMenu.hidden) positionPopover(guestMenu, guestTrigger.closest('.booking-field'), 360); }
function finishPopoverOpening(event) {
  const popover = event.currentTarget;
  if (event.target !== popover || (!event.animationName.startsWith('booking-popover-drawer') && event.animationName !== 'booking-sheet-enter')) return;
  popover.classList.remove('is-opening');
  popover.removeEventListener('animationend', finishPopoverOpening);
}
function resetPopoverOpening(popover) {
  popover.classList.remove('is-opening');
  popover.removeEventListener('animationend', finishPopoverOpening);
}
function animatePopoverOpening(popover) {
  CalendarMotion.cancelLeave(popover);
  document.body.classList.remove('is-booking-popover-closing');
  resetPopoverOpening(popover);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  void popover.offsetWidth;
  popover.classList.add('is-opening');
  popover.addEventListener('animationend', finishPopoverOpening);
}
function resetSheetTransform(sheet) {
  sheet.classList.remove('is-dragging', 'is-dismissing', 'is-closing');
  sheet.style.removeProperty('--booking-sheet-drag-y');
}
function animateSheetClosing(sheet, complete) {
  if (sheet.classList.contains('is-dismissing')) { complete(); return; }
  // Desktop: o painel recua em direção ao campo que o abriu e some.
  if (!isMobilePicker()) {
    if (CalendarMotion.isLeaving(sheet)) return;
    CalendarMotion.leave(sheet, complete, { offset: sheet.dataset.placement === 'below' ? -8 : 8 });
    return;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    complete();
    return;
  }
  if (sheet.classList.contains('is-closing')) return;
  sheet.classList.add('is-closing');
  sheet.style.setProperty('--booking-sheet-drag-y', '100dvh');
  // Se nenhuma outra folha fica aberta, o fundo clareia junto com a descida.
  if ((sheet === calendar ? guestMenu : calendar).hidden) document.body.classList.add('is-booking-popover-closing');
  let completed = false;
  const finish = () => {
    if (completed) return;
    completed = true;
    sheet.removeEventListener('transitionend', onTransitionEnd);
    complete();
    document.body.classList.remove('is-booking-popover-closing');
  };
  const onTransitionEnd = (event) => {
    if (event.target === sheet && event.propertyName === 'transform') finish();
  };
  sheet.addEventListener('transitionend', onTransitionEnd);
  window.setTimeout(finish, 280);
}
function setBookingModal(activeDialog) {
  inertState.forEach(({ element, inert }) => { element.inert = inert; });
  inertState = [];
  if (!activeDialog) return;
  [...document.body.children].forEach((element) => {
    if (element === activeDialog) return;
    inertState.push({ element, inert: element.inert });
    element.inert = true;
  });
}

function updateCalendarHeader() {
  const nights = stayNights(checkin.value, checkout.value);
  CalendarMotion.setText(calendar.querySelector('.chalet-modal-calendar-title'), nights ? `${nights} ${nights === 1 ? 'noite' : 'noites'}` : checkin.value ? 'Selecione o check-out' : 'Selecionar datas');
  CalendarMotion.setText(calendarSummary, nights ? `${BookingDates.shortDate(checkin.value)} — ${BookingDates.shortDate(checkout.value)}` : checkin.value ? 'Escolha a data de saída da sua estadia.' : 'Adicione suas datas de viagem para ver os preços exatos.');
  calendarSelections[0].parentElement.dataset.active = activeField || '';
  // Sem aviso durante a consulta: ele piscava e empurrava o calendário.
  availabilityNotice.textContent = availability.status === 'unknown' ? 'Não foi possível confirmar os bloqueios agora. Consulte a disponibilidade final.' : availability.status === 'stale' ? 'Calendário desatualizado. Confirme a disponibilidade final na reserva online.' : '';
  calendarSelections.forEach((selection) => {
    const field = selection.dataset.field, value = form.elements[field].value;
    selection.classList.toggle('is-active', field === activeField);
    selection.classList.toggle('has-date', Boolean(value));
    CalendarMotion.setText(selection.querySelector('.chalet-modal-calendar-select strong'), value ? `${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}` : 'Adicionar data');
    selection.querySelector('.chalet-modal-calendar-remove').hidden = !value;
  });
  calendarClear.disabled = !checkin.value && !checkout.value;
}
function paintRangeVisuals() {
  const isPreviewing = activeField === 'checkout' && checkin.value && !checkout.value && previewCheckout > checkin.value;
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
  const next = BookingDates.previewEnd(activeField, checkout.value, hoveredCheckout, focusedCheckout, previewInput);
  if (next === previewCheckout) return;
  previewCheckout = next;
  paintRangeVisuals();
}
function clearPreviewCheckout() {
  previewCheckout = ''; hoveredCheckout = ''; focusedCheckout = ''; previewInput = 'pointer';
}
function renderMonth(grid, heading, offset) {
  const month = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + offset, 1);
  heading.textContent = monthName.format(month);
  const fragment = document.createDocumentFragment();
  compactMonthGrid(BookingDates.monthGrid(month.getFullYear(), month.getMonth())).forEach((day) => {
    if (!day.inMonth) {
      const blank = document.createElement('span');
      blank.setAttribute('aria-hidden', 'true');
      fragment.append(blank);
      return;
    }
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.date = day.iso; button.dataset.calendarMonth = BookingDates.toISO(month);
    const number = document.createElement('span');
    number.className = 'chalet-modal-day-number'; number.textContent = day.day; button.append(number);
    const label = fullDate.format(BookingDates.fromISO(day.iso));
    button.dataset.label = label;
    button.disabled = day.iso < minimumDate() || (activeField === 'checkin' && availability.blocked.has(day.iso)) || (activeField === 'checkout' && checkin.value && !AvailabilityClient.rangeIsClear(checkin.value, day.iso, availability.blocked));
    AvailabilityClient.markDay(button, AvailabilityClient.dayStatus(day.iso, availability.blocked, localToday));
    button.setAttribute('aria-label', button.dataset.label);
    if (day.iso === localToday) button.setAttribute('aria-current', 'date');
    fragment.append(button);
  });
  grid.replaceChildren(fragment);
}
function createMonthPanel() {
  const panel = document.createElement('div');
  panel.className = 'chalet-modal-calendar-month-panel';
  panel.innerHTML = '<strong class="chalet-modal-calendar-month"></strong><div class="chalet-modal-calendar-weekdays" aria-hidden="true"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div><div class="chalet-modal-calendar-days" role="group"></div>';
  return panel;
}
function ensureMonthPanels(count) {
  while (calendarMonthsContainer.children.length < count) calendarMonthsContainer.append(createMonthPanel());
  while (calendarMonthsContainer.children.length > count) calendarMonthsContainer.lastElementChild.remove();
}
function renderMobileCalendar() {
  ensureMonthPanels(mobileRenderedMonths);
  const headings = calendarMonthHeadings();
  calendarGrids().forEach((grid, index) => {
    renderMonth(grid, headings[index], index);
    grid.setAttribute('aria-label', monthName.format(new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + index, 1)));
  });
  calendarLoadMore.hidden = mobileRenderedMonths >= BookingMobile.maximumMonths;
}
function renderCalendar() {
  updateCalendarHeader();
  if (isMobilePicker()) renderMobileCalendar();
  else {
    ensureMonthPanels(2);
    previousMonthButton.disabled = displayedMonth <= monthStart(BookingDates.fromISO(minimumDate()));
    const headings = calendarMonthHeadings();
    calendarGrids().forEach((grid, index) => renderMonth(grid, headings[index], index));
    calendarLoadMore.hidden = true;
  }
  paintRangeVisuals();
  positionCalendar();
}
function closeCalendar(returnFocus = false, immediate = false) {
  if (!activeField) return;
  if (!immediate) return animateSheetClosing(calendar, () => closeCalendar(returnFocus, true));
  const trigger = triggers[activeField];
  Object.values(triggers).forEach((item) => item.setAttribute('aria-expanded', 'false'));
  resetPopoverOpening(calendar);
  resetSheetTransform(calendar);
  calendar.hidden = true; activeField = null; clearPreviewCheckout();
  setBookingModal(null);
  if (guestMenu.hidden) document.body.classList.remove('has-booking-popover');
  if (returnFocus) trigger.focus({ preventScroll: true });
}
function focusDate(value) {
  if (isMobilePicker() && !calendar.querySelector(`[data-date="${value}"]`)) {
    mobileRenderedMonths = Math.max(mobileRenderedMonths, BookingMobile.monthsNeeded(displayedMonth, BookingDates.fromISO(value)));
    renderCalendar();
  }
  (calendar.querySelector(`[data-date="${value}"]:not(:disabled)`) || calendar.querySelector('.chalet-modal-calendar-days button:not(:disabled)'))?.focus({ preventScroll: true });
}
function activateField(field, focus = false, keepMonth = false) {
  if (field === 'checkout' && !checkin.value) field = 'checkin';
  activeField = field; clearPreviewCheckout();
  Object.entries(triggers).forEach(([name, trigger]) => trigger.setAttribute('aria-expanded', String(name === field)));
  const value = form.elements[field].value || checkin.value || minimumDate();
  if (!keepMonth) {
    displayedMonth = monthStart(BookingDates.fromISO(value));
    mobileRenderedMonths = Math.max(
      BookingMobile.initialMonths,
      BookingMobile.monthsNeeded(displayedMonth, checkout.value ? BookingDates.fromISO(checkout.value) : displayedMonth),
    );
  }
  renderCalendar();
  if (!keepMonth && isMobilePicker() && calendarScroll) calendarScroll.scrollTop = 0;
  if (focus) focusDate(value);
}
function openCalendar(field) {
  closeGuestMenu(false, true);
  const wasLeaving = CalendarMotion.isLeaving(calendar);
  CalendarMotion.cancelLeave(calendar);
  if (!calendar.hidden && activeField === field && !wasLeaving) return closeCalendar(true);
  resetSheetTransform(calendar); calendar.hidden = false; document.body.classList.add('has-booking-popover'); setBookingModal(calendar); activateField(field, !isMobilePicker());
  if (isMobilePicker()) calendar.focus({ preventScroll: true });
  animatePopoverOpening(calendar);
  const request = ++availabilityRequest;
  availability.status = 'loading'; updateCalendarHeader();
  AvailabilityClient.getBlocked(availabilityChalet).then(value => {
    if (request !== availabilityRequest) return;
    availability = value;
    if (checkin.value && availability.blocked.has(checkin.value)) { resetDate('checkin'); resetDate('checkout'); }
    else if (checkout.value && !AvailabilityClient.rangeIsClear(checkin.value, checkout.value, availability.blocked)) resetDate('checkout');
    updateBookingReadiness();
    if (!calendar.hidden) renderCalendar();
  });
}
Object.entries(triggers).forEach(([field, trigger]) => trigger.addEventListener('click', () => openCalendar(field)));

function closeGuestMenu(returnFocus = false, immediate = false) {
  if (guestMenu.hidden) return;
  if (!immediate) return animateSheetClosing(guestMenu, () => closeGuestMenu(returnFocus, true));
  resetPopoverOpening(guestMenu);
  resetSheetTransform(guestMenu);
  guestMenu.hidden = true; guestTrigger.setAttribute('aria-expanded', 'false');
  setBookingModal(null);
  if (calendar.hidden) document.body.classList.remove('has-booking-popover');
  if (returnFocus) guestTrigger.focus({ preventScroll: true });
}
function renderGuestCounts() {
  const summary = BookingGuests.summarize(guests), parts = summary.text.split(', ');
  guestTrigger.querySelector('.guest-value').replaceChildren(...parts.map((part, index) => {
    const span = document.createElement('span'); span.className = 'guest-summary-part'; span.textContent = index < parts.length - 1 ? `${part},` : part; return span;
  }));
  guestTrigger.setAttribute('aria-label', `Hóspedes: ${summary.text}`);
  form.elements.guests.value = summary.guestTotal;
  form.classList.toggle('has-guest-details', summary.hasDetails);
  form.classList.toggle('has-pet-details', guests.pets > 0);
  guestRows.forEach((row) => {
    const type = row.dataset.type, count = guests[type];
    form.elements[type].value = count; row.querySelector('output').value = count;
    row.querySelector('[data-step="-1"]').disabled = count <= BookingGuests.limits[type];
    row.querySelector('[data-step="1"]').disabled = count >= BookingGuests.maximum;
  });
  positionGuests();
}
function openGuestMenu() {
  const wasLeaving = CalendarMotion.isLeaving(guestMenu);
  CalendarMotion.cancelLeave(guestMenu);
  if (!guestMenu.hidden && !wasLeaving) return closeGuestMenu(true);
  closeCalendar(false, true); resetSheetTransform(guestMenu); guestMenu.hidden = false; document.body.classList.add('has-booking-popover'); setBookingModal(guestMenu); guestTrigger.setAttribute('aria-expanded', 'true'); positionGuests(); animatePopoverOpening(guestMenu); guestMenu.focus({ preventScroll: true });
}
guestTrigger.addEventListener('click', openGuestMenu);
guestMenu.addEventListener('click', (event) => {
  if (event.target.closest('.service-animal-link')) return openServiceModal();
  if (event.target.closest('.chalet-modal-guests-done')) return closeGuestMenu(true);
  const button = event.target.closest('[data-step]');
  if (!button) return;
  const type = button.closest('.chalet-modal-guest-row').dataset.type;
  guests = BookingGuests.changeCount(guests, type, Number(button.dataset.step));
  message.textContent = ''; renderGuestCounts();
});

function setupSheetGesture(sheet, close) {
  const handle = sheet.querySelector('.booking-sheet-handle');
  if (!handle) return;
  let gesture = null;
  const finish = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const distance = Math.max(0, event.clientY - gesture.startY);
    const elapsed = Math.max(1, performance.now() - gesture.startedAt);
    const shouldDismiss = BookingMobile.shouldDismissDrag({ distance, velocity: distance / elapsed, height: sheet.getBoundingClientRect().height });
    gesture = null;
    sheet.classList.remove('is-dragging');
    if (!shouldDismiss) {
      sheet.style.setProperty('--booking-sheet-drag-y', '0px');
      return;
    }
    sheet.classList.add('is-dismissing');
    sheet.style.setProperty('--booking-sheet-drag-y', '100dvh');
    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      sheet.removeEventListener('transitionend', onTransitionEnd);
      close(true);
    };
    const onTransitionEnd = (transitionEvent) => {
      if (transitionEvent.target === sheet && transitionEvent.propertyName === 'transform') complete();
    };
    sheet.addEventListener('transitionend', onTransitionEnd);
    window.setTimeout(complete, 280);
  };
  handle.addEventListener('pointerdown', (event) => {
    if (!isMobilePicker() || event.button !== 0) return;
    gesture = { pointerId: event.pointerId, startY: event.clientY, startedAt: performance.now() };
    handle.setPointerCapture?.(event.pointerId);
    sheet.classList.add('is-dragging');
    sheet.style.setProperty('--booking-sheet-drag-y', '0px');
    event.preventDefault();
  });
  handle.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    sheet.style.setProperty('--booking-sheet-drag-y', `${Math.max(0, event.clientY - gesture.startY)}px`);
    event.preventDefault();
  });
  handle.addEventListener('pointerup', finish);
  handle.addEventListener('pointercancel', finish);
}

setupSheetGesture(calendar, closeCalendar);
setupSheetGesture(guestMenu, closeGuestMenu);

function openServiceModal(opener = guestMenu.querySelector('.service-animal-link')) {
  if (serviceImage && !serviceImage.currentSrc && !serviceImage.getAttribute('src')) {
    serviceImage.src = serviceImage.dataset.src;
  }
  serviceOpener = opener; serviceBackdrop.hidden = false; setBookingModal(serviceBackdrop); document.body.classList.add('has-service-modal');
  const chaletBackdrop = document.querySelector('.chalet-modal-backdrop');
  if (chaletBackdrop && !chaletBackdrop.hidden) chaletBackdrop.inert = true;
  serviceClose.focus({ preventScroll: true });
}
function closeServiceModal() {
  if (serviceBackdrop.hidden) return;
  serviceBackdrop.hidden = true; document.body.classList.remove('has-service-modal');
  setBookingModal(guestMenu.hidden ? null : guestMenu);
  const chaletBackdrop = document.querySelector('.chalet-modal-backdrop'); if (chaletBackdrop) chaletBackdrop.inert = false;
  (serviceOpener?.isConnected ? serviceOpener : guestTrigger).focus({ preventScroll: true });
}
document.addEventListener('click', (event) => { const link = event.target.closest('.chalet-modal-guest-menu .service-animal-link'); if (link && !guestMenu.contains(link)) openServiceModal(link); });
serviceClose.addEventListener('click', closeServiceModal);
serviceBackdrop.addEventListener('click', (event) => { if (event.target === serviceBackdrop) closeServiceModal(); });
renderGuestCounts();
updateBookingReadiness();

calendar.addEventListener('pointerdown', (event) => {
  if (event.target.closest('[data-month-step]')) event.preventDefault();
});

calendar.addEventListener('click', (event) => {
  if (CalendarMotion.isSettling(calendar)) return;
  if (event.target.closest('.chalet-modal-calendar-close')) return closeCalendar(true);
  if (event.target.closest('.chalet-modal-calendar-clear')) { resetDate('checkin'); resetDate('checkout'); message.textContent = ''; return activateField('checkin'); }
  if (event.target.closest('.booking-calendar-load-more')) {
    const previousScrollTop = calendarScroll.scrollTop;
    mobileRenderedMonths = BookingMobile.nextMonthCount(mobileRenderedMonths);
    renderCalendar();
    calendarScroll.scrollTop = previousScrollTop;
    calendarLoadMore.focus({ preventScroll: true });
    return;
  }
  const remove = event.target.closest('.chalet-modal-calendar-remove');
  if (remove) { resetDate(remove.dataset.field); if (remove.dataset.field === 'checkin') resetDate('checkout'); return activateField(remove.dataset.field); }
  const selection = event.target.closest('.chalet-modal-calendar-select');
  if (selection) return activateField(selection.dataset.field, true);
  const monthButton = event.target.closest('[data-month-step]');
  if (monthButton) {
    const step = Number(monthButton.dataset.monthStep);
    displayedMonth = BookingDates.shiftMonth(displayedMonth, step);
    renderCalendar();
    return CalendarMotion.slideMonths(calendar, step);
  }
  const day = event.target.closest('.chalet-modal-calendar-days button:not(:disabled)');
  if (!day || !activeField) return;
  message.textContent = '';
  if (activeField === 'checkin') {
    setDate('checkin', day.dataset.date);
    resetDate('checkout');
    activateField('checkout', false, true);
    CalendarMotion.popDay(calendar, checkin.value);
    calendarSelectButtons.find((button) => button.dataset.field === 'checkout')?.focus({ preventScroll: true });
  } else {
    setDate('checkout', day.dataset.date); renderCalendar();
    CalendarMotion.popDay(calendar, checkout.value);
    CalendarMotion.sweepRange(calendar);
    // Datas completas: o calendário dá lugar ao seletor de hóspedes, próximo passo.
    // No desktop o painel some num fade curto; no celular a folha é trocada direto.
    CalendarMotion.settleThenClose(calendar, () => { if (guestMenu.hidden) openGuestMenu(); else closeCalendar(true); }, { exit: !isMobilePicker() });
  }
});
calendar.addEventListener('pointerover', (event) => {
  const day = event.target.closest('.chalet-modal-calendar-days button:not(:disabled)');
  previewInput = 'pointer';
  hoveredCheckout = day && activeField === 'checkout' && checkin.value && !checkout.value && day.dataset.date > checkin.value ? day.dataset.date : '';
  updatePreviewCheckout();
});
calendar.addEventListener('pointerleave', () => {
  hoveredCheckout = '';
  updatePreviewCheckout();
});
calendar.addEventListener('focusin', (event) => {
  const day = event.target.closest('.chalet-modal-calendar-days button:not(:disabled)');
  focusedCheckout = day && activeField === 'checkout' && checkin.value && !checkout.value && day.dataset.date > checkin.value ? day.dataset.date : '';
  updatePreviewCheckout();
});
calendar.addEventListener('focusout', () => queueMicrotask(() => {
  if (!calendar.querySelector('.chalet-modal-calendar-days button:focus')) {
    focusedCheckout = '';
    updatePreviewCheckout();
  }
}));
calendar.addEventListener('keydown', (event) => {
  const day = event.target.closest('.chalet-modal-calendar-days button'), steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (event.key === 'Tab' || event.key in steps) {
    previewInput = 'keyboard';
    hoveredCheckout = '';
    updatePreviewCheckout();
  }
  if (!day || !(event.key in steps)) return;
  event.preventDefault(); let target = BookingDates.addDays(day.dataset.date, steps[event.key]); if (target < minimumDate()) target = minimumDate();
  if (!calendar.querySelector(`[data-date="${target}"]`)) {
    if (isMobilePicker()) mobileRenderedMonths = Math.max(mobileRenderedMonths, BookingMobile.monthsNeeded(displayedMonth, BookingDates.fromISO(target)));
    else displayedMonth = monthStart(BookingDates.fromISO(target));
  }
  renderCalendar(); focusDate(target);
});

document.addEventListener('keydown', (event) => {
  if (!serviceBackdrop.hidden) { if (event.key === 'Escape') closeServiceModal(); if (event.key === 'Tab') { event.preventDefault(); serviceClose.focus({ preventScroll: true }); } return; }
  const activeDialog = !calendar.hidden ? calendar : !guestMenu.hidden ? guestMenu : null;
  if (event.key === 'Tab' && activeDialog) {
    const focusables = [...activeDialog.querySelectorAll('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.hidden && element.getClientRects().length);
    if (!focusables.length) return event.preventDefault();
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (event.shiftKey && (document.activeElement === activeDialog || document.activeElement === first || !activeDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === activeDialog || document.activeElement === last || !activeDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  }
  if (event.key === 'Escape' && !calendar.hidden) { closeCalendar(true); return; }
  if (event.key === 'Escape' && !guestMenu.hidden) { closeGuestMenu(true); return; }
});
document.addEventListener('pointerdown', (event) => {
  if (!serviceBackdrop.hidden) return;
  if (!calendar.hidden && !calendar.contains(event.target) && !Object.values(triggers).some((trigger) => trigger.contains(event.target))) closeCalendar();
  if (!guestMenu.hidden && !guestMenu.contains(event.target) && !guestTrigger.contains(event.target)) closeGuestMenu();
});
window.addEventListener('resize', () => { if (!calendar.hidden) renderCalendar(); else positionCalendar(); positionGuests(); });
window.addEventListener('scroll', () => { closeCalendar(false, true); closeGuestMenu(false, true); }, { passive: true });
document.addEventListener('booking:dockchange', () => {
  closeCalendar(false, true);
  closeGuestMenu(false, true);
});
document.addEventListener('booking:mobilepanelchange', (event) => {
  if (event.detail?.open) return;
  closeCalendar(false, true);
  closeGuestMenu(false, true);
});

function getState() { return { checkin: checkin.value, checkout: checkout.value, ...guests }; }
function setState(state) {
  closeCalendar(false, true); closeGuestMenu(false, true);
  guests = Object.fromEntries(Object.entries(BookingGuests.limits).map(([key, minimum]) => [key, Number.isInteger(state[key]) && state[key] >= minimum && state[key] <= BookingGuests.maximum ? state[key] : minimum]));
  ['checkin', 'checkout'].forEach((field) => { resetDate(field); if (BookingSearch.isRealDate(state[field])) setDate(field, state[field]); });
  renderGuestCounts();
}
window.BookingBar = {
  getState, setState,
  setAvailabilityChalet: (key = '') => { availabilityChalet = key; availability = { blocked: new Set(), status: 'loading' }; availabilityRequest++; },
  setSubmitOverride: (handler) => { bookingSubmitOverride = typeof handler === 'function' ? handler : null; },
  clearSubmitOverride: () => { bookingSubmitOverride = null; },
  close: () => { closeCalendar(); closeGuestMenu(); closeServiceModal(); }
};
form.addEventListener('submit', (event) => {
  event.preventDefault(); const state = getState(), error = BookingSearch.validate(state, localToday); message.textContent = error;
  if (error) return openCalendar(!BookingSearch.isRealDate(state.checkin) || state.checkin < localToday ? 'checkin' : 'checkout');
  if (!AvailabilityClient.rangeIsClear(state.checkin, state.checkout, availability.blocked)) { message.textContent = 'O período atravessa uma noite indisponível. Ajuste as datas.'; return openCalendar('checkout'); }
  closeCalendar(); closeGuestMenu();
  if (bookingSubmitOverride) {
    const result = bookingSubmitOverride(state);
    if (result?.error) message.textContent = result.error;
    return;
  }
  if (document.body.classList.contains('search-page')) document.dispatchEvent(new CustomEvent('booking:submit', { detail: state }));
  else {
    const searchPage = window.QuintaSiteConfig?.pages?.search || 'busca.html';
    const url = `${searchPage}?${BookingSearch.serialize(state)}`;
    window.SearchLoading ? SearchLoading.navigate(url) : location.assign(url);
  }
});
})();
