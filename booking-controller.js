(() => {
const bookingForm = document.querySelector('.booking-bar');
const checkin = bookingForm.elements.checkin;
const checkout = bookingForm.elements.checkout;
const bookingMessage = bookingForm.querySelector('.booking-message');
const dateTriggers = {
  checkin: bookingForm.querySelector('[data-date-field="checkin"]'),
  checkout: bookingForm.querySelector('[data-date-field="checkout"]'),
};
const calendar = document.querySelector('#booking-calendar');
const calendarCaption = calendar.querySelector('.calendar-caption');
const calendarMonth = calendar.querySelector('.calendar-month');
const calendarDays = calendar.querySelector('.calendar-days');
const calendarHint = calendar.querySelector('.calendar-hint');
const calendarClear = calendar.querySelector('.calendar-clear');
const previousMonthButton = calendar.querySelector('[data-month-step="-1"]');
const guestTrigger = bookingForm.querySelector('.guest-trigger');
const guestPopover = document.querySelector('#booking-guests-menu');
const guestRows = Array.from(guestPopover.querySelectorAll('.guest-row'));
const serviceAnimalLink = guestPopover.querySelector('.service-animal-link');
const serviceModalBackdrop = document.querySelector('.service-modal-backdrop');
const serviceModalClose = serviceModalBackdrop.querySelector('.service-modal-close');
let serviceModalOpener = serviceAnimalLink;
const today = new Date();
const localToday = BookingDates.toISO(today);
const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
let activeDateField = null;
let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let calendarSlide = null;
let guestCounts = { adults: 1, children: 0, babies: 0, pets: 0 };
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const minimumDate = () => activeDateField === 'checkout'
  ? (checkin.value ? BookingDates.addDays(checkin.value, 1) : BookingDates.addDays(localToday, 1))
  : localToday;

function resetDateField(field) {
  bookingForm.elements[field].value = '';
  const trigger = dateTriggers[field];
  trigger.querySelector('.date-value').textContent = 'Selecionar a data';
  trigger.setAttribute('aria-label', `Selecionar data de ${field === 'checkin' ? 'check-in' : 'check-out'}`);
  trigger.classList.remove('has-value');
}

function positionBookingPopover(popover, field, preferredWidth) {
  const fieldRect = field.getBoundingClientRect();
  const barRect = bookingForm.getBoundingClientRect();
  const gap = 12;
  const width = Math.min(preferredWidth, window.innerWidth - gap * 2);
  popover.style.width = `${width}px`;
  const height = popover.offsetHeight;
  const centeredLeft = fieldRect.left + (fieldRect.width - width) / 2;
  const left = Math.max(gap, Math.min(centeredLeft, window.innerWidth - width - gap));
  const spaceAbove = barRect.top - gap;
  const spaceBelow = window.innerHeight - barRect.bottom - gap;
  const top = spaceAbove >= height
    ? barRect.top - height - gap
    : spaceBelow >= height
      ? barRect.bottom + gap
      : spaceAbove >= spaceBelow
        ? Math.max(gap, barRect.top - height - gap)
        : Math.min(window.innerHeight - height - gap, barRect.bottom + gap);
  popover.style.left = `${left}px`;
  popover.style.top = `${Math.max(gap, top)}px`;
}

function positionCalendar() {
  if (calendar.hidden || !activeDateField) return;
  positionBookingPopover(calendar, dateTriggers[activeDateField].closest('.booking-field'), 328);
}

function positionGuestPopover() {
  if (!guestPopover.hidden) positionBookingPopover(guestPopover, guestTrigger.closest('.booking-field'), 360);
}

function renderCalendar() {
  const minimum = minimumDate();
  const minimumMonth = BookingDates.fromISO(minimum);
  const currentMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), 1);
  previousMonthButton.disabled = currentMonth <= new Date(minimumMonth.getFullYear(), minimumMonth.getMonth(), 1);
  calendarMonth.textContent = monthFormatter.format(displayedMonth);
  calendarHint.textContent = activeDateField === 'checkout' && checkin.value
    ? `Saída a partir de ${BookingDates.shortDate(minimum)}.`
    : 'Selecione uma data para continuar.';
  calendarClear.disabled = !checkin.value && !checkout.value;

  const days = document.createDocumentFragment();
  for (const day of BookingDates.monthGrid(displayedMonth.getFullYear(), displayedMonth.getMonth())) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'calendar-day';
    button.dataset.date = day.iso;
    const number = document.createElement('span');
    number.className = 'calendar-day-number';
    number.textContent = day.day;
    button.append(number);
    const dateLabel = fullDateFormatter.format(BookingDates.fromISO(day.iso));
    button.setAttribute('aria-label', day.iso === checkin.value ? `${dateLabel}, check-in` : day.iso === checkout.value ? `${dateLabel}, check-out` : dateLabel);
    button.disabled = day.iso < minimum;
    if (!day.inMonth) button.classList.add('is-outside');
    if (day.iso === localToday) button.setAttribute('aria-current', 'date');
    if (day.iso === checkin.value || day.iso === checkout.value) {
      button.classList.add('is-selected');
      button.setAttribute('aria-pressed', 'true');
    }
    if (checkin.value && checkout.value) {
      if (day.iso === checkin.value) button.classList.add('is-range-start');
      if (day.iso === checkout.value) button.classList.add('is-range-end');
      if (day.iso > checkin.value && day.iso < checkout.value) button.classList.add('is-in-range');
    }
    days.append(button);
  }
  calendarDays.replaceChildren(days);
  positionCalendar();
}

function closeCalendar(returnFocus = false) {
  if (!activeDateField) return;
  calendarSlide?.cancel();
  calendarSlide = null;
  const trigger = dateTriggers[activeDateField];
  trigger.setAttribute('aria-expanded', 'false');
  calendar.hidden = true;
  activeDateField = null;
  if (returnFocus) trigger.focus({ preventScroll: true });
}

function openCalendar(field) {
  closeGuestPopover();
  if (activeDateField === field) {
    closeCalendar(true);
    return;
  }
  const previousRect = activeDateField && !calendar.hidden ? calendar.getBoundingClientRect() : null;
  calendarSlide?.cancel();
  calendarSlide = null;
  if (activeDateField) dateTriggers[activeDateField].setAttribute('aria-expanded', 'false');
  activeDateField = field;
  const selected = bookingForm.elements[field].value;
  const startingDate = selected || (field === 'checkout' && checkin.value ? BookingDates.addDays(checkin.value, 1) : minimumDate());
  const date = BookingDates.fromISO(startingDate);
  displayedMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  dateTriggers[field].setAttribute('aria-expanded', 'true');
  calendar.setAttribute('aria-label', `Selecionar data de ${field === 'checkin' ? 'check-in' : 'check-out'}`);
  calendarCaption.textContent = field === 'checkin' ? 'ESCOLHA O CHECK-IN' : 'ESCOLHA O CHECK-OUT';
  calendar.hidden = false;
  renderCalendar();
  if (previousRect && !prefersReducedMotion && typeof calendar.animate === 'function') {
    const nextRect = calendar.getBoundingClientRect();
    const distanceX = previousRect.left - nextRect.left;
    const distanceY = previousRect.top - nextRect.top;
    if (Math.abs(distanceX) > 1) {
      const slide = calendar.animate(
        [{ transform: `translate(${distanceX}px, ${distanceY}px)` }, { transform: 'translate(0, 0)' }],
        { duration: 460, easing: 'cubic-bezier(.22, 1, .36, 1)' },
      );
      calendarSlide = slide;
      slide.addEventListener('finish', () => { if (calendarSlide === slide) calendarSlide = null; }, { once: true });
    } else {
      calendarDays.animate(
        [{ transform: 'translateX(18px)', opacity: .45 }, { transform: 'translateX(0)', opacity: 1 }],
        { duration: 320, easing: 'cubic-bezier(.22, 1, .36, 1)' },
      );
    }
  }
  const preferredDay = calendarDays.querySelector(`[data-date="${startingDate}"]`);
  (preferredDay && !preferredDay.disabled ? preferredDay : calendarDays.querySelector('.calendar-day:not(:disabled)'))?.focus({ preventScroll: true });
}

for (const [field, trigger] of Object.entries(dateTriggers)) {
  trigger.addEventListener('click', () => openCalendar(field));
}

function closeGuestPopover(returnFocus = false) {
  if (guestPopover.hidden) return;
  guestPopover.hidden = true;
  guestTrigger.setAttribute('aria-expanded', 'false');
  if (returnFocus) guestTrigger.focus({ preventScroll: true });
}

function renderGuestCounts() {
  const summary = BookingGuests.summarize(guestCounts);
  const parts = summary.text.split(', ');
  const summaryNodes = parts.map((part, index) => {
    const item = document.createElement('span');
    item.className = 'guest-summary-part';
    item.textContent = index < parts.length - 1 ? `${part},` : part;
    return item;
  });
  guestTrigger.querySelector('.guest-value').replaceChildren(...summaryNodes);
  guestTrigger.setAttribute('aria-label', `Hóspedes: ${summary.text}`);
  bookingForm.elements.namedItem('guests').value = summary.guestTotal;
  bookingForm.classList.toggle('has-guest-details', summary.hasDetails);
  bookingForm.classList.toggle('has-pet-details', guestCounts.pets > 0);

  for (const row of guestRows) {
    const type = row.dataset.guestType;
    const count = guestCounts[type];
    bookingForm.elements.namedItem(type).value = count;
    row.querySelector('output').value = count;
    row.querySelector('[data-step="-1"]').disabled = count <= BookingGuests.limits[type];
    row.querySelector('[data-step="1"]').disabled = count >= BookingGuests.maximum;
  }
  positionGuestPopover();
}

function openGuestPopover() {
  if (!guestPopover.hidden) {
    closeGuestPopover(true);
    return;
  }
  closeCalendar();
  guestPopover.hidden = false;
  guestTrigger.setAttribute('aria-expanded', 'true');
  positionGuestPopover();
  guestPopover.focus({ preventScroll: true });
}

guestTrigger.addEventListener('click', openGuestPopover);
guestPopover.addEventListener('click', (event) => {
  if (event.target.closest('.service-animal-link')) {
    openServiceModal();
    return;
  }
  if (event.target.closest('.guest-done')) {
    closeGuestPopover(true);
    return;
  }
  const stepButton = event.target.closest('[data-step]');
  if (!stepButton) return;
  const type = stepButton.closest('.guest-row').dataset.guestType;
  guestCounts = BookingGuests.changeCount(guestCounts, type, Number(stepButton.dataset.step));
  bookingMessage.textContent = '';
  renderGuestCounts();
  if (stepButton.disabled) stepButton.closest('.guest-stepper').querySelector(`[data-step="${-Number(stepButton.dataset.step)}"]`).focus({ preventScroll: true });
});
guestPopover.addEventListener('focusout', (event) => {
  if (serviceModalBackdrop.hidden && !guestPopover.contains(event.relatedTarget) && event.relatedTarget !== guestTrigger) closeGuestPopover();
});

function openServiceModal(opener = serviceAnimalLink) {
  serviceModalOpener = opener;
  serviceModalBackdrop.hidden = false;
  document.body.classList.add('has-service-modal');
  const chaletBackdrop = document.querySelector('.chalet-modal-backdrop');
  if (chaletBackdrop && !chaletBackdrop.hidden) chaletBackdrop.inert = true;
  serviceModalClose.focus({ preventScroll: true });
}

function closeServiceModal() {
  if (serviceModalBackdrop.hidden) return;
  serviceModalBackdrop.hidden = true;
  document.body.classList.remove('has-service-modal');
  const chaletBackdrop = document.querySelector('.chalet-modal-backdrop');
  if (chaletBackdrop) chaletBackdrop.inert = false;
  (serviceModalOpener?.isConnected ? serviceModalOpener : guestTrigger).focus({ preventScroll: true });
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('.chalet-modal-guest-menu .service-animal-link');
  if (link) openServiceModal(link);
});
serviceModalClose.addEventListener('click', closeServiceModal);
serviceModalBackdrop.addEventListener('click', (event) => {
  if (event.target === serviceModalBackdrop) closeServiceModal();
});
renderGuestCounts();

calendar.addEventListener('click', (event) => {
  if (event.target.closest('.calendar-close')) {
    closeCalendar(true);
    return;
  }
  if (event.target.closest('.calendar-clear')) {
    resetDateField('checkin');
    resetDateField('checkout');
    bookingMessage.textContent = '';
    closeCalendar();
    openCalendar('checkin');
    return;
  }
  const monthButton = event.target.closest('[data-month-step]');
  if (monthButton) {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + Number(monthButton.dataset.monthStep), 1);
    renderCalendar();
    return;
  }
  const dayButton = event.target.closest('.calendar-day:not(:disabled)');
  if (!dayButton || !activeDateField) return;

  const chosenDate = dayButton.dataset.date;
  const field = activeDateField;
  bookingForm.elements[field].value = chosenDate;
  const formattedDate = BookingDates.shortDate(chosenDate);
  dateTriggers[field].querySelector('.date-value').textContent = formattedDate;
  dateTriggers[field].setAttribute('aria-label', `${field === 'checkin' ? 'Check-in' : 'Check-out'}: ${formattedDate}`);
  dateTriggers[field].classList.add('has-value');
  bookingMessage.textContent = '';

  if (field === 'checkin') {
    if (checkout.value && !BookingDates.isCheckoutValid(checkin.value, checkout.value)) {
      resetDateField('checkout');
    }
    openCalendar('checkout');
  } else {
    closeCalendar(true);
  }
});

calendarDays.addEventListener('keydown', (event) => {
  const focusedDay = event.target.closest('.calendar-day');
  if (!focusedDay) return;
  const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (!(event.key in steps)) return;
  event.preventDefault();
  const nextDate = BookingDates.addDays(focusedDay.dataset.date, steps[event.key]);
  const targetDate = nextDate < minimumDate() ? minimumDate() : nextDate;
  const date = BookingDates.fromISO(targetDate);
  displayedMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  renderCalendar();
  calendarDays.querySelector(`[data-date="${targetDate}"]`)?.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
  if (!serviceModalBackdrop.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeServiceModal();
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      event.stopImmediatePropagation();
      serviceModalClose.focus({ preventScroll: true });
    }
    return;
  }
  if (event.key === 'Escape' && !calendar.hidden) closeCalendar(true);
  if (event.key === 'Escape' && !guestPopover.hidden) closeGuestPopover(true);
});
document.addEventListener('pointerdown', (event) => {
  if (!serviceModalBackdrop.hidden) return;
  if (!calendar.hidden && !calendar.contains(event.target) && !Object.values(dateTriggers).some((trigger) => trigger.contains(event.target))) closeCalendar();
  if (!guestPopover.hidden && !guestPopover.contains(event.target) && !guestTrigger.contains(event.target)) closeGuestPopover();
});
window.addEventListener('resize', () => { positionCalendar(); positionGuestPopover(); });
window.addEventListener('scroll', () => { closeCalendar(); closeGuestPopover(); }, { passive: true });

function getState() {
  return { checkin: checkin.value, checkout: checkout.value, ...guestCounts };
}
function setState(state) {
  closeCalendar(); closeGuestPopover();
  guestCounts = Object.fromEntries(Object.entries(BookingGuests.limits).map(([key, minimum]) => [key,
    Number.isInteger(state[key]) && state[key] >= minimum && state[key] <= BookingGuests.maximum ? state[key] : minimum]));
  for (const field of ['checkin', 'checkout']) {
    resetDateField(field);
    if (BookingSearch.isRealDate(state[field])) {
      bookingForm.elements[field].value = state[field];
      dateTriggers[field].querySelector('.date-value').textContent = BookingDates.shortDate(state[field]);
      dateTriggers[field].setAttribute('aria-label', `${field === 'checkin' ? 'Check-in' : 'Check-out'}: ${BookingDates.shortDate(state[field])}`);
      dateTriggers[field].classList.add('has-value');
    }
  }
  renderGuestCounts();
}
window.BookingBar = { getState, setState, close: () => { closeCalendar(); closeGuestPopover(); closeServiceModal(); } };
bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const state = getState();
  const error = BookingSearch.validate(state, BookingDates.toISO(new Date()));
  bookingMessage.textContent = error;
  if (error) {
    openCalendar(!BookingSearch.isRealDate(state.checkin) || state.checkin < BookingDates.toISO(new Date()) ? 'checkin' : 'checkout');
    return;
  }
  closeCalendar(); closeGuestPopover();
  if (document.body.classList.contains('search-page')) {
    document.dispatchEvent(new CustomEvent('booking:submit', { detail: state }));
  } else window.location.assign(`busca.html?${BookingSearch.serialize(state)}`);
});
})();
