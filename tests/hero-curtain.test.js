const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./css/styles.css', 'utf8');
const script = fs.readFileSync('./js/script.js', 'utf8');
const mobileHero = path.join(path.join(__dirname, '..'), 'assets', 'performance', 'hero-mobile-828.avif');

test('hero permanece fixa durante a abertura da cortina', () => {
  assert.match(css, /\.hero\s*\{[\s\S]*?position:\s*sticky;[\s\S]*?top:\s*0;[\s\S]*?height:\s*100svh;[\s\S]*?z-index:\s*0;/);
  assert.doesNotMatch(css, /\.hero\s*\{[^}]*min-height:\s*(?:700px|max\(700px,\s*100svh\))/);
  assert.doesNotMatch(css, /@media \(max-width:\s*900px\)[\s\S]*?\.hero\s*\{[^}]*min-height:\s*780px/);
  assert.doesNotMatch(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero\s*\{[^}]*min-height:\s*850px/);
});

test('mobile preserva a cortina sticky e suspende sua pintura após a transição', () => {
  assert.doesNotMatch(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero\s*\{[^}]*position:\s*relative;/);
  assert.match(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero\.is-render-suspended\s*\{[^}]*visibility:\s*hidden;/);
  assert.match(script, /shouldSuspendStickyHero/);
});

test('folha de conteúdo cobre a hero sem esconder o cabeçalho', () => {
  assert.match(html, /<body class="home-page">/);
  const headerCss = fs.readFileSync('./css/site-menu.css', 'utf8');
  assert.match(headerCss, /\.site-header\s*\{[\s\S]*?z-index:\s*10;/);
  assert.match(headerCss, /\.home-page \.site-header\s*\{\s*z-index:\s*20;\s*\}/);
  assert.match(css, /\.hero\s*~\s*section\s*\{[\s\S]*?position:\s*relative;[\s\S]*?z-index:\s*10;/);
  assert.match(css, /\.highlights\s*\{[^}]*border-radius:\s*24px 24px 0 0;[^}]*background:\s*var\(--color-paper\);/);
});

test('camada de escurecimento pertence à hero e não cobre seus controles', () => {
  assert.match(html, /<span class="hero-curtain-shade" aria-hidden="true"><\/span>/);
  assert.match(css, /\.hero-curtain-shade\s*\{[\s\S]*?opacity:\s*var\(--hero-curtain-shade,\s*0\);/);
  assert.match(css, /\.hero-media\s*\{[^}]*z-index:\s*0;/);
  assert.match(css, /\.hero-curtain-shade\s*\{[^}]*z-index:\s*2;/);
  assert.match(css, /\.hero-content\s*\{[^}]*z-index:\s*3;/);
});

test('progresso da cortina usa rAF e termina em 75% da altura sem estreitar a hero', () => {
  assert.match(html, /<link rel="stylesheet" href="css\/styles\.css\?v=[^"]+" \/>/);
  assert.match(html, /<script src="js\/script\.js\?v=[^"]+"><\/script>/);
  assert.match(script, /const curtainHero = document\.querySelector\('\.hero'\)/);
  assert.match(script, /const curtainDistance = window\.innerHeight \* 0\.75/);
  assert.match(script, /Math\.min\(1,\s*Math\.max\(0,\s*window\.scrollY \/ curtainDistance\)\)/);
  assert.doesNotMatch(script, /--hero-curtain-scale/);
  assert.doesNotMatch(css, /\.hero\s*\{[^}]*transform:\s*scale/);
  assert.match(script, /--hero-curtain-shade[\s\S]*progress \* 0\.4/);
  assert.match(script, /requestAnimationFrame\(updateHeroCurtain\)/);
  assert.match(script, /addEventListener\('scroll',\s*scheduleHeroCurtain,\s*\{ passive: true \}\)/);
});

test('movimento reduzido mantém a hero estática', () => {
  assert.match(script, /if \(curtainHero\)[\s\S]*?if \(!prefersReducedMotion\)[\s\S]*?--hero-curtain-shade/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.hero\s*\{[^}]*--hero-curtain-shade:\s*0;/);
});

test('mobile usa a fotografia vertical otimizada sem alterar a imagem do desktop', () => {
  assert.ok(fs.existsSync(mobileHero), 'a fotografia AVIF da hero mobile precisa existir');
  const bytes = fs.readFileSync(mobileHero);
  assert.equal(bytes.subarray(4, 12).toString('ascii'), 'ftypavif');
  assert.match(html, /<source media="\(max-width: 600px\)" type="image\/avif" srcset="assets\/performance\/hero-mobile-480\.avif 480w, assets\/performance\/hero-mobile-828\.avif 828w"/);
  assert.match(html, /<source type="image\/webp" srcset="assets\/performance\/hero-desktop-1280\.webp 1280w, assets\/performance\/hero-desktop-1672\.webp 1672w"/);
  assert.match(css, /\.hero-media img\s*\{[^}]*object-position:\s*center right/);
  assert.match(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero-media img\s*\{[^}]*object-position:\s*center center/);
});

test('mobile exibe só o título sobre a foto e preserva a busca', () => {
  assert.match(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero-content \.hero-description,\s*\.hero-content \.hero-actions\s*\{ display: none; \}/);
  // A sobrelinha agora faz parte do <h1>: some da tela no celular, mas fica para leitores de tela e buscadores.
  assert.match(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero-content \.hero-kicker\s*\{[^}]*clip: rect\(0, 0, 0, 0\)/);
  assert.match(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero h1\s*\{[^}]*text-shadow:/);
  assert.match(css, /@media \(max-width:\s*600px\)[\s\S]*?\.home-page \.hero \.booking-bar\s*\{[^}]*min-height: 136px/);
});
