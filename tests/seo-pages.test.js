const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('../js/site-config.js');
const Share = require('../js/share-pages.js');
const { chaletData } = require('../js/chalet-data.js');
const SeoPages = require('./helpers/seo-pages.js');

const root = SeoPages.root;
const origin = SiteConfig.publicOrigin;
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const decode = (value) => value.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const meta = (html, attribute, name) => {
  const match = html.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)"`));
  return match && decode(match[1]);
};
const title = (html) => decode(html.match(/<title>([^<]+)<\/title>/)[1]);
const isNoindex = (html) => /<meta name="robots" content="noindex/.test(html);
const indexablePages = () => SeoPages.all().filter((file) => !isNoindex(read(file)));
const jsonLd = (html) => Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), (match) => JSON.parse(match[1]));
const nodes = (html) => jsonLd(html).flatMap((data) => data['@graph'] || [data]);

test('cada chalé do catálogo tem página própria, indexável e com o banner de compartilhamento', () => {
  for (const chalet of Share.chalets) {
    const file = `chales/${chalet.slug}.html`;
    assert.ok(fs.existsSync(path.join(root, file)), `${file} precisa existir (rode node scripts/generate-pages.cjs)`);
    const html = read(file);
    assert.match(html, new RegExp(`<link rel="canonical" href="${origin}/chales/${chalet.slug}" />`));
    assert.equal(meta(html, 'property', 'og:image'), `${origin}/${chalet.image}`);
    assert.match(html, /<h1 id="cp-title"[^>]*>Chalé /, `${file}: um <h1> com o nome do chalé`);
    assert.ok(html.includes(`href="/?chale=${encodeURIComponent(chalet.key)}#acomodacoes"`), `${file}: leva à reserva com o chalé aberto`);
    assert.ok(html.includes(chaletData[chalet.key].story.intro.replace(/&/g, '&amp;')), `${file}: traz o texto completo do chalé, não só o modal`);
    assert.ok(!fs.existsSync(path.join(root, `compartilhar/chale-${chalet.slug}.html`)), 'a página de redirecionamento antiga saiu');
  }
});

test('toda página tem um único <h1>, lang pt-BR, viewport e charset', () => {
  for (const file of SeoPages.all()) {
    const html = read(file);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${file}: um único <h1>`);
    assert.match(html, /<html lang="pt-BR">/, file);
    assert.match(html, /<meta charset="UTF-8" \/>/, file);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1" \/>/, file);
  }
});

test('páginas indexáveis têm título e descrição únicos e no tamanho certo, canônica e cartões sociais completos', () => {
  const titles = new Map();
  const descriptions = new Map();
  for (const file of indexablePages()) {
    const html = read(file);
    const pageTitle = title(html);
    const description = meta(html, 'name', 'description');
    assert.ok(pageTitle.length >= 30 && pageTitle.length <= 66, `${file}: título com ${pageTitle.length} caracteres`);
    assert.ok(description && description.length >= 120 && description.length <= 165, `${file}: descrição com ${description && description.length} caracteres`);
    assert.ok(!titles.has(pageTitle), `${file} repete o título de ${titles.get(pageTitle)}`);
    assert.ok(!descriptions.has(description), `${file} repete a descrição de ${descriptions.get(description)}`);
    titles.set(pageTitle, file);
    descriptions.set(description, file);
    assert.match(html, new RegExp(`<link rel="canonical" href="${origin}${SeoPages.urlOf(file).replace(/\./g, '\\.')}" />`), `${file}: canônica`);
    assert.equal(meta(html, 'property', 'og:title'), pageTitle, `${file}: og:title`);
    assert.equal(meta(html, 'name', 'twitter:title'), pageTitle, `${file}: twitter:title`);
    assert.equal(meta(html, 'name', 'twitter:description'), description, `${file}: twitter:description`);
    assert.equal(meta(html, 'name', 'twitter:image'), meta(html, 'property', 'og:image'), `${file}: twitter:image`);
    assert.equal(meta(html, 'property', 'og:site_name'), SiteConfig.business.name, `${file}: og:site_name`);
    assert.match(html, /<link rel="manifest" href="\/site\.webmanifest" \/>/, `${file}: manifest`);
  }
});

test('o JSON-LD é válido e descreve a pousada uma vez, com NAP igual ao rodapé', () => {
  const B = SiteConfig.business;
  for (const file of SeoPages.all()) {
    for (const data of jsonLd(read(file))) assert.equal(data['@context'], 'https://schema.org', file);
  }
  const lodging = nodes(read('index.html')).find((node) => node['@type'] === 'LodgingBusiness');
  assert.equal(lodging['@id'], `${origin}/#pousada`);
  assert.equal(lodging.name, B.name);
  assert.equal(lodging.telephone, B.telephone);
  assert.deepEqual(lodging.address, { '@type': 'PostalAddress', streetAddress: B.streetAddress, addressLocality: 'Viçosa do Ceará', addressRegion: 'CE', postalCode: B.postalCode, addressCountry: 'BR' });
  assert.deepEqual(lodging.geo, { '@type': 'GeoCoordinates', latitude: B.latitude, longitude: B.longitude });
  for (const key of ['checkinTime', 'checkoutTime', 'priceRange', 'amenityFeature', 'sameAs', 'hasMap', 'image', 'logo']) assert.ok(lodging[key], `LodgingBusiness.${key}`);
  assert.equal(lodging.aggregateRating, undefined, 'sem nota agregada: as avaliações vêm do Airbnb');
  const website = nodes(read('index.html')).find((node) => node['@type'] === 'WebSite');
  assert.equal(website.publisher['@id'], lodging['@id']);
  for (const file of SeoPages.all()) {
    if (file === 'index.html') continue;
    const full = nodes(read(file)).filter((node) => node['@type'] === 'LodgingBusiness' && node.amenityFeature);
    assert.equal(full.length, 0, `${file}: a pousada completa fica só na home; aqui só a referência por @id`);
  }
  for (const file of ['index.html', 'contato.html', 'busca.html', 'experiencias.html', 'gastronomia.html', ...SeoPages.generated()]) {
    const html = read(file);
    assert.match(html, /<span>Sítio Tabatinga, S\/N, Zona Rural<\/span>\s*<span>Viçosa do Ceará – CE, 62300-000<\/span>/, `${file}: endereço completo no rodapé`);
    assert.match(html, />\+55 \(88\) 99927-9960<\/a>/, `${file}: telefone no rodapé`);
  }
});

test('cada chalé tem Accommodation ligado à pousada e todas as páginas internas têm BreadcrumbList', () => {
  for (const chalet of Share.chalets) {
    const html = read(`chales/${chalet.slug}.html`);
    const room = nodes(html).find((node) => node['@type'] === 'Accommodation');
    assert.equal(room.containedInPlace['@id'], `${origin}/#pousada`);
    assert.equal(room.occupancy.maxValue, chaletData[chalet.key].capacity);
    assert.ok(room.bed.length && room.amenityFeature.length && room.image.length);
  }
  for (const file of SeoPages.all().filter((name) => !['index.html', 'busca.html', '404.html'].includes(name))) {
    const crumbs = nodes(read(file)).find((node) => node['@type'] === 'BreadcrumbList');
    assert.ok(crumbs, `${file}: BreadcrumbList`);
    assert.equal(crumbs.itemListElement[0].item, `${origin}/`);
    assert.equal(crumbs.itemListElement.at(-1).item, `${origin}${SeoPages.urlOf(file)}`, `${file}: o último item é a própria página`);
  }
  const faq = nodes(read('perguntas-frequentes.html')).find((node) => node['@type'] === 'FAQPage');
  for (const question of faq.mainEntity) assert.ok(read('perguntas-frequentes.html').includes(question.name), `pergunta visível: ${question.name}`);
});

test('links internos apontam para páginas, arquivos e âncoras que existem', () => {
  const routes = new Map(SeoPages.all().map((file) => [SeoPages.urlOf(file), file]));
  routes.set('/busca', 'busca.html');
  const shortLinks = new Set(Share.routes.map((route) => route.path));
  const broken = [];
  for (const file of SeoPages.all()) {
    const html = read(file);
    const base = new URL(SeoPages.urlOf(file), origin);
    for (const [, href] of html.matchAll(/\shref="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|data:)/.test(href) && !href.startsWith(origin)) continue;
      if (href === '#') continue; // links de rodapé ainda não configurados (privacidade/termos)
      const url = new URL(decode(href), base);
      if (url.origin !== origin) continue;
      const target = routes.get(url.pathname) || (shortLinks.has(url.pathname) ? 'short' : null)
        || (fs.existsSync(path.join(root, decodeURIComponent(url.pathname))) ? 'file' : null);
      if (!target) { broken.push(`${file} → ${href}`); continue; }
      if (url.hash && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1));
        if (!new RegExp(`id="${id}"`).test(read(target)) && !['reservas'].includes(id)) broken.push(`${file} → ${href} (âncora)`);
      }
    }
    for (const [, src] of html.matchAll(/\ssrc="([^"]+)"/g)) {
      if (/^(https?:|data:)/.test(src)) continue;
      const url = new URL(decode(src), base);
      if (!fs.existsSync(path.join(root, decodeURIComponent(url.pathname)))) broken.push(`${file} → ${src} (arquivo)`);
    }
  }
  assert.deepEqual(broken, []);
});

test('nenhum recurso é carregado por http:// (conteúdo misto)', () => {
  for (const file of SeoPages.all()) {
    assert.doesNotMatch(read(file), /(?:src|href|srcset)="http:\/\//, file);
  }
});

test('imagens de conteúdo têm alt, largura e altura; o topo das páginas novas não é preguiçoso', () => {
  for (const file of SeoPages.all()) {
    const html = read(file);
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag, /\salt="/, `${file}: ${tag.slice(0, 90)}`);
      assert.match(tag, /\swidth="\d+"/, `${file}: ${tag.slice(0, 90)}`);
      assert.match(tag, /\sheight="\d+"/, `${file}: ${tag.slice(0, 90)}`);
    }
  }
  for (const file of SeoPages.generated()) {
    const hero = read(file).match(/<picture class="cp-hero-media"[^>]*><img\b[^>]*>/)[0];
    assert.match(hero, /fetchpriority="high"/, file);
    assert.doesNotMatch(hero, /loading="lazy"/, file);
  }
});

test('rascunhos do guia ficam fora do índice e do sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const file of SeoPages.all()) {
    const html = read(file);
    if (isNoindex(html)) {
      assert.doesNotMatch(html, /rel="canonical"/, `${file}: noindex sem canônica`);
      assert.ok(!sitemap.includes(`<loc>${origin}${SeoPages.urlOf(file)}</loc>`), `${file} não entra no sitemap`);
    }
  }
  assert.ok(isNoindex(read('guia/melhor-epoca-para-visitar-vicosa-do-ceara.html')));
});

test('o domínio antigo da Vercel redireciona para o domínio próprio e o servidor local entrega as páginas novas', async (t) => {
  const config = JSON.parse(read('vercel.json'));
  const rule = config.redirects.find((entry) => entry.has && entry.has.some((condition) => condition.type === 'host'));
  assert.deepEqual(rule, {
    source: '/:path*',
    has: [{ type: 'host', value: 'quintadoslaranjais.vercel.app' }],
    destination: `${origin}/:path*`,
    permanent: true
  });
  assert.ok(!config.rewrites.some((entry) => entry.source.startsWith('/chales')), '/chales e /chales/<slug> são páginas reais, não rewrites');

  const { createSiteServer } = require('../serve-lan.cjs');
  const server = createSiteServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const file of SeoPages.generated()) {
    const response = await fetch(`${base}${SeoPages.urlOf(file)}`, { redirect: 'manual' });
    assert.equal(response.status, 200, SeoPages.urlOf(file));
    await response.arrayBuffer();
  }
  const old = await fetch(`${base}/chales/bromelia.html`, { redirect: 'manual' });
  assert.equal(old.status, 308);
  assert.equal(old.headers.get('location'), '/chales/bromelia');
  for (const file of ['site.webmanifest', `${SiteConfig.indexNowKey}.txt`]) {
    const response = await fetch(`${base}/${file}`);
    assert.equal(response.status, 200, file);
    if (file.endsWith('.txt')) assert.equal(await response.text(), SiteConfig.indexNowKey);
    else assert.equal(JSON.parse(await response.text()).name, SiteConfig.business.name);
  }
});

test('o robots.txt não bloqueia páginas indexáveis', () => {
  const blocked = Array.from(read('robots.txt').matchAll(/^Disallow: (.+)$/gm), (match) => match[1].trim());
  for (const file of indexablePages()) {
    const url = SeoPages.urlOf(file);
    assert.ok(!blocked.some((prefix) => url.startsWith(prefix)), `${url} bloqueada por ${blocked}`);
  }
});
