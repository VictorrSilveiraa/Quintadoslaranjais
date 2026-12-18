const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

/*
 * Cabeçalho e menu (18/12/2026), portados da Casa PraiaMar: MENU à esquerda, logo no centro, Reservar à direita;
 * transparente sobre a hero, some ao descer depois dela e volta ao subir; menu em painel que desdobra do canto.
 */
const nav = fs.readFileSync('./site-nav.js', 'utf8');
const home = fs.readFileSync('./index.html', 'utf8');
const menuCss = fs.readFileSync('./site-menu.css', 'utf8');
const styles = fs.readFileSync('./styles.css', 'utf8');
const searchStyles = fs.readFileSync('./busca.css', 'utf8');
const experiencesStyles = fs.readFileSync('./experiencias-page.css', 'utf8');
const experiencesPage = fs.readFileSync('./experiencias-page.js', 'utf8');
const server = fs.readFileSync('./serve-lan.cjs', 'utf8');
const brandPages = ['index.html', 'busca.html', 'experiencias.html', 'contato.html', 'gastronomia.html']
  .map((file) => [file, fs.readFileSync(file, 'utf8')]);

test('todas as páginas usam a mesma barra: MENU, logo central e Reservar, com o menu e o CSS compartilhados', () => {
  for (const [file, page] of brandPages) {
    const header = page.match(/<header class="site-header[^>]*>[\s\S]*?<\/header>/)?.[0] || '';
    assert.ok(header, `${file} precisa do cabeçalho`);
    assert.match(page, /<link rel="stylesheet" href="site-menu\.css\?v=[^"]+" \/>/, `${file} carrega site-menu.css`);
    assert.match(page, /<script src="site-nav\.js\?v=20261218-site-menu"><\/script>/, `${file} carrega site-nav.js`);
    assert.match(page, /data-site-hero/, `${file} marca a hero`);
    const inner = header.slice(header.indexOf('class="header-inner"'));
    assert.ok(inner.indexOf('menu-toggle') < inner.indexOf('class="brand"'), `${file}: MENU antes da logo`);
    assert.ok(inner.indexOf('class="brand"') < inner.indexOf('button-header'), `${file}: logo antes de Reservar`);
    assert.match(header, /<button class="menu-toggle" type="button" aria-label="Abrir menu" aria-controls="site-menu" aria-expanded="false">/);
    assert.match(header, /<span class="menu-toggle-open">Menu<\/span><span class="menu-toggle-close">Fechar<\/span>/);
    assert.match(header, /<div class="site-menu" id="site-menu" data-state="closed">/);
    assert.match(header, /class="site-menu-panel" role="dialog" aria-modal="true" aria-label="Menu do site"/);
    assert.match(header, /<img src="assets\/performance\/chalet-terra-640\.webp"[^>]*loading="lazy"/);
  }
  assert.match(server, /'site-menu\.css',/);
});

test('barra fica centralizada em três colunas e transparente sobre a fotografia', () => {
  assert.match(menuCss, /\.header-inner\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*2;[^}]*grid-template-columns:\s*minmax\(0, 1fr\) auto minmax\(0, 1fr\)/s);
  assert.match(menuCss, /\.site-header\s*\{[\s\S]*?border-bottom:\s*1px solid transparent;[\s\S]*?background:\s*transparent/);
  assert.match(menuCss, /\.site-header\.is-scrolled\s*\{[^}]*border-color:\s*rgba\(77,\s*53,\s*40,\s*\.16\)[^}]*background:\s*var\(--color-surface\)/s);
  assert.match(menuCss, /\.site-header:not\(\.is-scrolled\) \.brand img\s*\{\s*filter:\s*brightness\(0\) invert\(1\)/);
  assert.doesNotMatch(styles, /\.menu-toggle|\.site-nav|\.header-inner|\.site-header\s*\{/);
  assert.doesNotMatch(searchStyles, /\.search-page \.site-header\s*\{[^}]*background/s);
  assert.doesNotMatch(experiencesStyles, /\.experiences-page \.site-header\s*\{[^}]*background/s);
  assert.match(experiencesStyles, /\.experience-page-hero\s*\{[^}]*padding:\s*calc\(var\(--header-h\)/s);
});

test('na página inicial o cabeçalho só fica sólido quando a folha cobre a hero; nas demais, após uma rolagem curta', () => {
  assert.match(nav, /const curtainSection = document\.body\.classList\.contains\('home-page'\)\s*\?\s*document\.querySelector\('\.highlights'\)/);
  assert.match(nav, /curtainSection\.getBoundingClientRect\(\)\.top <= siteHeader\.offsetHeight/);
  assert.match(nav, /curtainSection\s*\?\s*[^:]+\s*:\s*window\.scrollY > 24/);
  assert.match(home, /<script src="site-nav\.js\?v=20261218-site-menu"><\/script>/);
});

test('o cabeçalho some ao descer depois da hero e volta ao subir, com foco de teclado ou na hero', () => {
  assert.match(menuCss, /\.site-header\.is-hidden\s*\{[^}]*transform:\s*translateY\(calc\(-100% - 2px\)\)/);
  assert.match(menuCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.site-header\.is-hidden\s*\{\s*transform:\s*none/);
  assert.match(nav, /const siteHero = document\.querySelector\('\[data-site-hero\]'\)/);
  assert.match(nav, /if \(menuState !== 'closed' \|\| !isPastHero\(\)\) return showHeader\(\);/);
  assert.match(nav, /if \(delta < -8\) showHeader\(\);/);
  assert.match(nav, /else if \(delta > 4 && !siteHeader\.querySelector\(':focus-visible'\)\) setHeaderHidden\(true\);/);
  assert.match(nav, /siteHeader\.addEventListener\('focusin', showHeader\)/);
  // Correções de rolagem do navegador (a barra de reserva recolhendo) não contam como subir.
  assert.match(nav, /if \(layoutShifted\) return;/);
});

test('MENU vira FECHAR no lugar: os fios cruzam em X e o rótulo troca', () => {
  assert.match(menuCss, /\.menu-toggle\[aria-expanded="true"\] \.menu-toggle-lines span:first-child\s*\{\s*transform:\s*translateY\(4\.5px\) rotate\(45deg\)/);
  assert.match(menuCss, /\.menu-toggle\[aria-expanded="true"\] \.menu-toggle-lines span:last-child\s*\{\s*width:\s*100%;\s*transform:\s*translateY\(-4\.5px\) rotate\(-45deg\)/);
  assert.match(menuCss, /\.menu-toggle\[aria-expanded="true"\] \.menu-toggle-open\s*\{\s*transform:\s*translateY\(-105%\)/);
  assert.match(nav, /menuToggle\.setAttribute\('aria-label', open \? 'Fechar menu' : 'Abrir menu'\)/);
});

test('o painel desdobra do canto, as fotos entram em foco e os links sobem um a um; o fechamento volta ao canto', () => {
  assert.match(menuCss, /\.site-menu-panel\s*\{[^}]*clip-path:\s*inset\(0 calc\(100% - 8rem\) calc\(100% - var\(--header-h\)\) 0\)/s);
  assert.match(menuCss, /\.site-menu\[data-state="open"\] \.site-menu-panel\s*\{\s*clip-path:\s*inset\(0\);\s*transition:\s*clip-path 760ms var\(--fold\) 0ms/);
  assert.match(menuCss, /\.site-menu\[data-state="leaving"\] \.site-menu-panel\s*\{\s*clip-path:\s*inset\(0 100% 100% 0\);\s*opacity:\s*0/);
  assert.match(menuCss, /calc\(480ms \+ var\(--i\) \* 65ms\)/);
  assert.match(menuCss, /calc\(var\(--r, 0\) \* 28ms\)/);
  assert.match(menuCss, /\.site-menu-photo img\s*\{\s*filter:\s*blur\(18px\);\s*transform:\s*scale\(1\.06\)/);
  assert.match(nav, /const menuCloseDuration = prefersReducedMotion \? 160 : 1080;/);
  assert.match(nav, /setMenuState\('entering'\)/);
  assert.match(nav, /setMenuState\('open'\)/);
  assert.match(nav, /setMenuState\('leaving'\)/);
});

test('no celular o menu ocupa a tela, mantém a logo visível e mostra as seções com duas fotos', () => {
  assert.match(menuCss, /@media \(max-width: 900px\)[\s\S]*?\.site-menu-panel\s*\{[^}]*width:\s*100%;[^}]*overflow-y:\s*auto/s);
  assert.match(menuCss, /@media \(max-width: 900px\)[\s\S]*?\.site-menu-secondary, \.site-nav-place\s*\{\s*display:\s*none/);
  assert.match(menuCss, /@media \(max-width: 900px\)[\s\S]*?\.site-menu-signature\s*\{\s*order:\s*3/);
  assert.match(home, /<source media="\(min-width: 901px\)" srcset="assets\/laranja-da-terra\/exterior\/fachada-vertical\.webp"/);
  assert.match(menuCss, /@media \(max-width: 900px\)[\s\S]*?\.site-menu-features\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/s);
  assert.match(menuCss, /@media \(max-width: 900px\)[\s\S]*?\.site-header:is\(\.menu-is-open, \.menu-is-closing\) \.brand\s*\{\s*opacity:\s*1/);
  assert.match(menuCss, /body\.menu-is-open\s*\{\s*overflow:\s*hidden/);
});

test('slogan, praça, contato e Reservar assinam o menu em todas as páginas', () => {
  for (const [file, page] of brandPages) {
    assert.match(page, /<p class="site-nav-tagline">Para uma experiência incrível<\/p>/, `${file} precisa exibir o slogan no menu`);
    assert.match(page, /Sítio Tabatinga · Viçosa do Ceará/);
    assert.match(page, /class="site-nav-book"[^>]*>Reservar(?: uma mesa)?<\/a>/);
    assert.match(page, /\+55 \(88\) 99927-9960/);
    assert.match(page, /instagram\.com\/quintadoslaranjaischales/);
  }
});

test('slogan assina a hero desktop sem substituir a mensagem específica do mobile', () => {
  assert.match(home, /<p class="hero-description hero-description--desktop reveal">Para uma experiência incrível<\/p>/);
  assert.match(home, /<p class="hero-description hero-description--mobile reveal">Chalés aconchegantes, silêncio, rede e contato com a natureza para uma experiência inesquecível\.<\/p>/);
});

test('menu aberto preserva acessibilidade: página inerte, Tab contido, Escape e foco devolvido', () => {
  assert.match(nav, /inertSurfaces\.forEach\(\(element\) => \{ element\.inert = true; \}\)/);
  assert.match(nav, /if \(event\.key === 'Escape'\) \{\s*event\.preventDefault\(\);\s*closeMenu\(true\);/);
  assert.match(nav, /if \(returnFocus\) menuToggle\.focus\(\{ preventScroll: true \}\)/);
  assert.match(nav, /focusable\.at\(-1\)\?\.focus\(\)/);
  assert.match(nav, /document\.body\.classList\.toggle\('menu-is-open', open\)/);
  assert.match(menuCss, /\.site-menu a:focus-visible\s*\{\s*outline:\s*2px solid var\(--color-accent\)/);
  assert.doesNotMatch(experiencesPage, /setMenuOpen|menuToggle/);
});
