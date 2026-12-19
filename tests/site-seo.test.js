const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('../js/site-config.js');
const SeoPages = require('./helpers/seo-pages.js');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const origin = SiteConfig.publicOrigin;
const indexable = { 'index.html': '/', 'experiencias.html': '/experiencias', 'gastronomia.html': '/gastronomia', 'contato.html': '/contato' };
const meta = (html, attribute, name) => {
  const match = html.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)"`));
  return match && match[1];
};

test('a origem pública é https e sem barra final', () => {
  assert.match(origin, /^https:\/\/[a-z0-9.-]+$/);
});

test('cada página indexável tem canônica, Open Graph e cartão do X apontando para a origem pública', () => {
  for (const [page, route] of Object.entries(indexable)) {
    const html = read(page);
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.match(html, new RegExp(`<link rel="canonical" href="${origin}${route.replace(/\./g, '\\.')}" />`), `${page}: canônica`);
    assert.equal(meta(html, 'property', 'og:url'), `${origin}${route}`, `${page}: og:url`);
    assert.equal(meta(html, 'property', 'og:title'), title, `${page}: og:title igual ao <title>`);
    assert.equal(meta(html, 'property', 'og:description'), meta(html, 'name', 'description'), `${page}: og:description igual à descrição`);
    assert.equal(meta(html, 'property', 'og:locale'), 'pt_BR');
    assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image');
    assert.ok(meta(html, 'property', 'og:image:alt'), `${page}: og:image:alt`);
    assert.doesNotMatch(html, /name="robots" content="noindex"/, `${page} precisa ser indexável`);
  }
});

test('as imagens de compartilhamento são JPG 1200×630 leves e existem no projeto', () => {
  for (const page of [...Object.keys(indexable), 'busca.html']) {
    const image = meta(read(page), 'property', 'og:image');
    assert.ok(image && image.startsWith(`${origin}/assets/og/`) && image.endsWith('.jpg'), `${page}: og:image`);
    const file = path.join(root, image.slice(origin.length + 1));
    assert.ok(fs.existsSync(file), `${file} precisa existir`);
    assert.ok(fs.statSync(file).size < 300 * 1024, `${file} precisa ficar abaixo de 300 KB para pré-visualizações (WhatsApp)`);
    const bytes = fs.readFileSync(file);
    let offset = 2;
    while (offset < bytes.length && !(bytes[offset] === 0xff && bytes[offset + 1] >= 0xc0 && bytes[offset + 1] <= 0xc2)) offset += 2 + bytes.readUInt16BE(offset + 2);
    assert.deepEqual([bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)], [1200, 630], `${file} precisa ter 1200×630`);
    assert.equal(meta(read(page), 'property', 'og:image:width'), '1200');
    assert.equal(meta(read(page), 'property', 'og:image:height'), '630');
  }
});

test('a busca continua fora do índice e sem canônica, pois depende das datas escolhidas', () => {
  const html = read('busca.html');
  assert.match(html, /<meta name="robots" content="noindex" \/>/);
  assert.doesNotMatch(html, /rel="canonical"/);
  assert.equal(meta(html, 'property', 'og:url'), null);
});

test('sitemap.xml lista exatamente as páginas indexáveis na origem pública', () => {
  const sitemap = read('sitemap.xml');
  const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  const pages = [...Object.keys(indexable), ...SeoPages.generated()];
  const expected = pages.map((file) => read(file).match(/<link rel="canonical" href="([^"]+)" \/>/)).filter(Boolean).map((match) => match[1]);
  assert.deepEqual(locations.slice().sort(), expected.sort());
  assert.equal(new Set(locations).size, locations.length, 'sem endereços repetidos');
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  for (const lastmod of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) assert.match(lastmod[1], /^\d{4}-\d{2}-\d{2}$/);
});

test('robots.txt libera o site, protege a API e aponta o sitemap', () => {
  const robots = read('robots.txt');
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Disallow: \/api\/$/m);
  assert.doesNotMatch(robots, /^Disallow: \/(?:busca\.html)?$/m, 'bloquear a busca impediria o Google de ver o noindex dela');
  assert.match(robots, new RegExp(`^Sitemap: ${origin}/sitemap\\.xml$`, 'm'));
});

test('robots.txt libera nominalmente os robôs de busca e consulta das IAs e não traz entradas obsoletas', () => {
  const robots = read('robots.txt');
  const agents = Array.from(robots.matchAll(/^User-agent: (.+)$/gm), (match) => match[1].trim());
  for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Googlebot', 'Bingbot', 'DuckAssistBot', 'Applebot', 'MistralAI-User', 'meta-externalfetcher', 'GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent']) {
    assert.ok(agents.includes(bot), `${bot} precisa estar no robots.txt`);
  }
  for (const obsolete of ['anthropic-ai', 'Claude-Web']) assert.ok(!agents.includes(obsolete), `${obsolete} é obsoleto`);
  assert.doesNotMatch(robots, /^Disallow: \/\s*$/m, 'nenhum robô pode ser bloqueado do site inteiro');
});

test('o JSON-LD do restaurante usa endereços absolutos', () => {
  const block = read('gastronomia.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  const data = JSON.parse(block)['@graph'].find((node) => node['@type'] === 'Restaurant');
  assert.equal(data.image, `${origin}/assets/gastronomia/hero-desktop-1600.webp`);
  assert.equal(data.url, `${origin}/gastronomia`);
  assert.ok(fs.existsSync(path.join(root, 'assets/gastronomia/hero-desktop-1600.webp')));
});

test('a página 404 é própria, fora do índice e funciona em qualquer profundidade de endereço', () => {
  const html = read('404.html');
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<meta name="robots" content="noindex" \/>/);
  assert.match(html, /<h1>Página não encontrada<\/h1>/);
  const references = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (match) => match[1]);
  for (const reference of references) {
    assert.ok(reference.startsWith('/'), `${reference} precisa ser absoluto para funcionar em /qualquer/caminho`);
    const file = reference.split('?')[0];
    if (file !== '/') assert.ok(fs.existsSync(path.join(root, file)) || fs.existsSync(path.join(root, `${file}.html`)), `${file} precisa existir`);
  }
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /:focus-visible/);
});

test('o servidor local responde endereços inexistentes com a página 404', async (t) => {
  const { createSiteServer } = require('../serve-lan.cjs');
  const server = createSiteServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const missing = await fetch(`${base}/nao/existe`);
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Página não encontrada/);
  for (const file of ['robots.txt', 'sitemap.xml', 'favicon.ico', '404.html']) {
    const response = await fetch(`${base}/${file}`);
    assert.equal(response.status, 200, file);
    await response.arrayBuffer();
  }
  const secret = await fetch(`${base}/server/hospedin-client.js`);
  assert.equal(secret.status, 404);
  assert.doesNotMatch(await secret.text(), /HOSPEDIN/);
});

test('na Vercel, código de servidor e arquivos de projeto não ficam públicos', () => {
  const config = JSON.parse(read('vercel.json'));
  const hidden = new Set((config.redirects || []).filter((rule) => rule.destination === '/404').map((rule) => rule.source));
  assert.ok(hidden.has('/server/:path*'), 'server/ é necessário às funções, então fica no deploy e precisa ser escondido');
  for (const file of ['/package.json', '/package-lock.json', '/vercel.json']) assert.ok(hidden.has(file), file);
  const ignored = read('.vercelignore').split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
  for (const entry of ['tests/', 'docs/', 'scripts/', '*.md', 'serve-lan.cjs', '.env.example']) assert.ok(ignored.includes(entry), entry);
  for (const needed of ['server/', 'js/', 'api/']) assert.ok(!ignored.includes(needed), `${needed} é usado pelas funções e não pode ser ignorado`);
});
