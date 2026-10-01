const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');

test('a seção de experiências fica após os chalés e o menu abre a página editorial', () => {
  const chaletsStart = html.indexOf('<section class="chalets"');
  const experiencesStart = html.indexOf('<section class="experiences" id="experiencias"');

  assert.ok(chaletsStart >= 0, 'a seção de chalés precisa existir');
  assert.ok(experiencesStart > chaletsStart, 'experiências deve vir depois dos chalés');
  assert.match(html, /href="experiencias\.html"/);
  assert.match(html, /aria-labelledby="experiences-title"/);
});

test('apresenta os três momentos com imagens otimizadas e carregamento adiado', () => {
  assert.match(html, /Experiências que fazem o tempo desacelerar\./);
  assert.match(html, /Banho entre o verde/);
  assert.match(html, /Sabores da Quinta/);
  assert.match(html, /Noites ao redor do fogo/);

  const experienceImages = [...html.matchAll(/<img class="experience-card-image"[^>]+>/g)].map(([tag]) => tag);
  assert.equal(experienceImages.length, 3);
  for (const tag of experienceImages) {
    assert.match(tag, /src="[^"]+\.webp"/);
    assert.match(tag, /loading="lazy"/);
    assert.match(tag, /decoding="async"/);
    assert.match(tag, /width="\d+" height="\d+"/);
  }
});

test('usa a nova imagem panorâmica otimizada como cenário principal', () => {
  assert.match(html, /<img class="experiences-background" src="assets\/experiencias\/jardim-spa-principal\.webp" alt="" width="1916" height="821" loading="lazy" decoding="async" aria-hidden="true" \/>/);
});

test('o menu e o painel abrem a página completa de experiências', () => {
  assert.match(html, /<a class="nav-link" href="experiencias\.html">Experiências<\/a>/);
  assert.match(html, /<a class="experiences-button" href="experiencias\.html">/);
  assert.match(html, /Ver todas as experiências/);
  assert.doesNotMatch(html, /<button class="experiences-button"[^>]+disabled/);
});

test('o painel de experiências e seus elementos usam cantos retos', () => {
  assert.match(css, /\.experiences-panel\s*\{[^}]*border-radius:\s*0/s);
  assert.match(css, /\.experiences-panel::before\s*\{[^}]*border-radius:\s*0/s);
  assert.match(css, /\.experience-card\s*\{[^}]*border-radius:\s*0/s);
  assert.match(css, /\.experience-card-image\s*\{[^}]*border-radius:\s*0/s);
});

test('a animação da seção é rearmada sempre que ela sai da tela', () => {
  assert.equal((html.match(/data-reveal-repeat/g) || []).length, 5);
  assert.match(script, /const repeatReveal = entry\.target\.hasAttribute\('data-reveal-repeat'\)/);
  assert.match(script, /if \(!repeatReveal\) revealObserver\.unobserve\(entry\.target\)/);
  assert.match(script, /else if \(repeatReveal\)\s*\{\s*entry\.target\.classList\.remove\('is-visible'\)/s);
});

test('o layout é imersivo, responsivo e possui fallback para o vidro', () => {
  assert.match(css, /\.experiences\s*\{[^}]*min-height:\s*max\(640px,\s*82svh\)/s);
  assert.match(css, /\.experiences-layout\s*\{[^}]*grid-template-columns:/s);
  assert.match(css, /\.experiences-panel\s*\{[^}]*backdrop-filter:\s*blur\(/s);
  assert.match(css, /@supports\s+not\s+\(backdrop-filter:\s*blur\(1px\)\)/);
  assert.match(css, /@media\s+\(max-width:\s*900px\)[\s\S]*?\.experiences-layout\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(css, /@media\s+\(max-width:\s*900px\)[\s\S]*?\.experiences\s*\{[^}]*min-height:\s*100svh/s);
  assert.match(css, /@media\s+\(max-width:\s*600px\)[\s\S]*?\.experiences-background\s*\{\s*object-position:\s*48% center;\s*\}/s);
  assert.match(css, /\.experiences\s*\{[^}]*scroll-margin-top:/s);
});
