const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const lifecyclePath = './js/page-lifecycle.js';
const pages = ['index.html', 'busca.html', 'experiencias.html', 'contato.html'];
const lifecycleApi = require(path.join(__dirname, '..', lifecyclePath));

test('a classificação pura cobre reload e histórico sem afetar uma visita nova', () => {
  assert.equal(lifecycleApi.shouldRestoreScroll('reload'), true);
  assert.equal(lifecycleApi.shouldRestoreScroll('back_forward'), true);
  assert.equal(lifecycleApi.shouldRestoreScroll('navigate'), false);
});

test('todas as páginas carregam o ciclo de restauração antes do body', () => {
  assert.ok(fs.existsSync(lifecyclePath), 'js/page-lifecycle.js precisa existir');
  for (const file of pages) {
    const html = fs.readFileSync(file, 'utf8');
    const script = html.indexOf('<script src="js/page-lifecycle.js');
    const body = html.indexOf('<body');
    assert.ok(script >= 0 && script < body, `${file} precisa carregar o ciclo no head`);
  }
  const server = fs.readFileSync('./serve-lan.cjs', 'utf8');
  assert.equal(require('../serve-lan.cjs').isPublicPath('js/page-lifecycle.js'), true);
});

test('o ciclo diferencia navegação nova de restauração e reconcilia após pageshow', () => {
  assert.ok(fs.existsSync(lifecyclePath), 'js/page-lifecycle.js precisa existir');
  const lifecycle = fs.readFileSync(lifecyclePath, 'utf8');
  assert.match(lifecycle, /type === 'reload' \|\| type === 'back_forward'/);
  assert.match(lifecycle, /classList\.add\('is-restoring-scroll', 'is-restored-navigation'\)/);
  assert.match(lifecycle, /addEventListener\('pageshow'/);
  assert.match(lifecycle, /requestAnimationFrame\(\(\) => root\.requestAnimationFrame/);
  assert.match(lifecycle, /CustomEvent\('site:scrollrestored'/);
  assert.match(lifecycle, /root\.PageLifecycle = api/);
});

test('o CSS impede rolagem suave e movimento de entrada durante restauração', () => {
  const styles = fs.readFileSync('./css/styles.css', 'utf8');
  assert.match(styles, /html\.is-restoring-scroll\s*\{[^}]*scroll-behavior:\s*auto\s*!important/);
  // As entradas de todas as páginas vêm de home-motion.js, que decide sozinho o que aparece pronto
  // numa navegação restaurada; não sobra animação própria de página para desligar no CSS.
  for (const file of ['css/styles.css', 'css/contato.css', 'css/experiencias-page.css', 'css/gastronomia.css']) {
    assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /data-reveal|@keyframes (?:contact|experience)-|is-restored-navigation[^{]*\{[^}]*animation/, file);
  }
});

test('controladores recalculam o estado depois que a rolagem é restaurada', () => {
  const nav = fs.readFileSync('./js/site-nav.js', 'utf8');
  const home = fs.readFileSync('./js/script.js', 'utf8');
  const mobileBooking = fs.readFileSync('./js/booking-mobile-experience.js', 'utf8');
  assert.match(nav, /addEventListener\('site:scrollrestored',\s*scheduleNavUpdate/);
  assert.match(home, /addEventListener\('site:scrollrestored',\s*scheduleHeroCurtain/);
  assert.match(mobileBooking, /addEventListener\('site:scrollrestored',\s*scheduleFloatingButton/);
  // Em Experiências o cabeçalho é recalculado pelo site-nav.js compartilhado.
  assert.match(fs.readFileSync('./experiencias.html', 'utf8'), /<script src="js\/site-nav\.js[^"]*"><\/script>\s*<script src="js\/home-motion\.js/);
});

test('recarregamentos não reinstalam animações de entrada sobre o conteúdo restaurado', () => {
  const home = fs.readFileSync('./js/script.js', 'utf8');
  const homeMotion = fs.readFileSync('./js/home-motion.js', 'utf8');
  // Na home, sem abertura (voltar/avançar), nada é escondido antes de a rolagem ser restaurada
  // e o que já está na tela aparece pronto; só o que vem abaixo anima ao ser visto.
  assert.match(homeMotion, /addEventListener\('site:scrollrestored', \(\) => begin\(false\), \{ once: true \}\)/);
  const { initialState } = require('../js/home-motion.js');
  assert.equal(initialState({ top: 100, bottom: 600, viewportHeight: 800, introSkipped: true }), 'done');
  assert.equal(initialState({ top: 900, bottom: 1400, viewportHeight: 800, introSkipped: true }), 'pending');
  assert.doesNotMatch(home, /revealObserver|data-reveal/);
  // As outras páginas usam o mesmo sistema; o script próprio de reveal de Experiências saiu.
  assert.ok(!fs.existsSync('js/experiencias-page.js'));
});

test('recarregar com hash preserva a posição restaurada em vez de iniciar outra rolagem', () => {
  const nav = fs.readFileSync('./js/site-nav.js', 'utf8');
  assert.match(nav, /if \(window\.PageLifecycle\?\.isRestoredNavigation\(\)\) return;/);
});
