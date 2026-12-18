const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');

test('a chamada do Flor de Laranjeira integra experiências e avaliações na home', () => {
  const experiencesEnd = html.indexOf('</section>', html.indexOf('<section class="experiences"'));
  const restaurantStart = html.indexOf('<section class="restaurant-home"');
  const reviewsStart = html.indexOf('<section class="rv-reviews"');

  assert.ok(restaurantStart > experiencesEnd, 'a seção deve vir depois de experiências');
  assert.ok(restaurantStart < reviewsStart, 'a seção deve vir antes das avaliações');
  assert.match(html, /aria-labelledby="restaurant-home-title"/);
  assert.match(html, /<h2 id="restaurant-home-title"[^>]*>Flor de Laranjeira<\/h2>/);
  assert.match(html, /<a class="restaurant-home-link" href="gastronomia\.html"[^>]*>Conhecer o restaurante<\/a>/);
});

test('a seção usa o ambiente principal e dois pratos em versões responsivas otimizadas', () => {
  const section = html.slice(
    html.indexOf('<section class="restaurant-home"'),
    html.indexOf('<section class="rv-reviews"'),
  );

  for (const name of ['home-restaurante-ambiente', 'home-prato-camarao', 'home-prato-salmao']) {
    assert.match(section, new RegExp(`assets/gastronomia/${name}-960\\.webp`));
    assert.match(section, new RegExp(`assets/gastronomia/${name}-640\\.webp`));
    assert.match(section, new RegExp(`assets/gastronomia/${name}-960\\.avif`));
  }
  assert.equal((section.match(/loading="lazy"/g) || []).length, 4);
  assert.equal((section.match(/decoding="async"/g) || []).length, 4);
});

test('a composição do restaurante une o mosaico 4:3 à cópia no desktop e o reorganiza no mobile', () => {
  assert.match(css, /\.restaurant-home-inner\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1\.18fr\)\s+minmax\(360px,\s*\.82fr\)/);
  assert.match(css, /\.restaurant-home-inner\s*\{[\s\S]*?width:\s*min\(100%,\s*1600px\)/);
  assert.match(css, /\.restaurant-home-media\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(124px,\s*\.46fr\)/);
  assert.match(css, /\.restaurant-home-main-image\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*3/);
  assert.match(css, /\.restaurant-home-detail-stack\s*\{[\s\S]*?grid-template-rows:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.restaurant-home-link\s*\{[\s\S]*?min-height:\s*48px/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.restaurant-home-inner\s*\{[\s\S]*?grid-template-columns:\s*1fr/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.restaurant-home-media\s*\{[\s\S]*?grid-template-columns:\s*1fr/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.restaurant-home-detail-stack\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*?\.restaurant-home-link\s*\{[\s\S]*?width:\s*100%/);
});
