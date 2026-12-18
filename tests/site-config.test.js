const { test } = require('node:test');
const assert = require('node:assert/strict');

const SiteConfig = require('../js/site-config.js');

test('resolve todas as páginas oficiais a partir da origem local canônica', () => {
  assert.equal(SiteConfig.local.origin, 'http://localhost:8765');
  assert.equal(SiteConfig.resolvePage('home'), 'http://localhost:8765/index.html');
  assert.equal(SiteConfig.resolvePage('search'), 'http://localhost:8765/busca.html');
  assert.equal(SiteConfig.resolvePage('experiences'), 'http://localhost:8765/experiencias.html');
  assert.equal(SiteConfig.resolvePage('gastronomy'), 'http://localhost:8765/gastronomia.html');
  assert.equal(SiteConfig.resolvePage('contact'), 'http://localhost:8765/contato.html');
});

test('classifica a origem local oficial separadamente de endereços locais divergentes', () => {
  assert.equal(SiteConfig.classifyOrigin('http://localhost:8765'), 'canonical-local');
  assert.equal(SiteConfig.classifyOrigin('http://localhost:8766'), 'noncanonical-local');
  assert.equal(SiteConfig.classifyOrigin('http://127.0.0.1:8765'), 'noncanonical-local');
  assert.equal(SiteConfig.classifyOrigin('file:///C:/site/index.html'), 'file');
  assert.equal(SiteConfig.classifyOrigin('https://quintadoslaranjais.com.br'), 'production');
});

test('falha de forma clara quando uma página não pertence ao catálogo', () => {
  assert.throws(() => SiteConfig.resolvePage('missing'), /Página desconhecida: missing/);
});

test('informa se a origem atual é a esperada para configurar no Geoapify', () => {
  assert.deepEqual(SiteConfig.services.geoapify.requiredDevelopmentOrigins, ['http://localhost:8765']);

  assert.deepEqual(SiteConfig.diagnoseOrigin('http://localhost:8765'), {
    kind: 'canonical-local',
    isCanonicalLocal: true,
    geoapifyOriginExpected: true,
    recommendedOrigin: 'http://localhost:8765'
  });
  assert.deepEqual(SiteConfig.diagnoseOrigin('http://localhost:8766'), {
    kind: 'noncanonical-local',
    isCanonicalLocal: false,
    geoapifyOriginExpected: false,
    recommendedOrigin: 'http://localhost:8765'
  });
});
