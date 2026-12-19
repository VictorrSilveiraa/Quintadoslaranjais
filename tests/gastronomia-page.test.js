const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('Gastronomia possui página oficial e todos os acessos deixam a antiga âncora', () => {
  const SiteConfig = require('../js/site-config.js');
  assert.equal(SiteConfig.resolvePage('gastronomy'), 'http://localhost:8765/gastronomia.html');

  for (const page of ['index.html', 'experiencias.html', 'busca.html', 'contato.html']) {
    const html = read(page);
    assert.match(html, /href="\/gastronomia"/, `${page} precisa acessar a página do restaurante`);
    assert.doesNotMatch(html, /experiencias\.html#gastronomia|href="#gastronomia"/);
  }

  assert.equal(fs.existsSync(path.join(root, 'gastronomia.html')), true);
});

test('fotografias da Gastronomia usam derivados responsivos dentro do orçamento', () => {
  const assets = [
    'hero-desktop-960.webp',
    'hero-desktop-1600.webp',
    'hero-mobile-480.webp',
    'hero-mobile-828.webp',
    'ambiente-sala.webp',
    'prato-vela.webp',
    'prato-salmao.webp',
    'prato-risoto.webp'
  ];

  for (const asset of assets) {
    const assetPath = path.join(root, 'assets', 'gastronomia', asset);
    assert.equal(fs.existsSync(assetPath), true, `${asset} precisa existir`);
    assert.ok(fs.statSync(assetPath).size <= 450 * 1024, `${asset} precisa ter no máximo 450 KB`);
  }
});

test('página apresenta ambiente, horários e regras de reserva sem inventar cardápio', () => {
  const html = read('gastronomia.html');
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /Flor de Laranjeira/);
  assert.match(html, /intimista[^<]*romântico|romântico[^<]*intimista/i);
  for (const term of ['luz baixa', 'lareira', 'vinhos', 'gastronomia artesanal', 'terça-feira a domingo', 'feriados']) {
    assert.match(html, new RegExp(term, 'i'));
  }
  assert.match(html, /datetime="12:00">12h<\/time> às <time datetime="15:00">15h/);
  assert.match(html, /datetime="18:00">18h<\/time> às <time datetime="22:00">22h/);
  assert.match(html, /exceto para hóspedes|hóspedes da pousada[^<]*não precisam/i);
  assert.match(html, /data[^<]*horário[^<]*quantidade de pessoas/i);
  assert.match(html, /valor antecipado[^<]*quantidade de pessoas/i);
  assert.doesNotMatch(html, /R\$\s*\d|cardápio completo/i);
});

test('três CTAs iniciam a reserva do restaurante no WhatsApp oficial', () => {
  const html = read('gastronomia.html');
  const links = [...html.matchAll(/<a[^>]+data-restaurant-reservation[^>]+>/g)].map((match) => match[0]);
  assert.equal(links.length, 3);
  for (const link of links) {
    assert.match(link, /https:\/\/wa\.me\/5588999279960\?text=/);
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
  }
  assert.match(decodeURIComponent(links[0]), /Data:/);
  assert.match(decodeURIComponent(links[0]), /Horário:/);
  assert.match(decodeURIComponent(links[0]), /Quantidade de pessoas:/);
});

test('layout reserva enquadramentos próprios e mantém a experiência acessível no mobile', () => {
  const html = read('gastronomia.html');
  const css = read('css/gastronomia.css');
  assert.match(html, /<source[^>]+media="\(max-width: 700px\)"[^>]+hero-mobile-828\.webp/);
  assert.match(html, /hero-desktop-960\.webp 960w[^>]+hero-desktop-1600\.webp 1600w/);
  assert.match(html, /fetchpriority="high"/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
  assert.match(css, /overflow-x:\s*clip/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /:focus-visible/);
});

test('CTA flutuante aparece somente entre a hero e o encerramento, fora do menu', () => {
  const { shouldShowFloatingCta } = require('../js/gastronomia-page.js');
  assert.equal(shouldShowFloatingCta({ heroVisible: false, finalVisible: false, menuOpen: false }), true);
  assert.equal(shouldShowFloatingCta({ heroVisible: true, finalVisible: false, menuOpen: false }), false);
  assert.equal(shouldShowFloatingCta({ heroVisible: false, finalVisible: true, menuOpen: false }), false);
  assert.equal(shouldShowFloatingCta({ heroVisible: false, finalVisible: false, menuOpen: true }), false);
  assert.match(read('css/gastronomia.css'), /body\.menu-is-open\s+\.restaurant-floating-cta/);
});

test('metadados identificam o Flor de Laranjeira como restaurante com reservas', () => {
  const html = read('gastronomia.html');
  assert.match(html, /<title>Restaurante em Viçosa do Ceará: Flor de Laranjeira<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]*Flor de Laranjeira[^"]*"/);
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(json, 'a página precisa declarar dados estruturados');
  const data = JSON.parse(json)['@graph'].find((node) => node['@type'] === 'Restaurant');
  assert.ok(data, 'o grafo precisa ter o Restaurant');
  assert.equal(data.containedInPlace['@id'], 'https://quintadoslaranjaischales.com.br/#pousada');
  assert.equal(data.name, 'Flor de Laranjeira');
  assert.equal(data.acceptsReservations, true);
  assert.equal(data.openingHoursSpecification.length, 2);
});

test('hero mantém título e logo legíveis sem exibir o atalho de conteúdo', () => {
  const css = read('css/gastronomia.css');
  assert.match(css, /\.gastronomy-page\s+\.skip-link\s*\{[^}]*position:\s*fixed[^}]*transform:\s*translateY\(-200%\)/s);
  assert.match(css, /\.restaurant-brandmark\s*\{[^}]*filter:\s*none/s);
  assert.match(css, /\.restaurant-hero h1\s*\{[^}]*color:\s*var\(--color-white\)/s);
  // A logo clara sobre a fotografia vem do cabeçalho compartilhado (site-menu.css).
  assert.match(read('css/site-menu.css'), /\.site-header:not\(\.is-scrolled\) \.brand img\s*\{\s*filter:\s*brightness\(0\) invert\(1\)/);
  assert.match(read('gastronomia.html'), /data-restaurant-hero data-site-hero/);
});

test('refinamento editorial usa as fotografias nomeadas e ancora a hero à esquerda', () => {
  const html = read('gastronomia.html');
  const css = read('css/gastronomia.css');
  const assets = [
    'intro-mesa-640.webp',
    'intro-mesa-1000.webp',
    'atmosfera-fogo.webp',
    'atmosfera-vinhos.webp',
    'reservas-sala-640.webp',
    'reservas-sala-1000.webp'
  ];

  for (const asset of assets) {
    const assetPath = path.join(root, 'assets', 'gastronomia', asset);
    assert.equal(fs.existsSync(assetPath), true, `${asset} precisa existir`);
    assert.ok(fs.statSync(assetPath).size <= 450 * 1024, `${asset} precisa ter no máximo 450 KB`);
  }

  assert.match(html, /intro-mesa-640\.webp 640w[^>]+intro-mesa-1000\.webp 1000w/);
  assert.match(html, /atmosfera-fogo\.webp/);
  assert.match(html, /atmosfera-vinhos\.webp/);
  assert.match(html, /reservas-sala-640\.webp 640w[^>]+reservas-sala-1000\.webp 1000w/);
  assert.doesNotMatch(html, />A ATMOSFERA</i);
  assert.doesNotMatch(html, /restaurant-atmosphere-note|>01</);
  assert.match(css, /\.restaurant-hero-content\s*\{[^}]*justify-items:\s*start[^}]*text-align:\s*left/s);
  assert.match(css, /\.restaurant-atmosphere-intro\s*\{/);
});

test('refinamentos preservam a borda editorial, a escala da reserva e o enquadramento móvel', () => {
  const css = read('css/gastronomia.css');

  assert.match(css, /\.restaurant-hero-content\s*\{[^}]*width:\s*100%[^}]*margin:\s*0[^}]*padding:\s*170px clamp\(48px, 5\.2vw, 104px\) 96px/s);
  assert.match(css, /\.restaurant-brandmark\s*\{[^}]*margin:\s*0 0 24px/s);
  assert.match(css, /\.restaurant-atmosphere-intro\s*\{[^}]*width:\s*min\(1440px, calc\(100% - 80px\)\)[^}]*margin:\s*0 auto 68px/s);
  assert.match(css, /\.restaurant-reservations\s*\{[^}]*height:\s*clamp\(660px, 47vw, 780px\)/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.restaurant-intro-photo\s*\{[^}]*margin-inline:\s*auto/s);
});

test('hero conserva seu ritmo próprio no celular e a mídia de reservas não ultrapassa o painel no desktop', () => {
  const css = read('css/gastronomia.css');

  assert.match(css, /\.restaurant-reservations\s*\{[^}]*align-items:\s*stretch/s);
  assert.match(css, /\.restaurant-reservations-media,\s*\.restaurant-reservations-panel\s*\{[^}]*height:\s*100%[^}]*min-height:\s*0/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.restaurant-kicker\s*\{[^}]*margin-bottom:\s*10px/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.restaurant-brandmark\s*\{[^}]*margin:\s*-14px 0 8px/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.restaurant-hero-content\s*\{[^}]*margin:\s*0 auto/s);
});
