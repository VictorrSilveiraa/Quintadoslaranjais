const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'experiencias.html'), 'utf8');
const fonts = fs.readFileSync(path.join(root, 'css/fonts.css'), 'utf8');

test('a hero mobile recebe prioridade sem bloquear a primeira pintura pelas fontes', () => {
  const head = html.slice(html.indexOf('<head>'), html.indexOf('</head>'));

  assert.match(head, /rel="preload" as="image"[^>]+experiencias-hero-768\.avif[^>]+imagesrcset="[^"]*experiencias-hero-480\.avif 480w, [^"]*experiencias-hero-768\.avif 768w"/);
  assert.doesNotMatch(head, /rel="preload"[^>]+cormorant-italic-latin\.woff2/);
  assert.doesNotMatch(fonts, /font-display:\s*block/);
  assert.match(fonts, /font-display:\s*swap/g);
});

test('a hero e o logo entregam arquivos proporcionais ao viewport mobile', () => {
  const hero = html.slice(html.indexOf('<section class="experience-page-hero"'), html.indexOf('</section>'));

  assert.match(hero, /<picture class="experience-page-hero-media"[^>]*>[\s\S]*?<source media="\(max-width: 900px\)" type="image\/avif"[^>]+experiencias-hero-480\.avif 480w, [^>]+experiencias-hero-768\.avif 768w/);
  assert.match(hero, /<img class="experience-page-hero-image"[^>]+decoding="sync"[^>]+fetchpriority="high"/);
  assert.match(html, /class="brand"[\s\S]*?<img src="assets\/performance\/logo-quinta-336\.webp"[^>]+width="336" height="112"/);
});

test('as fotografias próximas da dobra usam formatos modernos e variantes móveis', () => {
  const initialStories = html.slice(html.indexOf('id="cafe-da-manha"'), html.indexOf('id="vicosa-do-ceara"'));

  for (const name of ['buffet', 'frutas', 'bebidas', 'fogueira', 'banho-flores', 'banheira-natural']) {
    assert.match(initialStories, new RegExp(`${name}-(?:400|480|768)\\.avif`), `${name} precisa ter fonte AVIF móvel`);
  }
  assert.match(initialStories, /experiencias-fogueira-480\.avif 480w, assets\/performance\/experiencias-fogueira-768\.avif 768w/);
});

test('os novos assets críticos respeitam o orçamento de transferência mobile', () => {
  const budgets = {
    'assets/performance/experiencias-hero-480.avif': 55_000,
    'assets/performance/experiencias-hero-768.avif': 90_000,
    'assets/performance/experiencias-buffet-768.avif': 90_000,
    'assets/performance/experiencias-fogueira-768.avif': 90_000,
    'assets/performance/experiencias-banho-flores-768.avif': 90_000,
    'assets/performance/experiencias-banheira-natural-768.avif': 90_000,
    'assets/performance/experiencias-frutas-400.avif': 50_000,
    'assets/performance/experiencias-bebidas-400.avif': 50_000,
  };

  for (const [file, budget] of Object.entries(budgets)) {
    const absolute = path.join(root, file);
    assert.ok(fs.existsSync(absolute), `${file} precisa existir`);
    const size = fs.statSync(absolute).size;
    assert.ok(size <= budget, `${file} excedeu o orçamento: ${size} > ${budget}`);
  }
});
