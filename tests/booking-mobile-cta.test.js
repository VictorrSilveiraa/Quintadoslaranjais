const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const shell = fs.readFileSync('./js/booking-shell.js', 'utf8');
const controller = fs.readFileSync('./js/booking-controller.js', 'utf8');
const experience = fs.existsSync('./js/booking-mobile-experience.js')
  ? fs.readFileSync('./js/booking-mobile-experience.js', 'utf8')
  : '';
const script = fs.readFileSync('./js/script.js', 'utf8');
const css = fs.readFileSync('./css/styles.css', 'utf8');

test('a home oferece um CTA flutuante e um painel inferior acessível exclusivos do mobile', () => {
  assert.match(html, /class="booking-mobile-fab"[^>]*aria-label="Abrir opções de reserva"[^>]*aria-controls="booking-mobile-panel"/);
  assert.match(html, /class="booking-mobile-backdrop"[^>]*hidden/);
  assert.match(html, /id="booking-mobile-panel"[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(html, /data-booking-mobile-panel-slot/);
  assert.match(html, /class="booking-mobile-panel-close"[^>]*aria-label="Fechar painel de reserva"/);
  assert.match(html, /js\/booking-mobile-experience\.js/);
});

test('o mobile reutiliza o formulário real sem manter o antigo resumo encaixado', () => {
  assert.equal((shell.match(/<form class=\\"booking-bar\\"/g) || []).length, 1);
  assert.doesNotMatch(shell, /booking-dock-mobile-toggle|booking-dock-mobile-summary/);
  assert.doesNotMatch(controller, /setMobileDockExpanded|mobileDockToggle/);
  assert.match(experience, /panelSlot\.append\(bookingForm\)/);
  assert.match(experience, /bookingHome\.append\(bookingForm\)/);
  assert.match(experience, /submitButton\.textContent = 'BUSCAR DISPONIBILIDADE'/);
  assert.match(experience, /submitButton\.textContent = defaultSubmitLabel/);
});

test('o CTA aparece depois da barra original e o morph mobile fica desativado', () => {
  assert.match(experience, /const mobileQuery = window\.matchMedia\('\(max-width: 600px\)'\)/);
  assert.match(experience, /const floatingThreshold = \(\) => Math\.max\(1, highlights\.offsetTop - bookingSentinel\.offsetTop\)/);
  assert.match(experience, /window\.scrollY >= floatingThreshold\(\)/);
  assert.match(experience, /floatingButton\.classList\.toggle\('is-visible', visible\)/);
  assert.match(script, /const isMobileBookingViewport = \(\) => window\.matchMedia\('\(max-width: 600px\)'\)\.matches/);
  assert.match(script, /const isMobile = isMobileBookingViewport\(\);[\s\S]*?if \(isMobile\) \{[\s\S]*?document\.body\.classList\.remove\('booking-is-morphing', 'booking-is-docked'\);[\s\S]*?return;/);
});

test('a barra da hero no mobile mantém os textos das datas e hóspedes alinhados', () => {
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.home-page \.hero \.booking-bar\s*\{[^}]*width:\s*min\(365px, calc\(100% - 8px\)\)[^}]*padding:\s*14px 12px/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.home-page \.hero \.booking-field--checkout\s*\{[^}]*padding-left:\s*0/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.home-page \.hero \.booking-field--guests\s*\{[^}]*align-self:\s*stretch/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.home-page \.hero \.booking-field--guests\s*\{[^}]*padding-right:\s*10px/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.home-page \.hero \.booking-field--guests\s*\{[^}]*padding-left:\s*0/);
});

test('o painel preserva rolagem, foco e fecha sem conflitar com os seletores internos', () => {
  assert.match(experience, /lockedScrollY = window\.scrollY/);
  assert.match(experience, /document\.body\.style\.top = `-\$\{lockedScrollY\}px`/);
  assert.match(experience, /document\.documentElement\.style\.scrollBehavior = 'auto'/);
  assert.match(experience, /window\.scrollTo\(0, lockedScrollY\)/);
  assert.match(experience, /document\.documentElement\.style\.scrollBehavior = previousScrollBehavior/);
  assert.match(experience, /new CustomEvent\('booking:mobilepanelchange', \{ detail: \{ open: false \} \}\)/);
  assert.match(experience, /if \(event\.key === 'Escape'/);
  assert.match(experience, /if \(event\.key === 'Tab'/);
  assert.match(experience, /calendar\.hidden && guestMenu\.hidden && serviceBackdrop\.hidden/);
  assert.match(controller, /document\.addEventListener\('booking:mobilepanelchange'/);
});

test('o visual mobile separa CTA, backdrop e painel sem alterar o dock desktop', () => {
  assert.match(css, /\.booking-mobile-fab,\s*\.booking-mobile-backdrop\s*\{[^}]*display:\s*none;/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.booking-dock\s*\{[^}]*display:\s*none;/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.booking-mobile-fab\s*\{[^}]*position:\s*fixed;[^}]*bottom:\s*max\([^;]*env\(safe-area-inset-bottom\)/);
  assert.match(css, /\.booking-mobile-fab\.is-visible\s*\{[^}]*opacity:\s*1;[^}]*pointer-events:\s*auto/);
  assert.match(css, /\.booking-mobile-panel\s*\{[^}]*position:\s*absolute;[^}]*bottom:\s*0;/);
  assert.match(css, /\.booking-mobile-backdrop\.is-open \.booking-mobile-panel\s*\{[^}]*transform:\s*translate3d\(0,0,0\)/);
  assert.match(css, /\.booking-mobile-panel-header\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*minmax\(0,1fr\) 40px;/);
  assert.match(css, /\.booking-mobile-panel-header h2\s*\{[^}]*font:\s*200 [^;]*var\(--font-display\);/);
  assert.match(css, /\.booking-mobile-panel-close\s*\{[^}]*position:\s*static;/);
  assert.match(css, /\.booking-mobile-panel \.booking-field\s*\{[^}]*border:\s*1px solid var\(--color-line\);[^}]*background:\s*var\(--color-white\);/);
  assert.doesNotMatch(html, /PLANEJE SUA ESTADIA/);
  assert.match(css, /\.booking-mobile-panel \.booking-bar\s*\{[^}]*position:\s*static;[^}]*grid-template-columns:\s*1fr 1fr/);
  assert.match(css, /@media \(min-width: 601px\)[\s\S]*?\.booking-dock \.booking-bar/);
});

test('o CTA flutuante permanece centralizado em todos os estados da animação', () => {
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.booking-mobile-fab\s*\{[^}]*left:\s*50%;[^}]*right:\s*auto;[^}]*translate3d\(-50%,14px,0\)/);
  assert.match(css, /\.booking-mobile-fab\.is-visible\s*\{[^}]*transform:\s*translate3d\(-50%,0,0\)/);
  assert.match(css, /\.booking-mobile-fab:active\s*\{[^}]*transform:\s*translate3d\(-50%,1px,0\)/);
});

test('o CTA flutuante não aparece sobre o menu mobile aberto ou em fechamento', () => {
  assert.match(css, /body\.menu-is-open\s+\.booking-mobile-fab\s*\{[^}]*opacity:\s*0;[^}]*pointer-events:\s*none;/);
});


test('o detalhe do chalé abre o mesmo painel mobile da home e conserva o Airbnb do chalé', () => {
  const mobileExperience = fs.readFileSync('./js/booking-mobile-experience.js', 'utf8');
  const controller = fs.readFileSync('./js/booking-controller.js', 'utf8');
  const details = fs.readFileSync('./js/chalet-details.js', 'utf8');
  const detailsCss = fs.readFileSync('./css/chalet-details.css', 'utf8');
  const styles = fs.readFileSync('./css/styles.css', 'utf8');

  assert.match(mobileExperience, /function openForChalet\(/);
  assert.match(mobileExperience, /BookingBar\.setSubmitOverride/);
  assert.match(controller, /setSubmitOverride/);
  assert.match(controller, /bookingSubmitOverride\(state\)/);
  assert.match(details, /BookingMobileExperience\?\.openForChalet/);
  assert.match(details, /reserveFromMobileBooking/);
  assert.match(styles, /body\.has-chalet-modal \.booking-mobile-backdrop\s*\{[^}]*z-index:\s*80;/);
  assert.match(detailsCss, /body\.has-booking-mobile-panel \.chalet-modal-mobile-availability\s*\{ display: none; \}/);
});

test('a abertura do painel compartilhado confirma a transição para impedir o calendário legado do detalhe', () => {
  const mobileExperience = fs.readFileSync('./js/booking-mobile-experience.js', 'utf8');
  const details = fs.readFileSync('./js/chalet-details.js', 'utf8');

  assert.match(mobileExperience, /function openPanel\(\)[\s\S]*?requestAnimationFrame\(\(\) => \{[\s\S]*?\}\);\s*return true;\s*\}/);
  assert.match(details, /if \(window\.matchMedia\('\(max-width: 600px\)'\)\.matches && window\.BookingMobileExperience\?\.openForChalet\?\.\([\s\S]*?\)\) return;/);
});

test('o painel compartilhado sobre o detalhe mantém o blur sem duplicar a máscara escura', () => {
  const styles = fs.readFileSync('./css/styles.css', 'utf8');

  assert.match(styles, /body\.has-chalet-modal \.booking-mobile-backdrop\s*\{[^}]*z-index:\s*80;[^}]*background:\s*transparent;[^}]*backdrop-filter:\s*blur\(var\(--modal-backdrop-blur\)\)/);
});
