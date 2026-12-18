const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const lifecyclePath = './page-lifecycle.js';
const pages = ['index.html', 'busca.html', 'experiencias.html', 'contato.html'];
const lifecycleApi = require(lifecyclePath);

test('a classificação pura cobre reload e histórico sem afetar uma visita nova', () => {
  assert.equal(lifecycleApi.shouldRestoreScroll('reload'), true);
  assert.equal(lifecycleApi.shouldRestoreScroll('back_forward'), true);
  assert.equal(lifecycleApi.shouldRestoreScroll('navigate'), false);
});

test('todas as páginas carregam o ciclo de restauração antes do body', () => {
  assert.ok(fs.existsSync(lifecyclePath), 'page-lifecycle.js precisa existir');
  for (const file of pages) {
    const html = fs.readFileSync(file, 'utf8');
    const script = html.indexOf('<script src="page-lifecycle.js');
    const body = html.indexOf('<body');
    assert.ok(script >= 0 && script < body, `${file} precisa carregar o ciclo no head`);
  }
  const server = fs.readFileSync('./serve-lan.cjs', 'utf8');
  assert.match(server, /'page-lifecycle\.js'/);
});

test('o ciclo diferencia navegação nova de restauração e reconcilia após pageshow', () => {
  assert.ok(fs.existsSync(lifecyclePath), 'page-lifecycle.js precisa existir');
  const lifecycle = fs.readFileSync(lifecyclePath, 'utf8');
  assert.match(lifecycle, /type === 'reload' \|\| type === 'back_forward'/);
  assert.match(lifecycle, /classList\.add\('is-restoring-scroll', 'is-restored-navigation'\)/);
  assert.match(lifecycle, /addEventListener\('pageshow'/);
  assert.match(lifecycle, /requestAnimationFrame\(\(\) => root\.requestAnimationFrame/);
  assert.match(lifecycle, /CustomEvent\('site:scrollrestored'/);
  assert.match(lifecycle, /root\.PageLifecycle = api/);
});

test('o CSS impede rolagem suave e movimento de entrada durante restauração', () => {
  const styles = fs.readFileSync('./styles.css', 'utf8');
  const contact = fs.readFileSync('./contato.css', 'utf8');
  assert.match(styles, /html\.is-restoring-scroll\s*\{[^}]*scroll-behavior:\s*auto\s*!important/);
  assert.match(styles, /html\.is-restored-navigation\s+\[data-reveal\][\s\S]*?transition:\s*none\s*!important/);
  assert.match(styles, /html\.is-restored-navigation\s+\.experience-page-hero-copy\s*>\s*\*[\s\S]*?animation:\s*none\s*!important/);
  assert.match(contact, /\.is-restored-navigation\s+\.contact-panel[\s\S]*?animation:\s*none\s*!important/);
});

test('controladores recalculam o estado depois que a rolagem é restaurada', () => {
  const nav = fs.readFileSync('./site-nav.js', 'utf8');
  const home = fs.readFileSync('./script.js', 'utf8');
  const mobileBooking = fs.readFileSync('./booking-mobile-experience.js', 'utf8');
  const experiences = fs.readFileSync('./experiencias-page.js', 'utf8');
  assert.match(nav, /addEventListener\('site:scrollrestored',\s*scheduleNavUpdate/);
  assert.match(home, /addEventListener\('site:scrollrestored',\s*scheduleHeroCurtain/);
  assert.match(mobileBooking, /addEventListener\('site:scrollrestored',\s*scheduleFloatingButton/);
  // Em Experiências o cabeçalho é recalculado pelo site-nav.js compartilhado.
  assert.match(fs.readFileSync('./experiencias.html', 'utf8'), /<script src="site-nav\.js[^"]*"><\/script>\s*<script src="experiencias-page\.js/);
  assert.doesNotMatch(experiences, /setMenuOpen|menuToggle/);
});

test('recarregamentos não reinstalam animações de entrada sobre o conteúdo restaurado', () => {
  const home = fs.readFileSync('./script.js', 'utf8');
  const experiences = fs.readFileSync('./experiencias-page.js', 'utf8');
  const homeMotion = fs.readFileSync('./home-motion.js', 'utf8');
  // Na home, sem abertura (voltar/avançar), nada é escondido antes de a rolagem ser restaurada
  // e o que já está na tela aparece pronto; só o que vem abaixo anima ao ser visto.
  assert.match(homeMotion, /addEventListener\('site:scrollrestored', \(\) => begin\(false\), \{ once: true \}\)/);
  const { initialState } = require('./home-motion.js');
  assert.equal(initialState({ top: 100, bottom: 600, viewportHeight: 800, introSkipped: true }), 'done');
  assert.equal(initialState({ top: 900, bottom: 1400, viewportHeight: 800, introSkipped: true }), 'pending');
  assert.doesNotMatch(home, /revealObserver|data-reveal/);
  assert.match(experiences, /const isRestoredNavigation = window\.PageLifecycle\?\.isRestoredNavigation\(\) \?\? false/);
  assert.match(experiences, /'IntersectionObserver' in window && !prefersReducedMotion && !isRestoredNavigation/);
});

test('recarregar com hash preserva a posição restaurada em vez de iniciar outra rolagem', () => {
  const nav = fs.readFileSync('./site-nav.js', 'utf8');
  assert.match(nav, /if \(window\.PageLifecycle\?\.isRestoredNavigation\(\)\) return;/);
});
