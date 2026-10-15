const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const pagePath = path.join(root, 'experiencias.html');
const cssPath = path.join(root, 'experiencias-page.css');
const scriptPath = path.join(root, 'experiencias-page.js');
const serverPath = path.join(root, 'serve-lan.cjs');

const read = (file) => fs.readFileSync(file, 'utf8');

test('a página editorial apresenta as experiências da Quinta e os dois roteiros da serra', () => {
  assert.ok(fs.existsSync(pagePath), 'experiencias.html precisa existir');
  const html = read(pagePath);

  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<h1[^>]*>\s*<span>Experiências para<\/span>\s*<span>viver sem pressa\.<\/span>\s*<\/h1>/);
  for (const id of ['cafe-da-manha', 'jacuzzi-rustica', 'fogueira', 'vicosa-do-ceara', 'serra-da-ibiapaba']) {
    assert.match(html, new RegExp(`<section[^>]+id="${id}"`));
  }
  assert.match(html, /<li[^>]+id="parque-ubajara"/);
  assert.match(html, /Parque Nacional de Ubajara/);
  assert.doesNotMatch(html, /distância|horário de funcionamento|Google Maps/i);
});

test('a página de experiências não duplica o convite do restaurante independente', () => {
  const html = read(pagePath);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.doesNotMatch(main, /id="gastronomia"/);
  assert.doesNotMatch(main, /restaurant-teaser|Flor de Laranjeira/);
  const script = read(scriptPath);
  assert.doesNotMatch(script, /gastronomyIsActive|gastronomyNavLink|key: 'gastronomia'/);
});

test('a navegação mantém Experiências ativa e retorna às seções da página inicial', () => {
  const html = read(pagePath);

  assert.match(html, /class="nav-link is-active" href="experiencias\.html" aria-current="page">Experiências<\/a>/);
  assert.match(html, /href="index\.html#inicio"/);
  assert.match(html, /href="index\.html#acomodacoes"/);
  assert.match(html, /href="index\.html#reservas"[^>]*>Reservar<\/a>/);
  assert.match(html, /href="index\.html#reservas"[^>]*>\s*Planejar minha estadia/s);
  assert.match(html, /href="gastronomia\.html">Gastronomia<\/a>/);
  assert.doesNotMatch(html, />Galeria<\//);
  assert.match(html, /<a class="nav-link" href="contato\.html">Contato<\/a>/);
  assert.doesNotMatch(html, /index\.html#(?:gastronomia|galeria|contato)/);
});

test('as composições preservam o JPG original da fogueira e usam WebP nas demais experiências', () => {
  const html = read(pagePath);
  const sections = [...html.matchAll(/<section class="experience-story[^"]*"[^>]*>[\s\S]*?<\/section>/g)].map(([section]) => section);

  assert.equal(sections.length, 3);
  for (const section of sections) {
    const images = [...section.matchAll(/<img\b[^>]*>/g)].map(([image]) => image);
    const photos = images.filter(image => !image.includes('class="restaurant-logo"'));
    assert.ok(photos.length >= 1 && photos.length <= 3, 'cada experiência deve ter entre uma e três fotografias');
    assert.doesNotMatch(section, /<a[^>]*>[\s\S]*?<img|<button[^>]*>[\s\S]*?<img/);
    for (const image of images) {
      if (section.includes('id="fogueira"')) {
        assert.match(image, /src="assets\/experiencias\/fogueira\/fogueira-original\.jpg"/);
        assert.doesNotMatch(image, /srcset=/);
      } else {
        assert.match(image, /src="[^"]+\.webp"/);
      }
      assert.match(image, /loading="lazy"/);
      assert.match(image, /decoding="async"/);
      assert.match(image, /width="\d+" height="\d+"/);
    }
  }
});

test('a experiência de imersão usa a nova linguagem e a fotografia tropical otimizada', () => {
  const html = read(pagePath);
  const jacuzzi = html.slice(html.indexOf('id="jacuzzi-rustica"'), html.indexOf('id="vicosa-do-ceara"'));

  assert.match(jacuzzi, /Sua banheira natural de imersão/);
  assert.match(jacuzzi, /uma banheira natural de imersão/);
  assert.match(jacuzzi, /banheira-natural-960\.webp/);
  assert.match(jacuzzi, /type="image\/avif"/);
  assert.doesNotMatch(jacuzzi, /Sua jacuzzi entre o verde/);
});

test('a página carrega somente o script próprio e oferece animações recorrentes', () => {
  const html = read(pagePath);
  assert.match(html, /<link rel="stylesheet" href="styles\.css/);
  assert.match(html, /<link rel="stylesheet" href="experiencias-page\.css/);
  assert.match(html, /<script src="experiencias-page\.js/);
  assert.doesNotMatch(html, /<script src="script\.js/);
  assert.ok(fs.existsSync(scriptPath), 'experiencias-page.js precisa existir');

  const script = read(scriptPath);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /data-reveal-repeat/);
  assert.match(script, /classList\.remove\('is-visible'\)/);
  assert.match(script, /prefers-reduced-motion: reduce/);
});

test('o layout alterna composições, adapta-se ao mobile e evita rolagem horizontal', () => {
  assert.ok(fs.existsSync(cssPath), 'experiencias-page.css precisa existir');
  const css = read(cssPath);

  assert.match(css, /\.experience-story\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /\.experience-story--reverse/);
  assert.match(css, /\.experience-story--cinematic/);
  assert.match(css, /overflow-x:\s*clip/);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.experience-story[^}]*grid-template-columns:\s*1fr/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /\.experience-page-kicker,[\s\S]*?color:\s*var\(--color-accent\)/s);
  assert.match(css, /\.experience-story--cinematic h2\s*\{[^}]*color:\s*var\(--color-forest\)/s);
});

test('o menu da página inicial liga Gastronomia ao conteúdo real e omite a aba de galeria', () => {
  const home = read(path.join(root, 'index.html'));
  const homeScript = read(path.join(root, 'site-nav.js'));

  assert.match(home, /href="gastronomia\.html">Gastronomia<\/a>/);
  assert.doesNotMatch(home, />Galeria<\//);
  assert.match(home, /<a class="nav-link" href="contato\.html">Contato<\/a>/);
  assert.match(homeScript, /siteNav\.querySelectorAll\('a\.nav-link'\)/);
});

test('o servidor local disponibiliza a página e seus arquivos específicos', () => {
  const server = read(serverPath);
  assert.match(server, /'experiencias\.html'/);
  assert.match(server, /'experiencias-page\.css'/);
  assert.match(server, /'experiencias-page\.js'/);
});
