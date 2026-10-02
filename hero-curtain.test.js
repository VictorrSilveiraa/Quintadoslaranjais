const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./styles.css', 'utf8');
const script = fs.readFileSync('./script.js', 'utf8');

test('hero permanece fixa durante a abertura da cortina', () => {
  assert.match(css, /\.hero\s*\{[\s\S]*?position:\s*sticky;[\s\S]*?top:\s*0;[\s\S]*?height:\s*100svh;[\s\S]*?z-index:\s*0;/);
  assert.doesNotMatch(css, /\.hero\s*\{[^}]*min-height:\s*(?:700px|max\(700px,\s*100svh\))/);
  assert.doesNotMatch(css, /@media \(max-width:\s*900px\)[\s\S]*?\.hero\s*\{[^}]*min-height:\s*780px/);
  assert.doesNotMatch(css, /@media \(max-width:\s*600px\)[\s\S]*?\.hero\s*\{[^}]*min-height:\s*850px/);
});

test('folha de conteúdo cobre a hero sem esconder o cabeçalho', () => {
  assert.match(html, /<body class="home-page">/);
  assert.match(css, /\.site-header\s*\{[\s\S]*?z-index:\s*10;/);
  assert.match(css, /\.home-page \.site-header\s*\{\s*z-index:\s*20;\s*\}/);
  assert.match(css, /\.hero\s*~\s*section\s*\{[\s\S]*?position:\s*relative;[\s\S]*?z-index:\s*10;/);
  assert.match(css, /\.highlights\s*\{[^}]*border-radius:\s*24px 24px 0 0;[^}]*background:\s*var\(--color-paper\);/);
});

test('camada de escurecimento pertence à hero e não cobre seus controles', () => {
  assert.match(html, /<span class="hero-curtain-shade" aria-hidden="true"><\/span>/);
  assert.match(css, /\.hero-curtain-shade\s*\{[\s\S]*?opacity:\s*var\(--hero-curtain-shade,\s*0\);/);
  assert.match(css, /\.hero-content\s*\{[^}]*z-index:\s*2;/);
});

test('progresso da cortina usa rAF e termina em 75% da altura sem estreitar a hero', () => {
  assert.match(html, /<link rel="stylesheet" href="styles\.css\?v=[^"]+" \/>/);
  assert.match(html, /<script src="script\.js\?v=[^"]+"><\/script>/);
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
