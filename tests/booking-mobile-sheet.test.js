const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const shell = fs.readFileSync('./js/booking-shell.js', 'utf8');
const controller = fs.readFileSync('./js/booking-controller.js', 'utf8');
const detailsCss = fs.readFileSync('./css/chalet-details.css', 'utf8');
const styles = fs.readFileSync('./css/styles.css', 'utf8');
const index = fs.readFileSync('./index.html', 'utf8');
const search = fs.readFileSync('./busca.html', 'utf8');
const server = fs.readFileSync('./serve-lan.cjs', 'utf8');

test('os seletores globais possuem handle, região rolável e ações fora da rolagem', () => {
  assert.equal((shell.match(/booking-sheet-handle/g) || []).length, 2);
  assert.match(shell, /booking-calendar-scroll[\s\S]*?chalet-modal-calendar-months[\s\S]*?booking-calendar-load-more[\s\S]*?booking-sheet-footer/);
  assert.match(shell, /booking-guest-scroll[\s\S]*?chalet-modal-guest-row[\s\S]*?booking-guest-sheet-footer/);
});

test('o modelo mobile carrega antes do controlador nas páginas com barra de reserva', () => {
  for (const html of [index, search]) {
    assert.ok(html.indexOf('js/booking-mobile-model.js') > -1);
    assert.ok(html.indexOf('js/booking-mobile-model.js') < html.indexOf('js/booking-controller.js'));
  }
  assert.equal(require('../serve-lan.cjs').isPublicPath('js/booking-mobile-model.js'), true);
});

test('o controlador pagina meses e compartilha o gesto de fechar entre os dois sheets', () => {
  assert.match(controller, /function renderMobileCalendar/);
  assert.match(controller, /BookingMobile\.nextMonthCount/);
  assert.match(controller, /booking-calendar-load-more/);
  assert.match(controller, /function setupSheetGesture/);
  assert.match(controller, /function animateSheetClosing/);
  assert.match(controller, /setupSheetGesture\(calendar/);
  assert.match(controller, /setupSheetGesture\(guestMenu/);
});

test('abrir o calendário por toque não força foco em um dia e não desloca a página', () => {
  assert.match(controller, /activateField\(field,\s*!isMobilePicker\(\)\)/);
  assert.match(controller, /if \(isMobilePicker\(\)\) calendar\.focus\(\{ preventScroll: true \}\)/);
});

test('o bottom sheet mobile preserva o popover desktop e separa cabeçalho, rolagem e rodapé', () => {
  assert.match(detailsCss, /\.chalet-modal-calendar \{ width: min\(660px,/);
  assert.match(detailsCss, /@media \(max-width: 700px\)[\s\S]*?\.booking-calendar\s*\{[^}]*bottom:\s*0 !important;[^}]*border-radius:\s*22px 22px 0 0;/);
  assert.match(detailsCss, /\.booking-calendar-scroll\s*\{[^}]*overflow-y:\s*auto;/);
  assert.match(detailsCss, /\.booking-calendar-load-more\s*\{[^}]*display:\s*flex;/);
  assert.match(detailsCss, /\.booking-sheet-footer\s*\{[^}]*padding-bottom:\s*max\([^;]*env\(safe-area-inset-bottom\)/);
  assert.match(detailsCss, /\.booking-calendar \.chalet-modal-calendar-navigation\s*\{[^}]*display:\s*none;/);
});

test('resumos detalhados não mudam a barra mobile para uma grade de três linhas', () => {
  assert.doesNotMatch(styles, /@media \(max-width: 450px\)[\s\S]*?\.booking-bar\.has-pet-details \.booking-field--guests\s*\{[^}]*grid-column:\s*1 \/ -1/);
  assert.match(styles, /@media \(max-width: 600px\)[\s\S]*?\.hero \.booking-bar\s*\{[^}]*height:\s*auto;/);
  assert.match(styles, /@media \(max-width: 600px\)[\s\S]*?\.booking-bar\.has-guest-details \.guest-value\s*\{[^}]*flex-wrap:\s*wrap;/);
});
