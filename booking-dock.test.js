const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const shell = fs.readFileSync('./booking-shell.js', 'utf8');
const controller = fs.readFileSync('./booking-controller.js', 'utf8');
const script = fs.readFileSync('./script.js', 'utf8');
const css = fs.readFileSync('./styles.css', 'utf8');

test('a folha de destaques possui encaixe antes das tags e marcador na posição original', () => {
  assert.match(html, /<section class="highlights"[^>]*>\s*<div class="booking-dock" data-booking-dock aria-hidden="true"><\/div>/);
  assert.match(html, /<span class="booking-dock-sentinel" aria-hidden="true"><\/span>[\s\S]*?<div data-booking-form><\/div>/);
});

test('o mesmo formulário oferece um resumo móvel sem duplicar estado ou ids', () => {
  assert.equal((shell.match(/<form class=\\"booking-bar\\"/g) || []).length, 1);
  assert.match(shell, /booking-dock-mobile-toggle/);
  assert.match(shell, /booking-dock-mobile-dates/);
  assert.match(shell, /booking-dock-mobile-guests/);
  assert.match(shell, /slot\.replaceChildren\(template\.content\)/);
  assert.doesNotMatch(shell, /slot\.replaceWith\(template\.content\)/);
  assert.doesNotMatch(shell, /booking-bar-clone|booking-form-clone/);
});

test('a rolagem interpola a barra real até a geometria do encaixe', () => {
  assert.match(script, /const bookingDock = document\.querySelector\('\[data-booking-dock\]'\)/);
  assert.match(script, /const bookingHome = document\.querySelector\('\[data-booking-form\]'\)/);
  assert.match(script, /const bookingSentinel = document\.querySelector\('\.booking-dock-sentinel'\)/);
  assert.match(script, /let bookingPhase = 'home'/);
  assert.match(script, /function setBookingPhase\(nextPhase\)/);
  assert.match(script, /bookingDock\.append\(bookingForm\)/);
  assert.match(script, /bookingHome\.append\(bookingForm\)/);
  assert.match(script, /getHandoffScroll/);
  assert.match(script, /getMorphProgress/);
  assert.match(script, /interpolateBookingMetrics/);
  assert.match(script, /--booking-morph-progress/);
  assert.match(script, /--booking-morph-width/);
  assert.match(script, /--booking-morph-height/);
  assert.match(script, /--booking-summary-progress/);
  assert.match(script, /booking-is-morphing/);
  assert.match(script, /document\.body\.append\(bookingForm\)/);
  assert.match(script, /--booking-morph-top/);
  assert.match(script, /const dismissPoint = highlights\.offsetTop \+ dockInset - headerHeight/);
  assert.match(script, /nextPhase === 'dock'/);
  assert.match(script, /nextPhase === 'past'/);
  assert.match(script, /new CustomEvent\('booking:dockchange', \{ detail: \{ docked: true \} \}\)/);
});

test('durante a transformação a barra fica acima da folha sem escalar o conteúdo', () => {
  assert.match(css, /\.home-page\.booking-is-morphing > \.booking-bar\s*\{[^}]*position:\s*fixed;[^}]*z-index:\s*15;[^}]*top:\s*var\(--booking-morph-top\);/);
  assert.doesNotMatch(css, /\.home-page\.booking-is-morphing > \.booking-bar\s*\{[^}]*scale/);
});

test('encaixe reserva antecipadamente a geometria final e mantém a barra dentro da folha', () => {
  assert.match(css, /\.booking-dock\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*1;[^}]*height:\s*var\(--booking-dock-height\);[^}]*padding:\s*var\(--booking-dock-top-space\)[^;]*var\(--booking-dock-bottom-space\);/);
  assert.match(css, /\.booking-dock\.is-active\s*\{[^}]*pointer-events:\s*auto;/);
  assert.match(css, /\.booking-dock \.booking-bar\s*\{[^}]*position:\s*relative;[^}]*min-height:\s*72px;/);
  assert.match(css, /--booking-morph-width/);
  assert.match(css, /--booking-morph-height/);
  assert.match(css, /\.booking-dock\.is-leaving \.booking-bar/);
  assert.doesNotMatch(css, /\.booking-dock\s*\{[^}]*position:\s*fixed;/);
  assert.match(css, /\.home-page\.booking-is-docked \.button-header\s*\{[^}]*opacity:\s*0;[^}]*pointer-events:\s*none;/);
  assert.match(css, /\.booking-calendar, \.booking-guest-menu \{ z-index: 30; \}/);
});

test('ao tocar o cabeçalho a barra se dissolve, fecha o espaço e retorna à hero', () => {
  assert.match(script, /bookingDock\.classList\.add\('is-leaving'\)/);
  assert.match(script, /bookingDock\.classList\.remove\('is-active', 'is-leaving'\)/);
  assert.match(script, /bookingHome\.append\(bookingForm\)[\s\S]*?booking-is-docked/);
  assert.match(script, /setTimeout\([\s\S]*?bookingDockExitDuration/);
  assert.match(script, /nextPhase === 'past'[\s\S]*?bookingDock\.classList\.add\('is-collapsed'\)/);
});

test('no celular o encaixe usa o resumo compacto e pode ser expandido', () => {
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.booking-dock\s*\{[^}]*--booking-dock-top-space:/);
  assert.match(css, /\.booking-is-docked \.booking-dock-mobile-toggle\s*\{[^}]*display:\s*flex;/);
  assert.match(css, /\.booking-is-morphing \.booking-bar::after\s*\{[^}]*inset:\s*0;[^}]*background:\s*rgba\(250,249,246,var\(--booking-summary-cover-progress\)\);/);
  assert.match(css, /\.booking-is-morphing \.booking-dock-mobile-toggle\s*\{[^}]*top:\s*0;[^}]*bottom:\s*0;/);
  assert.match(css, /\.booking-is-morphing \.booking-dock-mobile-toggle > \.booking-dock-mobile-copy,[\s\S]*?opacity:\s*var\(--booking-summary-progress\);/);
  assert.match(css, /\.booking-is-morphing \.booking-field\s*\{[^}]*opacity:\s*calc\(1 - var\(--booking-summary-progress\)\);/);
  assert.match(css, /\.booking-dock:not\(\.is-mobile-expanded\) \.booking-field\s*\{[^}]*display:\s*none;/);
  assert.match(css, /\.booking-dock\.is-mobile-expanded \.booking-bar/);
  assert.doesNotMatch(css, /body\.booking-is-docked main\s*\{[^}]*padding-bottom:/);
  assert.match(controller, /function setMobileDockExpanded\(expanded/);
  assert.match(controller, /mobileDockToggle\.addEventListener\('click'/);
  assert.match(controller, /event\.key === 'Escape'[\s\S]*?setMobileDockExpanded\(false/);
});

test('resumos acompanham datas e hóspedes e a troca fecha painéis abertos', () => {
  assert.match(controller, /function updateMobileDockSummary\(\)/);
  assert.match(controller, /mobileDockDates\.textContent/);
  assert.match(controller, /mobileDockGuests\.textContent = summary\.text/);
  assert.match(controller, /document\.addEventListener\('booking:dockchange'/);
  assert.match(controller, /closeCalendar\(\);\s*closeGuestMenu\(\);/);
});

test('movimento reduzido preserva a troca sem deslocamentos', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.booking-dock[\s\S]*?transition:\s*none/);
  assert.match(script, /if \(!prefersReducedMotion\)[\s\S]*?--hero-curtain-shade/);
});
