const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = __dirname;
const read = (file) => fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), 'utf8') : '';
const html = read('index.html');
const css = read('reviews.css');
const dataSource = read('reviews-data.js');
const controller = read('reviews-carousel.js');
const model = fs.existsSync(path.join(root, 'reviews-carousel-model.js')) ? require('./reviews-carousel-model.js') : {};
const dataSandbox = { window: {} };
vm.runInNewContext(dataSource, dataSandbox);
const reviewsData = dataSandbox.window.QuintaReviewsData || { reviews: [], listings: [] };

test('a seção fica imediatamente depois das experiências e mantém o carrossel acessível', () => {
  const experiences = html.indexOf('<section class="experiences"');
  const reviews = html.indexOf('<section class="rv-reviews"');
  assert.ok(experiences >= 0 && reviews > experiences);
  assert.ok(reviews < html.indexOf('</main>'));
  assert.match(html, /aria-roledescription="carrossel"/);
  assert.match(html, /reviews\.css/);
  assert.ok(html.indexOf('reviews-data.js') < html.indexOf('reviews-carousel.js'));
  assert.equal((html.match(/class="rv-nav-button"/g) || []).length, 2);
  assert.match(html, /class="rv-progress-thumb"[^>]*data-rv-progress/);
});

test('o título usa duas linhas na fonte editorial e os nomes dos chalés preservam caixa normal', () => {
  assert.equal((html.match(/class="rv-title-line(?:\s[^"']*)?"/g) || []).length, 2);
  assert.match(html, /rv-count-number[\s\S]*data-rv-count-value[\s\S]*>35<[\s\S]*avaliações/);
  assert.match(html, /<span>no<\/span>[\s\S]*rv-airbnb-word[^>]*>Airbnb<[\s\S]*<span>de<\/span>[\s\S]*rv-guests-emphasis[^>]*>nossos hóspedes<\/em>/);
  assert.doesNotMatch(html, /rv-airbnb-logo/);
  assert.match(css, /\.rv-title\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
  assert.match(css, /\.rv-title-line\s*\{[^}]*gap:\s*\.18em[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.rv-count-number\s*\{[^}]*font-weight:\s*400/s);
  assert.match(css, /\.rv-airbnb-word\s*\{[^}]*color:\s*inherit/s);
  assert.match(css, /\.rv-guests-emphasis\s*\{[^}]*font-style:\s*normal/s);
  assert.match(controller, /\[data-rv-count-value\][\s\S]*match\(\/\\d\+\/\)/);
  const chaletNameRule = css.match(/\.rv-card-chalet\s*\{([^}]*)\}/)?.[1] || '';
  assert.doesNotMatch(chaletNameRule, /text-transform:\s*uppercase/);
});

test('letreiros em carvão orientam o olhar sem interferir no conteúdo', () => {
  assert.doesNotMatch(html, /class="rv-title-callout"/);
  assert.doesNotMatch(html, /class="rv-action-callout"/);
  assert.match(html, /class="rv-all-reviews-wrap"[\s\S]*data-rv-all/);
  assert.match(css, /\.rv-heading\s*\{[^}]*position:\s*relative/s);
  assert.doesNotMatch(css, /\.rv-title-callout|\.rv-action-callout/);
  assert.ok(fs.existsSync(path.join(root, 'assets', 'reviews', 'o-que-nossos-hospedes-dizem.png')));
  assert.ok(fs.existsSync(path.join(root, 'assets', 'reviews', 'confira.png')));
});

test('o seletor do Airbnb segue a composição clara com opções em cinza', () => {
  assert.match(html, /class="rv-dialog rv-listings-dialog"/);
  assert.match(html, /id="rv-listings-title">Ver avaliações no Airbnb<\/h2>/);
  assert.match(html, /Escolha o chalé para abrir as avaliações dele\./);
  assert.match(css, /\.rv-listings-dialog\s*\{[^}]*background:\s*var\(--color-white\)/s);
  assert.match(css, /\.rv-listing\s*\{[^}]*background:\s*#f6f6f6/s);
  assert.match(css, /\.rv-listings-dialog \.rv-dialog-title\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
});

test('o componente usa somente classes prefixadas e os tokens visuais do site', () => {
  assert.match(css, /--rv-airbnb-logo-color:\s*#ff5a5f/);
  assert.doesNotMatch(css, /mask-image:\s*url\(["']?\/?assets\/airbnb-logo\.svg/);
  assert.match(css, /font-family:\s*var\(--font-display\)/);
  assert.match(css, /font-family:\s*var\(--font-body\)/);
  assert.match(css, /background:\s*var\(--color-modal-surface\)/);
  assert.doesNotMatch(css, /(^|\n)\s*(?::root|body|html|\*)\s*\{/);
  const classNames = [...css.matchAll(/(?:^|[^\w/-])\.([_a-zA-Z][\w-]*)/g)].map((match) => match[1]);
  classNames.forEach((className) => assert.match(className, /^rv-/));
  const keyframeNames = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((match) => match[1]);
  keyframeNames.forEach((name) => assert.match(name, /^rv-/));
});

test('os dados usam as doze avaliações reais e os links oficiais na sequência enviada', () => {
  assert.match(dataSource, /35 avaliações confirmadas/i);
  assert.doesNotMatch(dataSource, /provisórios/i);
  assert.match(dataSource, /window\.QuintaReviewsData/);
  assert.doesNotMatch(dataSource, /Texto de exemplo/i);
  assert.equal(reviewsData.reviews.length, 12);
  assert.equal(reviewsData.listings.length, 2);
  assert.deepEqual(
    Array.from(reviewsData.listings, ({ name, url }) => `${name}|${url}`),
    [
      'Laranja Lima|https://www.airbnb.com.br/rooms/819817143471556212/reviews?review_page_entrypoint=show_all',
      'Laranja da Terra|https://www.airbnb.com.br/rooms/883176059632724325/reviews?review_page_entrypoint=show_all'
    ]
  );
  assert.deepEqual(
    Array.from(reviewsData.reviews, ({ name, chalet }) => `${name}|${chalet}`),
    [
      'Daniel|Laranja da Terra',
      'Giu|Laranja Lima',
      'Tayná|Laranja da Terra',
      'Nivya|Laranja Lima',
      'Diego|Laranja da Terra',
      'Dyana|Laranja Lima',
      'Lucilene|Laranja da Terra',
      'David|Laranja Lima',
      'Joan|Laranja da Terra',
      'Lucas|Laranja Lima',
      'Atelier D.|Laranja da Terra',
      'Glau|Laranja Lima'
    ]
  );
  reviewsData.reviews.forEach((review) => {
    assert.equal(review.rating, 5);
    assert.match(review.photo, /^assets\/reviews\/guests\/[a-z0-9-]+\.webp$/);
    assert.ok(review.text.length > 80);
    const photoPath = path.join(root, ...review.photo.split('/'));
    assert.ok(fs.existsSync(photoPath), `foto ausente: ${review.photo}`);
    const signature = fs.readFileSync(photoPath).subarray(0, 12);
    assert.equal(signature.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(signature.subarray(8, 12).toString('ascii'), 'WEBP');
  });
  assert.equal(new Set(reviewsData.reviews.map((review) => review.photo)).size, 12);
  assert.match(dataSource, /countLabel:\s*["']35["']/);
  assert.match(dataSource, /score:\s*["']4,98["']/);
  assert.match(css, /\.rv-review-text\s*\{[^}]*white-space:\s*pre-line/s);
  assert.match(css, /\.rv-avatar\s*\{[^}]*position:\s*relative/s);
  assert.match(css, /\.rv-avatar img\s*\{[^}]*position:\s*absolute[^}]*inset:\s*0/s);
});

test('preenche a faixa no desktop e deixa a próxima avaliação visível no mobile', () => {
  assert.equal(typeof model.layout, 'function');
  for (const width of [1440, 1366, 768]) {
    const geometry = model.layout(width);
    const occupied = geometry.leftPad + geometry.cardsPerView * geometry.cardWidth + (geometry.cardsPerView - 1) * geometry.gap;
    assert.ok(Math.abs(occupied - width) < 0.001, `${width}px precisa terminar na borda direita`);
  }
  const mobile = model.layout(375);
  assert.equal(mobile.cardsPerView, 1);
  assert.ok(mobile.leftPad + mobile.cardWidth + mobile.gap < 375, 'o próximo card deve aparecer no celular');
  assert.equal(model.layout(1440).leftPad, 40);
  assert.equal(mobile.leftPad, 16);
});

test('prende o card à esquerda, sobrepõe os próximos e limita a inclinação', () => {
  assert.equal(typeof model.cardPosition, 'function');
  const geometry = model.layout(1440);
  const total = geometry.step * 8;
  const pinned = model.cardPosition(0, 40, geometry, total);
  const incoming = model.cardPosition(1, 40, geometry, total);
  assert.equal(pinned.x, geometry.leftPad);
  assert.equal(pinned.zIndex, 1);
  assert.equal(incoming.zIndex, 2);
  assert.ok(Math.abs(pinned.rotation) <= 4);
  assert.ok(Math.abs(incoming.rotation) <= 4);
  assert.equal(model.cardPosition(1, 40, geometry, total, true).rotation, 0);
});

test('limita atualizações aos cards visíveis e pausa frames quando não há movimento', () => {
  for (const reviewModel of [model, require('./reviews-carousel-model.js')]) {
    const geometry = reviewModel.layout(390);
    const pinned = reviewModel.cardPosition(0, 20, geometry, geometry.step * 12);
    const farAway = reviewModel.cardPosition(8, 20, geometry, geometry.step * 12);
    assert.equal(reviewModel.isCardInViewport(pinned, geometry), true);
    assert.equal(reviewModel.isCardInViewport(farAway, geometry), false);
    assert.equal(reviewModel.shouldRunFrames(new Set(), false, false), true);
    assert.equal(reviewModel.shouldRunFrames(new Set(['hover']), false, false), false);
    assert.equal(reviewModel.shouldRunFrames(new Set(['modal']), false, false), false);
    assert.equal(reviewModel.shouldRunFrames(new Set(['arrow']), false, true), true);
    assert.equal(reviewModel.shouldRunFrames(new Set(), true, true), false);
  }
});

test('reserva espaço vertical para a sombra suave sem perder o recorte lateral', () => {
  assert.match(css, /\.rv-stage\s*\{[^}]*--rv-shadow-space-top:\s*40px;[^}]*--rv-shadow-space-bottom:\s*50px;/s);
  assert.match(css, /\.rv-stage\s*\{[^}]*padding:\s*var\(--rv-shadow-space-top\)\s+0\s+var\(--rv-shadow-space-bottom\);[^}]*overflow:\s*hidden;/s);
  assert.match(css, /\.rv-reviews\s*\{[^}]*background:\s*var\(--color-surface\)/s);
  assert.match(css, /--rv-card-surface:\s*#ffffff/);
  assert.match(css, /\.rv-card\s*\{[^}]*border:\s*0;[^}]*background:\s*var\(--rv-card-surface\);[^}]*box-shadow:\s*0 1px 2px rgba\(77,53,40,\.05\),\s*0 10px 24px -12px rgba\(77,53,40,\.16\);/s);
  assert.doesNotMatch(css.match(/\.rv-card\s*\{[^}]*\}/s)?.[0] || '', /background:\s*rgba\(/);
  assert.match(css, /\.rv-card\.rv-is-pinned\s*\{[^}]*box-shadow:/s);
  assert.match(controller, /classList\.toggle\('rv-is-pinned',\s*position\.natural <= 0\)/);
});

test('aproxima avaliações e localização com ritmo vertical compacto', () => {
  assert.match(css, /\.rv-reviews\s*\{[^}]*padding:\s*clamp\(92px,\s*9vw,\s*136px\)\s+0\s+clamp\(48px,\s*4vw,\s*64px\)/s);
  const locationCss = read('location.css');
  assert.match(locationCss, /\.loc-section\s*\{[^}]*padding:\s*clamp\(48px,\s*5vw,\s*72px\)\s+var\(--space-page\)/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*\.rv-reviews\s*\{\s*padding:\s*76px 0 48px;/s);
  assert.match(locationCss, /@media\s*\(max-width:\s*600px\)[\s\S]*\.loc-section\s*\{\s*padding:\s*56px 20px 68px;/s);
});

test('iguala o respiro acima e abaixo dos cards e usa cantos quadrados', () => {
  const ratingBottom = Number(css.match(/\.rv-rating\s*\{[^}]*margin:\s*18px 0 (\d+)px;/s)?.[1]);
  const topSpace = Number(css.match(/--rv-shadow-space-top:\s*(\d+)px/)?.[1]);
  const bottomSpace = Number(css.match(/--rv-shadow-space-bottom:\s*(\d+)px/)?.[1]);
  const navTop = Number(css.match(/\.rv-nav\s*\{[^}]*margin-top:\s*(\d+)px;/s)?.[1]);
  assert.equal(ratingBottom + topSpace, bottomSpace + navTop);
  assert.match(css, /\.rv-card\s*\{[^}]*border-radius:\s*0;/s);
  assert.match(css, /\.rv-dialog\s*\{[^}]*border-radius:\s*0;/s);
  assert.match(css, /\.rv-listing\s*\{[^}]*border-radius:\s*0;/s);
});

test('duplica avaliações até o salto do loop ficar fora da tela e cria iniciais', () => {
  assert.equal(typeof model.fillLoop, 'function');
  assert.equal(typeof model.avatarInitial, 'function');
  const geometry = model.layout(1440);
  const filled = model.fillLoop([1, 2], geometry.step, 1440);
  assert.ok((filled.length - 1) * geometry.step >= 1440 + geometry.step);
  assert.deepEqual(filled.slice(0, 4), [1, 2, 1, 2]);
  assert.equal(model.avatarInitial('  Maria Silva'), 'M');
  assert.equal(model.avatarInitial(''), '?');
});

test('preserva a física do protótipo e interrompe frames fora da tela ou em segundo plano', () => {
  assert.match(controller, /SPEED\s*=\s*0\.9/);
  assert.match(controller, /DRAG_THRESHOLD\s*=\s*6/);
  assert.match(controller, /FRICTION\s*=\s*0\.94/);
  assert.match(controller, /RESUME_DELAY\s*=\s*1500/);
  assert.match(controller, /new IntersectionObserver/);
  assert.match(controller, /document\.addEventListener\(['"]visibilitychange/);
  assert.match(controller, /cancelAnimationFrame\(/);
  assert.match(controller, /lastFrame\s*=\s*0/);
});

test('pausa por hover, foco, arraste e modal sem confundir os motivos', () => {
  assert.match(controller, /pauseReasons\s*=\s*new Set/);
  for (const reason of ['hover', 'focus', 'drag', 'modal', 'offscreen', 'hidden']) assert.match(controller, new RegExp(`["']${reason}["']`));
  assert.match(controller, /addEventListener\(['"]focusin/);
  assert.match(controller, /addEventListener\(['"]focusout/);
  assert.match(controller, /relatedTarget/);
  assert.match(controller, /performance\.now\(\)\s*\+\s*RESUME_DELAY/);
  assert.match(controller, /keyboardFocus/);
  assert.match(controller, /event\.key\s*===\s*['"]Tab['"]/);
  assert.match(controller, /if\s*\(keyboardFocus\)\s*pause\(['"]focus['"]\)/);
  assert.match(controller, /resume\(['"]modal['"]\);/);
  assert.doesNotMatch(controller, /resume\(['"]modal['"],\s*RESUME_DELAY\)/);
});

test('cards, arraste e modais mantêm as interações e acessibilidade aprovadas', () => {
  assert.match(css, /-webkit-line-clamp:\s*3/);
  assert.match(controller, /scrollHeight\s*>\s*text\.clientHeight\s*\+\s*1/);
  assert.match(controller, /setPointerCapture/);
  assert.match(controller, /preventDefault\(\)/);
  assert.match(controller, /event\.key\s*===\s*["']Escape["']/);
  assert.match(controller, /trapFocus/);
  assert.equal((html.match(/class="rv-modal-close"/g) || []).length, 2);
  assert.match(controller, /querySelector\('\.rv-modal-close'\)/);
  assert.match(controller, /target\s*=\s*["']_blank["']/);
  assert.match(controller, /rel\s*=\s*["']noopener noreferrer["']/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});
