const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = file => fs.readFileSync(file, 'utf8');

test('as quatro páginas carregam Cormorant e Montserrat localmente sem troca de fonte', () => {
  const fontFiles = [
    'assets/fonts/cormorant-latin.woff2',
    'assets/fonts/cormorant-italic-latin.woff2',
    'assets/fonts/montserrat-latin.woff2',
  ];
  for (const font of fontFiles) {
    assert.ok(fs.existsSync(font), `${font} precisa existir`);
    assert.equal(fs.readFileSync(font).subarray(0, 4).toString('ascii'), 'wOF2');
  }

  const fonts = read('fonts.css');
  assert.match(fonts, /font-family:\s*"Cormorant"[\s\S]*?font-weight:\s*300 600[\s\S]*?font-display:\s*swap/);
  assert.match(fonts, /font-family:\s*"Cormorant"[\s\S]*?font-style:\s*italic[\s\S]*?font-display:\s*swap/);
  assert.match(fonts, /font-family:\s*"Montserrat"[\s\S]*?font-weight:\s*400 700[\s\S]*?font-display:\s*swap/);

  for (const file of ['index.html', 'busca.html', 'experiencias.html', 'contato.html']) {
    const html = read(file);
    assert.match(html, /fonts\.css\?v=20261015-font-display/);
    assert.match(html, /rel="preload" href="assets\/fonts\/cormorant-latin\.woff2" as="font" type="font\/woff2" crossorigin/);
    assert.match(html, /rel="preload" href="assets\/fonts\/montserrat-latin\.woff2" as="font" type="font\/woff2" crossorigin/);
    assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com|display=swap/);
    assert.doesNotMatch(html, /Playfair\+Display|DM\+Sans/);
  }

  assert.match(read('serve-lan.cjs'), /'\.woff2':\s*'font\/woff2'/);
});

test('as páginas usam o monograma botânico como favicon', () => {
  for (const asset of ['assets/performance/favicon-48.png', 'assets/brand/apple-touch-icon.png']) {
    assert.ok(fs.existsSync(asset), `${asset} precisa existir`);
    assert.equal(fs.readFileSync(asset).subarray(1, 4).toString('ascii'), 'PNG');
  }

  for (const file of ['index.html', 'busca.html', 'experiencias.html', 'contato.html']) {
    const html = read(file);
    assert.match(html, /rel="icon" type="image\/png" sizes="48x48" href="assets\/performance\/favicon-48\.png\?v=20261012-performance"/);
    assert.match(html, /rel="apple-touch-icon" href="assets\/brand\/apple-touch-icon\.png\?v=20261012-centered"/);
  }
});

test('tokens semânticos e aliases mantêm a paleta quente em todos os componentes', () => {
  const css = read('styles.css');
  for (const [token, value] of Object.entries({
    primary: '#4d3528', 'primary-dark': '#2e160f', accent: '#a64c30',
    'text-muted': '#6c6260', surface: '#f9f8f6', line: '#e5e2dc'
  })) assert.match(css, new RegExp(`--color-${token}:\\s*${value}`, 'i'));
  assert.match(css, /--font-display:\s*"Cormorant"/);
  assert.match(css, /--font-body:\s*"Montserrat"/);
  assert.match(css, /--font-weight-editorial:\s*200/);
  assert.match(css, /--color-forest:\s*var\(--color-primary\)/);
  assert.match(css, /--radius-button:\s*0/);
});

test('papel creme é o fundo padrão das páginas e seções', () => {
  assert.match(read('styles.css'), /body\s*\{[^}]*background:\s*var\(--color-surface\)/s);
  assert.match(read('busca.css'), /\.search-page\s*\{[^}]*background:\s*var\(--color-surface\)/s);
  assert.match(read('busca.css'), /\.search-results\s*\{[^}]*margin:\s*0 auto/s);
  assert.match(read('busca.css'), /\.search-page\s+\.booking-bar\s*\{[^}]*background:\s*#fff/s);
  assert.match(read('reviews.css'), /\.rv-reviews\s*\{[^}]*background:\s*var\(--color-surface\)/s);
  assert.match(read('location.css'), /\.loc-section\s*\{[^}]*background:\s*var\(--color-surface\)/s);
  assert.equal(read('reviews.css'), read('assets/reviews.css'));
});

test('títulos editoriais em superfícies claras usam o peso leve padronizado', () => {
  const editorialWeight = /var\(--font-weight-editorial\)/;
  const checks = [
    ['styles.css', /\.about-quinta h2\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['styles.css', /\.chalets-heading h2\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['styles.css', /\.chalet-card h3\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['busca.css', /\.search-intro h1\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['busca.css', /\.search-chalet-content h2,[\s\S]*?font:\s*var\(--font-weight-editorial\)/s],
    ['experiencias-page.css', /\.experience-story h2\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['chalet-details.css', /\.chalet-modal-right h2\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['chalet-gallery.css', /\.gal-tour-header h2\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['chalet-gallery.css', /\.gal-placeholder span\s*\{[^}]*font:\s*var\(--font-weight-editorial\)/s],
    ['location.css', /\.loc-title\s*\{[^}]*font-weight:\s*var\(--font-weight-editorial\)/s],
    ['location.css', /\.loc-directions-dialog h2\s*\{[^}]*font-weight:\s*var\(--font-weight-editorial\)/s],
    ['reviews.css', /\.rv-title\s*\{[^}]*font-weight:\s*var\(--font-weight-editorial\)/s],
    ['reviews.css', /\.rv-dialog-title\s*\{[^}]*font-weight:\s*var\(--font-weight-editorial\)/s]
  ];

  for (const [file, selector] of checks) {
    const css = read(file);
    assert.match(css, editorialWeight);
    assert.match(css, selector);
  }

  assert.match(read('styles.css'), /\.hero h1\s*\{[^}]*color:\s*#fffaf1/s);
  assert.match(read('experiencias-page.css'), /\.experience-page-cta h2\s*\{[^}]*font:\s*500/s);
  assert.match(read('contato.css'), /\.contact-panel h1\s*\{[^}]*font:\s*400/s);
  assert.match(read('assets/search-loading.css'), /\.search-loading-copy\s*\{[^}]*font-weight:\s*var\(--font-weight-editorial\)/s);
});

test('títulos, ações e mapa usam a identidade atual sem alterar conteúdo', () => {
  assert.match(read('busca.css'), /\.search-intro h1\s*\{[^}]*var\(--font-display\)/s);
  assert.match(read('location.css'), /\.loc-title\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
  assert.match(read('reviews.css'), /\.rv-title\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
  assert.match(read('location.js'), /marca:\s*'#4D3528'/);
  assert.equal(read('reviews.css'), read('assets/reviews.css'));
  assert.equal(read('search-loading.css'), read('assets/search-loading.css'));
});
