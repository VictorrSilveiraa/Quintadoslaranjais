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
  assert.match(html, /<h2 id="experiences-title"[^>]*>\s*<span>Experiências que<\/span>\s*<span>fazem o tempo<\/span>\s*<span>desacelerar\.<\/span>\s*<\/h2>/);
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

test('organiza o título do banner em três linhas no desktop e mantém a leitura fluida no mobile', () => {
  assert.match(css, /@media\s*\(min-width:\s*761px\)[\s\S]*?\.experiences-intro h2 > span\s*\{[\s\S]*?display:\s*block;[\s\S]*?white-space:\s*nowrap;/);
});

test('o banner quadrado cria hierarquia tipográfica e ritmo editorial somente no mobile', () => {
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.experiences-layout\s*\{[\s\S]*?padding:\s*clamp\(34px,\s*10vw,\s*48px\)\s+22px\s+18px/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.experiences-intro\s*\{[\s\S]*?width:\s*min\(100%,\s*390px\)/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.experiences-intro h2\s*\{[\s\S]*?font-size:\s*clamp\(2\.35rem,\s*10\.5vw,\s*2\.85rem\);[\s\S]*?line-height:\s*\.98/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.experiences-intro > p:last-child\s*\{[\s\S]*?max-width:\s*29ch;[\s\S]*?margin-top:\s*16px;[\s\S]*?font-size:\s*\.875rem;[\s\S]*?line-height:\s*1\.55/);
});

test('usa a nova imagem panorâmica otimizada como cenário principal', () => {
  assert.match(html, /<img class="experiences-background"(?: data-motion="settle")? src="assets\/experiencias\/jardim-spa-principal\.webp" alt="" width="1916" height="821" loading="lazy" decoding="async" aria-hidden="true" \/>/);
  assert.match(html, /<picture class="experiences-background experiences-background--mobile"[\s\S]*?<source type="image\/avif"[\s\S]*?<img src="assets\/performance\/experiencias-mobile-768\.webp"/);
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

test('a composição de experiências entra uma vez, como um conjunto, sem animar cada card', () => {
  const experiencesMarkup = html.slice(
    html.indexOf('<section class="experiences"'),
    html.indexOf('</section>', html.indexOf('<section class="experiences"')) + '</section>'.length,
  );
  assert.doesNotMatch(experiencesMarkup, /data-reveal/);
  assert.match(experiencesMarkup, /<h2 id="experiences-title" data-motion="lines"/);
  assert.match(experiencesMarkup, /<article class="experiences-panel"[^>]*data-motion="rise"/);
  assert.match(experiencesMarkup, /<img class="experiences-background" data-motion="settle"/);
  // Uma entrada por contêiner: o painel sobe e os cards vêm junto.
  assert.doesNotMatch(experiencesMarkup, /class="experience-card"[^>]*data-motion/);
  assert.doesNotMatch(script, /data-reveal-repeat|revealObserver/);
});

test('o layout é imersivo, responsivo e possui fallback para o vidro', () => {
  assert.match(css, /\.experiences\s*\{[^}]*min-height:\s*max\(640px,\s*82svh\)/s);
  assert.match(css, /\.experiences-layout\s*\{[^}]*grid-template-columns:/s);
  assert.match(css, /\.experiences-panel\s*\{[^}]*backdrop-filter:\s*blur\(/s);
  assert.match(css, /@supports\s+not\s+\(backdrop-filter:\s*blur\(1px\)\)/);
  assert.match(css, /@media\s+\(max-width:\s*900px\)[\s\S]*?\.experiences-layout\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(css, /@media\s+\(max-width:\s*900px\)[\s\S]*?\.experiences\s*\{[^}]*min-height:\s*100svh/s);
  assert.match(css, /@media\s+\(max-width:\s*600px\)[\s\S]*?\.experiences-background--mobile\s*\{[^}]*display:\s*block[^}]*object-position:\s*center center/s);
  assert.match(css, /\.experiences\s*\{[^}]*scroll-margin-top:/s);
});
