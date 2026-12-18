const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const shell = read('js/booking-shell.js');

test('prioriza a imagem principal e entrega imagens proporcionais ao mobile', () => {
  assert.match(html, /<picture class="hero-media"[\s\S]*?<source media="\(max-width: 600px\)"[\s\S]*?srcset="[^"]+ 480w, [^"]+ 828w"[\s\S]*?<img[^>]+fetchpriority="high"/);
  assert.match(html, /class="brand"[\s\S]*?<img src="assets\/performance\/logo-quinta-336\.webp"[^>]+fetchpriority="high"/);
  assert.match(html, /about-quinta-640\.webp 640w, assets\/performance\/about-quinta-960\.webp 960w/);
  assert.match(html, /chalet-lima-480\.webp 480w, assets\/performance\/chalet-lima-640\.webp 640w, assets\/performance\/chalet-lima-960\.webp 960w/);
});

test('não baixa o mapa ou o conteúdo pesado de modal antes de serem necessários', () => {
  assert.doesNotMatch(html, /<link[^>]+quinta-map-5\.24\.0\.css/);
  assert.doesNotMatch(html, /<script[^>]+quinta-map-5\.24\.0\.js/);
  assert.doesNotMatch(shell, /src="assets\/animal-de-servico\.png"/);
  assert.match(shell, /data-service-animal-image[^>]+data-src=\\"assets\/performance\/animal-de-servico-640\.webp\\"/);
  assert.doesNotMatch(shell, /chalet-gallery-image\\" src=\\"assets\/laranja-da-terra/);
  assert.match(shell, /chalet-gallery-image\\" src=\\"data:image\/gif;base64,/);
  assert.match(html, /rel="preload" as="style" href="css\/location\.css[^>]+onload="this\.onload=null;this\.rel='stylesheet'"/);
});

test('mantém os principais assets otimizados dentro do orçamento de transferência', () => {
  const budgets = {
    'assets/performance/logo-quinta-336.webp': 40_000,
    'assets/performance/hero-mobile-828.avif': 140_000,
    'assets/performance/about-quinta-960.avif': 100_000,
    'assets/performance/animal-de-servico-640.webp': 130_000,
    'assets/performance/favicon-48.png': 8_000,
    'assets/performance/guest-favorite-trophy-24.webp': 3_000,
    'assets/brand/quinta-dos-laranjais-selo-160.webp': 24_000,
    'assets/brand/quinta-dos-laranjais-selo-320.webp': 55_000,
  };

  for (const [file, budget] of Object.entries(budgets)) {
    const size = fs.statSync(path.join(root, file)).size;
    assert.ok(size <= budget, `${file} excedeu o orçamento: ${size} > ${budget}`);
  }
});

test('limita o pico de imagens ao chegar na localização e no FAQ pelo mobile', () => {
  const mobileAssets = [
    'assets/performance/location-citrus-480.webp',
    'assets/performance/faq-chale-01-480.webp',
    'assets/performance/faq-chale-02-480.webp',
    'assets/performance/faq-chale-03-480.webp',
    'assets/performance/footer-botanico-480.webp',
  ];

  const transferSize = mobileAssets.reduce((total, file) => {
    return total + fs.statSync(path.join(root, file)).size;
  }, 0);

  assert.ok(
    transferSize <= 450_000,
    `a região localização/FAQ excedeu o orçamento mobile: ${transferSize} > 450000`,
  );

  const criticalRegion = html.slice(
    html.indexOf('<section class="loc-section"'),
    html.indexOf('</footer>'),
  );

  for (const file of mobileAssets) {
    assert.match(criticalRegion, new RegExp(file.replaceAll('/', '\\/').replace('.', '\\.')));
  }

  assert.doesNotMatch(criticalRegion, /assets\/(?:about\/location-citrus-watercolor|faq\/faq-chale-0[1-3]|footer\/moldura-botanica-chale)\.png/);
});
