const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const css = fs.readFileSync('css/busca.css', 'utf8');
const script = fs.readFileSync('js/busca.js', 'utf8');

test('a hero da busca usa o Laranja Lima no celular e a foto da home no desktop', () => {
  const html = fs.readFileSync('busca.html', 'utf8');
  assert.match(html, /<div class="search-hero" data-site-hero>[\s\S]*?<picture class="search-hero-media" aria-hidden="true">[\s\S]*?media="\(max-width: 600px\)" type="image\/avif" srcset="assets\/performance\/chalet-lima-480\.avif 480w[^"]*chalet-lima-960\.avif 960w" sizes="480px"[\s\S]*?media="\(max-width: 600px\)" type="image\/webp" srcset="assets\/performance\/chalet-lima-480\.webp[\s\S]*?hero-desktop-1672\.webp/);
  assert.doesNotMatch(html.slice(html.indexOf('search-hero-media'), html.indexOf('search-hero-copy')), /hero-mobile/);
  assert.match(html, /class="search-hero-eyebrow">Viçosa do Ceará · Sítio Tabatinga</);
  assert.match(html, /class="search-hero-title">Encontre o seu chalé</);
  assert.ok(html.indexOf('search-hero') < html.indexOf('class="search-controls"'));
  assert.match(css, /\.search-hero::after\s*\{[\s\S]*?linear-gradient/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.search-hero-copy\s*\{\s*animation:\s*none/);
});

test('barra e resultados compartilham o mesmo container e o ritmo vertical solicitado', () => {
  assert.match(css, /\.search-controls\s*\{[\s\S]*?width:\s*min\(1150px,\s*calc\(100%\s*-\s*48px\)\);[\s\S]*?margin:\s*-44px\s+auto\s+0;[\s\S]*?padding:\s*0;/);
  assert.match(css, /\.search-hero-copy\s*\{[\s\S]*?width:\s*min\(1150px,\s*calc\(100%\s*-\s*48px\)\)/);
  assert.match(css, /\.search-results\s*\{[\s\S]*?width:\s*min\(1150px,\s*calc\(100%\s*-\s*48px\)\);[\s\S]*?padding:\s*40px\s+0\s+72px/);
});

test('barra distribui três campos equivalentes e a ação em uma superfície alinhada à home', () => {
  assert.match(css, /\.search-page\s+\.booking-bar\s*\{[\s\S]*?display:\s*grid;[\s\S]*?grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)\s+minmax\(128px,\s*\.7fr\);[\s\S]*?align-items:\s*center;[\s\S]*?min-height:\s*72px;[\s\S]*?padding:\s*10px\s+12px;[\s\S]*?border-radius:\s*0/);
  assert.match(css, /@media \(min-width: 601px\)[\s\S]*?\.search-page\s+\.booking-bar\s*\{[^}]*border-right-color:\s*transparent/);
  assert.match(css, /\.search-page\s+\.booking-bar\s*\{[\s\S]*?background:\s*#fff;[\s\S]*?box-shadow:\s*0\s+18px\s+42px\s+rgba\(46,\s*22,\s*15,\s*\.22\)/);
  assert.match(css, /@media \(min-width: 761px\) and \(max-width: 1080px\)[\s\S]*?grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)\s+max-content/);
});

test('campos alinham ícone e texto e tratam divisores e foco como uma unidade', () => {
  assert.match(css, /\.search-page\s+\.booking-field\s*\{[\s\S]*?display:\s*flex;[\s\S]*?align-items:\s*center;[\s\S]*?gap:\s*12px;[\s\S]*?height:\s*48px;[\s\S]*?padding:\s*0\s+20px;[\s\S]*?border-radius:\s*8px/);
  assert.match(css, /\.search-page\s+\.booking-field:hover\s*\{\s*background:\s*var\(--color-paper\)/);
  assert.match(css, /\.search-page\s+\.booking-field\s*\+\s*\.booking-field::before\s*\{[\s\S]*?height:\s*32px;[\s\S]*?transform:\s*translateY\(-50%\)/);
  assert.match(css, /\.search-page\s+\.booking-field:has\(:focus-visible\)\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--color-earth\);[\s\S]*?outline-offset:\s*2px/);
});

test('tipografia e ícones distinguem datas, hóspedes e ação sem mudar a lógica', () => {
  assert.match(css, /\.search-page\s+\.booking-field-body\s*\{[\s\S]*?gap:\s*4px/);
  assert.match(css, /\.search-page\s+\.booking-label\s*\{[\s\S]*?font-size:\s*\.6875rem;[\s\S]*?font-weight:\s*500;[\s\S]*?letter-spacing:\s*\.08em/);
  assert.match(css, /\.search-page\s+\.date-trigger,[\s\S]*?\.search-page\s+\.guest-trigger\s*\{[\s\S]*?font-size:\s*\.9375rem;[\s\S]*?font-weight:\s*500/);
  assert.match(css, /\.search-page\s+\.booking-field-icon\s*\{[\s\S]*?width:\s*18px;[\s\S]*?height:\s*18px;[\s\S]*?stroke-width:\s*1\.5/);
  assert.match(css, /\.search-page\s+\.date-trigger\s+\.field-chevron\s*\{\s*display:\s*none/);
  assert.match(css, /\.search-page\s+\.guest-trigger\s+\.field-chevron\s*\{[\s\S]*?margin-left:\s*auto/);
  assert.match(script, /booking-field-icon--checkout/);
  assert.match(script, /search-submit-icon/);
});

test('o título dos resultados usa escala mais contida e alinha a quantidade à frase', () => {
  assert.match(css, /\.search-intro h1\s*\{[\s\S]*?font:\s*var\(--font-weight-editorial\)\s*clamp\(2\.25rem,\s*2\.8vw,\s*3rem\)\/1\.08/);
  assert.match(css, /\.search-result-count\s*\{[\s\S]*?position:\s*relative;[\s\S]*?top:\s*-\.04em;[\s\S]*?font-variant-numeric:\s*lining-nums\s+tabular-nums/);
  assert.match(script, /search-result-count/);
  assert.match(script, /title\.replaceChildren\(count,/);
});

test('botão de atualização ocupa toda a coluna direita, usa tipografia compacta em caps lock e mantém foco visível', () => {
  assert.match(css, /\.search-page\s+\.button-search\s*\{[\s\S]*?position:\s*relative;[\s\S]*?z-index:\s*1;[\s\S]*?width:\s*calc\(100% \+ 14px\);[\s\S]*?height:\s*auto;[\s\S]*?align-self:\s*stretch;[\s\S]*?margin:\s*-11px\s+-13px\s+-11px\s+0;[\s\S]*?border-right-color:\s*transparent;[\s\S]*?padding:\s*0\s+20px;[\s\S]*?border-radius:\s*0;[\s\S]*?font-size:\s*12px;[\s\S]*?font-weight:\s*500[\s\S]*?text-transform:\s*uppercase/);
  assert.match(css, /\.search-page\s+\.button-search\s*>\s*span\s*\{[\s\S]*?font-size:\s*12px;[\s\S]*?font-weight:\s*500[\s\S]*?white-space:\s*nowrap/);
  assert.match(css, /\.search-page\s+\.search-submit-icon\s*\{[\s\S]*?width:\s*18px;[\s\S]*?height:\s*18px/);
  assert.match(css, /\.search-page\s+\.button-search:focus-visible\s*\{[\s\S]*?outline:\s*2px\s+solid\s+var\(--color-earth\);[\s\S]*?outline-offset:\s*2px/);
});

test('em até 760px a barra permanece visível e ocupa três linhas', () => {
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.search-page\s+\.booking-bar\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?booking-field--checkin[\s\S]*?grid-column:\s*1[\s\S]*?booking-field--checkout[\s\S]*?grid-column:\s*2/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?booking-field--guests[\s\S]*?grid-column:\s*1\s*\/\s*-1[\s\S]*?button-search[\s\S]*?grid-column:\s*1\s*\/\s*-1/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?booking-dock-mobile-toggle\s*\{\s*display:\s*none/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.search-page\s+\.booking-field\s*\{[\s\S]*?height:\s*62px;[\s\S]*?border:\s*1px\s+solid\s+var\(--color-line\);[\s\S]*?background:\s*var\(--color-surface\)/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.booking-field\s*\+\s*\.booking-field::before,\s*\.search-page\s+\.booking-field--guests::after\s*\{\s*display:\s*none/);
  assert.doesNotMatch(css, /search-controls:not\(\.is-mobile-expanded\)[\s\S]*?booking-field/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.search-page\s+\.button-search\s*\{[\s\S]*?min-height:\s*52px;[\s\S]*?margin:\s*4px\s+0\s+0;[\s\S]*?border-color:\s*var\(--color-primary\)\s*!important/);
});

test('calendários não mostram aviso de carregamento que faz o conteúdo pular', () => {
  for (const file of ['js/booking-controller.js', 'js/chalet-details.js']) {
    const source = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /Consultando o(s)? calendário/, file);
    assert.match(source, /availabilityNotice\.textContent = availability\.status === 'unknown'/, file);
  }
});
