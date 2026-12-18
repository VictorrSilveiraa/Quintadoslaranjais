const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const shell = fs.readFileSync('./js/booking-shell.js', 'utf8');
const controller = fs.readFileSync('./js/booking-controller.js', 'utf8');
const chaletController = fs.readFileSync('./js/chalet-details.js', 'utf8');
const detailsCss = fs.readFileSync('./css/chalet-details.css', 'utf8');

test('calendário da barra reutiliza a composição completa do detalhe do chalé', () => {
  const globalCalendar = shell.match(/<div class=\\"booking-calendar chalet-modal-calendar\\"[\s\S]*?<div class=\\"booking-guest-menu/);
  assert.ok(globalCalendar, 'calendário global deve usar a composição visual compartilhada');
  assert.equal((globalCalendar[0].match(/chalet-modal-calendar-month-panel/g) || []).length, 2);
  assert.match(globalCalendar[0], /chalet-modal-calendar-selection/);
  assert.match(globalCalendar[0], /chalet-modal-calendar-summary/);
  assert.match(globalCalendar[0], /chalet-modal-calendar-clear/);
  assert.match(globalCalendar[0], /chalet-modal-calendar-close/);
});

test('seletor de hóspedes da barra reutiliza linhas, steppers e ação do detalhe', () => {
  const globalGuests = shell.match(/<div class=\\"booking-guest-menu chalet-modal-guest-menu\\"[\s\S]*?<div class=\\"service-modal-backdrop/);
  assert.ok(globalGuests, 'seletor global deve usar a composição visual compartilhada');
  assert.equal((globalGuests[0].match(/chalet-modal-guest-row/g) || []).length, 4);
  assert.equal((globalGuests[0].match(/chalet-modal-guest-stepper/g) || []).length, 4);
  assert.match(globalGuests[0], /chalet-modal-guests-done/);
});

test('controlador global renderiza dois meses e mantém navegação por seleção', () => {
  assert.match(controller, /querySelectorAll\('\.chalet-modal-calendar-month'\)/);
  assert.match(controller, /querySelectorAll\('\.chalet-modal-calendar-days'\)/);
  assert.match(controller, /calendarSelections/);
  assert.match(controller, /stayNights/);
});

test('setas mensais não deixam o foco do ponteiro fechar o calendário antes do clique', () => {
  assert.match(controller, /calendar\.addEventListener\('pointerdown',[\s\S]*?data-month-step[\s\S]*?event\.preventDefault\(\)/);
});

test('diálogos da barra isolam o fundo e contêm a navegação por Tab', () => {
  assert.match(controller, /function setBookingModal/);
  assert.match(controller, /\.inert = true/);
  assert.match(controller, /event\.key === 'Tab'/);
  assert.match(controller, /focusables\[focusables\.length - 1\]/);
});

test('troca de check-in para check-out preserva um foco visível', () => {
  assert.match(controller, /calendarSelectButtons/);
  assert.match(controller, /calendarSelectButtons\.find\(\(button\) => button\.dataset\.field === 'checkout'\)\?\.focus/);
});

test('calendário é centralizado pela barra e registra se abriu acima ou abaixo', () => {
  assert.match(controller, /anchorRect\.left \+ \(anchorRect\.width - width\) \/ 2/);
  assert.match(controller, /positionPopover\(calendar, form, 660\)/);
  assert.match(controller, /popover\.dataset\.placement = placement/);
});

test('calendário e hóspedes compartilham a abertura em gaveta e respeitam movimento reduzido', () => {
  assert.match(controller, /function animatePopoverOpening\(popover\)/);
  assert.match(controller, /popover\.classList\.add\('is-opening'\)/);
  assert.match(controller, /animatePopoverOpening\(calendar\)/);
  assert.match(controller, /animatePopoverOpening\(guestMenu\)/);
  assert.match(detailsCss, /\.booking-calendar\.is-opening[\s\S]*?\.booking-guest-menu\.is-opening/);
  assert.match(controller, /prefers-reduced-motion: reduce/);
  assert.match(controller, /removeEventListener\('animationend', finishPopoverOpening\)/);
});

test('gaveta move painel e sombra juntos a partir da borda correta sem animação duplicada', () => {
  assert.match(controller, /popover\.dataset\.placement = 'fullscreen'/);
  assert.match(controller, /popover\.dataset\.placement = placement/);
  assert.match(detailsCss, /\.chalet-modal-calendar:not\(\.booking-calendar\),\s*\.chalet-modal-guest-menu:not\(\.booking-guest-menu\)/);
  assert.match(detailsCss, /\.booking-calendar\[data-placement="above"\]\.is-opening[\s\S]*?\.booking-guest-menu\[data-placement="above"\]\.is-opening/);
  assert.match(detailsCss, /\.booking-calendar\[data-placement="below"\]\.is-opening[\s\S]*?\.booking-guest-menu\[data-placement="below"\]\.is-opening/);
  assert.match(detailsCss, /\.booking-calendar\[data-placement="fullscreen"\]\.is-opening[\s\S]*?\.booking-guest-menu\[data-placement="fullscreen"\]\.is-opening/);
  assert.match(detailsCss, /@keyframes booking-popover-drawer-above/);
  assert.match(detailsCss, /@keyframes booking-popover-drawer-below/);
  const drawerKeyframes = detailsCss.match(/@keyframes booking-popover-drawer-above[\s\S]*?@keyframes chalet-calendar-slide/)?.[0] || '';
  assert.doesNotMatch(drawerKeyframes, /clip-path/);
  // Só transform e opacity: sombra animada repinta a cada quadro no celular.
  assert.doesNotMatch(drawerKeyframes, /box-shadow/);
});

test('os dois calendários pré-visualizam o check-out pelo cursor e pelo teclado', () => {
  for (const source of [controller, chaletController]) {
    assert.match(source, /previewCheckout/);
    assert.match(source, /pointerover/);
    assert.match(source, /focusin/);
    assert.match(source, /pointerleave/);
    assert.match(source, /BookingDates\.rangeState/);
    assert.match(source, /ArrowLeft/);
  }
});

test('os dois calendários consomem a mesma geometria semanal e as mesmas pontes mensais', () => {
  for (const source of [controller, chaletController]) {
    assert.match(source, /button\.dataset\.calendarMonth/);
    assert.match(source, /BookingDates\.rangeState\([^\n]+button\.dataset\.calendarMonth\)/);
    assert.match(source, /classList\.toggle\('is-segment-start', state\.segmentStart\)/);
    assert.match(source, /classList\.toggle\('is-segment-end', state\.segmentEnd\)/);
    assert.match(source, /classList\.toggle\('has-bridge-before', state\.bridgeBefore > 0\)/);
    assert.match(source, /classList\.toggle\('has-bridge-after', state\.bridgeAfter > 0\)/);
  }
});

test('intervalo provisório reutiliza a mesma faixa e os mesmos círculos do intervalo confirmado', () => {
  assert.match(detailsCss, /\.is-preview-range/);
  assert.match(detailsCss, /\.is-preview-end/);
  assert.doesNotMatch(detailsCss, /--calendar-range-preview/);
});

test('degradês ficam restritos às pontes entre os limites dos meses', () => {
  assert.match(detailsCss, /\.has-bridge-before::after/);
  assert.match(detailsCss, /\.has-bridge-after::after/);
  assert.doesNotMatch(detailsCss, /button\.is-range-end\.has-range::after/);
});

test('mudança da prévia elimina transições para quem prefere movimento reduzido', () => {
  assert.match(detailsCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.chalet-modal-calendar-days button[\s\S]*?transition:\s*none/);
});

test('faixas seguem a geometria semanal neutra das referências', () => {
  assert.match(detailsCss, /--calendar-range:\s*rgba\(77,53,40,\.14\)/);
  assert.match(detailsCss, /\.is-segment-start::before/);
  assert.match(detailsCss, /\.is-segment-end::before/);
  assert.match(detailsCss, /\.has-bridge-before::after/);
  assert.match(detailsCss, /\.has-bridge-after::after/);
  assert.match(detailsCss, /background:\s*var\(--color-primary\)/);
  assert.doesNotMatch(detailsCss, /content:\s*"Dia de check-in"/);
});
