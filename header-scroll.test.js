const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const nav = fs.readFileSync('./site-nav.js', 'utf8');
const home = fs.readFileSync('./index.html', 'utf8');

test('na página inicial o cabeçalho só fica branco quando a folha cobre toda a hero visível', () => {
  assert.match(nav, /const curtainSection = document\.body\.classList\.contains\('home-page'\)\s*\?\s*document\.querySelector\('\.highlights'\)/);
  assert.match(nav, /curtainSection\.getBoundingClientRect\(\)\.top <= siteHeader\.offsetHeight/);
  assert.match(nav, /curtainSection\s*\?\s*[^:]+\s*:\s*window\.scrollY > 24/);
  assert.match(home, /<script src="site-nav\.js\?v=20261001-hero-boundary"><\/script>/);
});

test('demais páginas preservam o gatilho curto existente', () => {
  assert.match(nav, /window\.scrollY > 24/);
});
