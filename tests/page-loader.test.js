const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const PageLoader = require('../js/page-loader.js');

const PAGES = ['index.html', 'busca.html', 'experiencias.html', 'gastronomia.html', 'contato.html'];
const here = new URL('https://quintadoslaranjais.vercel.app/index.html');
const click = (extra = {}) => ({ button: 0, defaultPrevented: false, ...extra });
const anchor = (href, attrs = {}) => ({
  getAttribute: (name) => (name === 'href' ? href : attrs[name] ?? null),
  hasAttribute: (name) => name in attrs,
});

test('toda página carrega a abertura no <head>, logo depois do page-lifecycle', () => {
  for (const page of PAGES) {
    const html = fs.readFileSync(page, 'utf8');
    const lifecycle = html.indexOf('<script src="js/page-lifecycle.js');
    const loader = html.indexOf('<script src="js/page-loader.js?v=');
    assert.ok(loader > lifecycle && lifecycle > 0, `${page} precisa carregar page-loader.js após page-lifecycle.js`);
    assert.ok(loader < html.indexOf('</head>'), `${page}: a abertura precisa estar no <head> para pintar no primeiro frame`);
  }
});

test('o servidor local libera page-loader.js e a arte do nome existe', () => {
  assert.equal(require('../serve-lan.cjs').isPublicPath('js/page-loader.js'), true);
  assert.ok(fs.existsSync('assets/brand/loader-wordmark.webp'));
});

test('tempos seguem a abertura da Casa PraiaMar, com versão curta para movimento reduzido', () => {
  assert.deepEqual(
    { min: PageLoader.TIMING.min, max: PageLoader.TIMING.max, exit: PageLoader.TIMING.exit },
    { min: 1900, max: 2800, exit: 950 },
  );
  assert.equal(PageLoader.timingFor(true), PageLoader.REDUCED);
  assert.ok(PageLoader.REDUCED.max < PageLoader.TIMING.max);
});

test('voltar/avançar e a chegada da busca pulam a abertura; navegação e recarga tocam', () => {
  assert.equal(PageLoader.shouldSkipIntro('back_forward', false), true);
  assert.equal(PageLoader.shouldSkipIntro('navigate', true), true);
  assert.equal(PageLoader.shouldSkipIntro('navigate', false), false);
  assert.equal(PageLoader.shouldSkipIntro('reload', false), false);
});

test('a cortina cobre a saída só em links para outras páginas do site', () => {
  assert.equal(PageLoader.destinationFor(anchor('experiencias.html'), click(), here).pathname, '/experiencias.html');
  assert.equal(PageLoader.destinationFor(anchor('contato.html#mapa'), click(), here).hash, '#mapa');

  assert.equal(PageLoader.destinationFor(anchor('#acomodacoes'), click(), here), null, 'âncora na mesma página');
  assert.equal(PageLoader.destinationFor(anchor('/#faq'), click(), here), null, 'mesma página com outro endereço');
  assert.equal(PageLoader.destinationFor(anchor('index.html#faq'), click(), here), null);
  assert.equal(PageLoader.destinationFor(anchor('https://wa.me/5588999279960'), click(), here), null, 'site externo');
  assert.equal(PageLoader.destinationFor(anchor('tel:+5588999279960'), click(), here), null);
  assert.equal(PageLoader.destinationFor(anchor('experiencias.html', { target: '_blank' }), click(), here), null);
  assert.equal(PageLoader.destinationFor(anchor('assets/cardapio.pdf'), click(), here), null, 'arquivo, não página');
  assert.equal(PageLoader.destinationFor(anchor('experiencias.html', { download: '' }), click(), here), null);
  assert.equal(PageLoader.destinationFor(anchor('experiencias.html', { 'data-no-loader': '' }), click(), here), null);
  assert.equal(PageLoader.destinationFor(anchor('experiencias.html'), click({ ctrlKey: true }), here), null, 'abrir em nova aba');
  assert.equal(PageLoader.destinationFor(anchor('experiencias.html'), click({ button: 1 }), here), null);
  assert.equal(PageLoader.destinationFor(anchor('experiencias.html'), click({ defaultPrevented: true }), here), null);
});

test('a marca desenha o ramo, abre cinco pétalas e escreve o nome; sem texto para leitores de tela', () => {
  const markup = PageLoader.markup();
  assert.equal((markup.match(/class="pl-line /g) || []).length, 4);
  assert.equal((markup.match(/class="pl-petal"/g) || []).length, 5);
  assert.match(markup, /loader-wordmark\.webp/);
  assert.match(markup, /alt=""/);
});

test('estilos: cortina na paleta da Quinta, saída subindo, failsafe e movimento reduzido', () => {
  const css = PageLoader.css();
  assert.match(css, /background:#2E160F/);
  assert.match(css, /html\[data-intro="exiting"\] \.page-loader\{[^}]*translateY\(-100%\)/);
  assert.match(css, /pl-failsafe 1ms linear 6s forwards/);
  assert.match(css, /html:not\(\[data-intro\]\) body \*\{animation-play-state:paused!important\}/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
});
