const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./experiencias.html', 'utf8');
const css = fs.readFileSync('./css/experiencias-page.css', 'utf8');

test('os roteiros substituem o indicador isolado de Ubajara por contexto editorial', () => {
  assert.doesNotMatch(html, /class="experience-mobile-tag"/);
  assert.doesNotMatch(html, /class="destination-proximity"/);
  assert.match(html, /id="vicosa-do-ceara"/);
  assert.match(html, /id="serra-da-ibiapaba"/);
  assert.match(html, /id="parque-ubajara"/);
});

test('o módulo mobile fixa ritmo, imagens e CTAs sem alterar o desktop', () => {
  const mobileStart = css.indexOf('@media (max-width: 600px)');
  assert.ok(mobileStart >= 0);
  const mobile = css.slice(mobileStart);

  assert.match(mobile, /\.experience-page-sequence\s*\{[^}]*padding:\s*0 20px 64px/s);
  assert.match(mobile, /\.experience-story,[\s\S]*?\{[^}]*padding:\s*64px 0/s);
  assert.match(mobile, /\.experience-story \+ \.experience-story\s*\{[^}]*border-top:\s*1px solid/s);
  assert.match(mobile, /\.experience-story h2,[\s\S]*?\{[^}]*font-size:\s*clamp\(30px,/s);
  assert.match(mobile, /\.experience-story \.breakfast-main,[\s\S]*?\.experience-story \.jacuzzi-main\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*3/s);
  assert.match(mobile, /\.experience-story \.breakfast-main,[\s\S]*?border-radius:\s*0/s);
  assert.match(mobile, /\.breakfast-details figure,[\s\S]*?\.restaurant-details figure\s*\{[^}]*aspect-ratio:\s*1/s);
  assert.match(mobile, /\.breakfast-details figure,[\s\S]*?border-radius:\s*0/s);
  assert.match(mobile, /\.restaurant-reservation-link,[\s\S]*?\.experience-page-cta-link\s*\{[^}]*width:\s*100%[^}]*min-height:\s*52px/s);
  assert.match(mobile, /\.route-chapter\s*\{[^}]*padding-left:\s*20px/s);
  assert.match(mobile, /\.route-help-link\s*\{[^}]*width:\s*100%[^}]*min-height:\s*52px/s);
  assert.match(mobile, /\.day-trip-gallery\s*\{[^}]*grid-template-columns:\s*1fr[^}]*height:\s*auto/s);
  assert.match(mobile, /\.day-trip-gallery \.day-trip-photo--detail\s*\{\s*display:\s*none/s);
});

test('o CSS não guarda regras da antiga seção de destino, que saiu da página', () => {
  assert.doesNotMatch(html, /destination-|experience-story--destination/);
  assert.doesNotMatch(css, /\.destination-|\.experience-story--destination/);
});
