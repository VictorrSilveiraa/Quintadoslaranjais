const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./experiencias.html', 'utf8');
const css = fs.readFileSync('./experiencias-page.css', 'utf8');

test('somente Ubajara mantém um indicador informativo no módulo mobile', () => {
  assert.doesNotMatch(html, /class="experience-mobile-tag"/);
  assert.match(html, /class="destination-proximity"[\s\S]*?A cerca de 1 hora de carro da Quinta/);
  assert.match(html, /class="experience-mobile-subtitle"[^>]*>Um passeio nos arredores da sua hospedagem\.<\/p>/);
});

test('o módulo mobile fixa ritmo, imagens e CTAs sem alterar o desktop', () => {
  const mobileStart = css.lastIndexOf('@media (max-width: 600px)');
  assert.ok(mobileStart >= 0);
  const mobile = css.slice(mobileStart);

  assert.match(mobile, /\.experience-page-sequence\s*\{[^}]*padding:\s*0 20px 64px/s);
  assert.match(mobile, /\.experience-story,[\s\S]*?\{[^}]*padding:\s*64px 0/s);
  assert.match(mobile, /\.experience-story \+ \.experience-story\s*\{[^}]*border-top:\s*1px solid/s);
  assert.match(mobile, /\.experience-story h2,[\s\S]*?\{[^}]*font-size:\s*clamp\(30px,/s);
  assert.match(mobile, /\.experience-story \.breakfast-main,[\s\S]*?\.experience-story \.destination-landscape\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*3/s);
  assert.match(mobile, /\.experience-story \.breakfast-main,[\s\S]*?border-radius:\s*0/s);
  assert.match(mobile, /\.breakfast-details figure,[\s\S]*?\.restaurant-details figure\s*\{[^}]*aspect-ratio:\s*1/s);
  assert.match(mobile, /\.breakfast-details figure,[\s\S]*?border-radius:\s*0/s);
  assert.match(mobile, /\.destination-proximity\s*\{[^}]*border:\s*0[^}]*background:\s*transparent/s);
  assert.match(mobile, /\.experience-story--destination\s*\{[^}]*background:\s*transparent/s);
  assert.match(mobile, /\.restaurant-reservation-link,[\s\S]*?\.experience-page-cta-link\s*\{[^}]*width:\s*100%[^}]*min-height:\s*52px/s);
});
