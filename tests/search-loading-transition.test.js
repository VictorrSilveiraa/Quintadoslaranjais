const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const home = fs.readFileSync('index.html', 'utf8');
const searchPage = fs.readFileSync('busca.html', 'utf8');
const search = fs.readFileSync('js/busca.js', 'utf8');
const booking = fs.readFileSync('js/booking-controller.js', 'utf8');
const styles = fs.readFileSync('css/search-loading.css', 'utf8');
const loading = fs.readFileSync('js/search-loading.js', 'utf8');

test('a busca possui uma tela inicial acessível com a aquarela fornecida', () => {
  const artwork = 'assets/performance/search-loading-botanical-640.webp';
  assert.ok(fs.existsSync(artwork));
  assert.ok(fs.statSync(artwork).size <= 150_000, 'a aquarela da busca precisa ser leve: aparece antes de tudo');
  assert.match(searchPage, /<body class="search-page is-search-loading">/);
  assert.match(searchPage, /class="search-loading"[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(searchPage, /assets\/performance\/search-loading-botanical-640\.webp/);
  assert.doesNotMatch(searchPage + loading, /search-loading-botanical\.png/);
  assert.match(searchPage, /Preparando as melhores opções para você/);
  assert.match(searchPage, /class="search-loading-progress"/);
});

test('as duas páginas carregam o mesmo componente antes do controlador de reservas', () => {
  [home, searchPage].forEach((page) => {
    assert.match(page, /search-loading\.css/);
    assert.match(page, /search-loading\.js/);
    assert.ok(page.indexOf('search-loading.js') < page.indexOf('js/booking-controller.js'));
  });
});

test('o visual usa a identidade existente e uma única animação conceitual', () => {
  assert.match(styles, /\.search-loading\s*\{[\s\S]*?position:\s*fixed;[\s\S]*?z-index:\s*100;[\s\S]*?background:\s*var\(--color-paper\)/);
  assert.match(styles, /\.search-loading-artwork\s*\{[\s\S]*?width:\s*clamp\(210px,\s*23vw,\s*300px\)/);
  assert.match(styles, /\.search-loading-progress\s*\{[\s\S]*?background:\s*rgba\(77,\s*53,\s*40,\s*\.14\)/);
  assert.match(styles, /\.search-loading-progress::after\s*\{[\s\S]*?background:\s*var\(--color-forest\);[\s\S]*?animation:\s*search-loading-progress/);
  assert.match(styles, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?animation:\s*none/);
});

test('o controlador mantém uma transição contínua com duração total limitada', () => {
  assert.match(loading, /const\s+FULL_DURATION\s*=\s*1000/);
  assert.match(loading, /sessionStorage\.setItem\(STORAGE_KEY/);
  assert.match(loading, /function\s+navigate\(url\)/);
  assert.match(loading, /function\s+transition\(callback\)/);
  assert.match(loading, /function\s+reveal\(callback\)/);
  assert.match(loading, /window\.SearchLoading\s*=\s*\{\s*show,\s*hide,\s*navigate,\s*transition,\s*reveal\s*\}/);
  assert.match(loading, /addEventListener\('pageshow'/);
});

test('a navegação só mostra o loading depois que a busca foi validada', () => {
  const validation = booking.indexOf('BookingSearch.validate(state, localToday)');
  const navigation = booking.indexOf('SearchLoading.navigate');
  assert.ok(validation >= 0 && navigation > validation);
  assert.match(booking, /window\.SearchLoading\s*\?\s*SearchLoading\.navigate\(url\)\s*:\s*location\.assign\(url\)/);
});

test('a busca inicial e a atualização renderizam atrás da mesma transição', () => {
  assert.match(search, /SearchLoading\.transition\(\(\)\s*=>\s*\{[\s\S]*?history\.pushState/);
  assert.match(search, /SearchLoading\.reveal\(restore\)/);
  assert.doesNotMatch(search, /\n\s*restore\(\);\s*\n\}\)\(\);/);
});

test('um F5 renderiza imediatamente sem repetir a transição artificial', () => {
  assert.match(loading, /const hadTransition = Boolean\(rawStart\)/);
  assert.match(loading, /if \(!hadTransition\)\s*\{\s*callback\(\);\s*hide\(true\);\s*return;/);
  const samePageTransition = loading.slice(
    loading.indexOf('function transition(callback)'),
    loading.indexOf('function reveal(callback)'),
  );
  assert.doesNotMatch(samePageTransition, /sessionStorage\.setItem\(STORAGE_KEY/);
});

test('na busca o estilo da tela de carregamento chega antes da primeira pintura', () => {
  // A tela já vem no HTML: sem o CSS ela ocupa o fluxo da página e empurra o conteúdo (CLS).
  assert.match(searchPage, /<link rel="stylesheet" href="css\/search-loading\.css[^"]*" \/>/);
  assert.doesNotMatch(searchPage, /rel="preload" as="style" href="css\/search-loading\.css/);
  assert.ok(searchPage.indexOf('css/search-loading.css') < searchPage.indexOf('</head>'));
});
