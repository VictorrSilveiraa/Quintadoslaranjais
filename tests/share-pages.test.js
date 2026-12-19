const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('../js/site-config.js');
const Share = require('../js/share-pages.js');
const { chaletData } = require('../js/chalet-data.js');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const origin = SiteConfig.publicOrigin;
const meta = (html, attribute, name) => {
  const match = html.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)"`));
  return match && match[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
};

function jpegSize(file) {
  const bytes = fs.readFileSync(file);
  let offset = 2;
  while (offset < bytes.length && !(bytes[offset] === 0xff && bytes[offset + 1] >= 0xc0 && bytes[offset + 1] <= 0xc2)) offset += 2 + bytes.readUInt16BE(offset + 2);
  return [bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)];
}

function assertBanner(relative) {
  const file = path.join(root, relative);
  assert.ok(fs.existsSync(file), `${relative} precisa existir (rode node scripts/generate-share.cjs)`);
  assert.ok(fs.statSync(file).size < 300 * 1024, `${relative} precisa ficar abaixo de 300 KB (WhatsApp)`);
  assert.deepEqual(jpegSize(file), [1200, 630], `${relative} precisa ter 1200×630`);
}

test('todo chalé do catálogo tem endereço curto de compartilhamento', () => {
  assert.deepEqual(Share.chalets.map((chalet) => chalet.key).sort(), Object.keys(chaletData).sort());
  for (const chalet of Share.chalets) {
    assert.match(chalet.path, /^\/chales\/[a-z-]+$/);
    assert.equal(chalet.heading, chaletData[chalet.key].name);
    assert.equal(Share.chaletPath(chalet.key), chalet.path);
  }
  assert.equal(Share.chaletPath('inexistente'), null);
});

test('cada página de compartilhar/ tem prévia completa, fica fora do índice e leva ao destino certo', () => {
  for (const route of Share.routes) {
    const html = read(route.file);
    const description = route.key ? chaletData[route.key].description : route.description;
    assert.equal(html.match(/<title>([^<]+)<\/title>/)[1], route.title, `${route.file}: título`);
    assert.equal(meta(html, 'property', 'og:title'), route.title);
    assert.equal(meta(html, 'name', 'description'), description, `${route.file}: descrição`);
    assert.equal(meta(html, 'property', 'og:description'), description);
    assert.equal(meta(html, 'property', 'og:url'), `${origin}${route.path}`, `${route.file}: og:url é o próprio endereço curto`);
    assert.equal(meta(html, 'property', 'og:image'), `${origin}/${route.image}`);
    assert.equal(meta(html, 'property', 'og:image:width'), '1200');
    assert.equal(meta(html, 'property', 'og:image:height'), '630');
    assert.equal(meta(html, 'property', 'og:locale'), 'pt_BR');
    assert.equal(meta(html, 'name', 'twitter:card'), 'summary_large_image');
    assert.ok(meta(html, 'property', 'og:image:alt'));
    assert.match(html, /<meta name="robots" content="noindex, follow" \/>/);
    assert.doesNotMatch(html, /rel="canonical"/, 'canônica para a home faria o Facebook usar a prévia da home');
    assert.doesNotMatch(html, /http-equiv="refresh"/, 'o Facebook segue meta refresh e perderia a prévia própria');
    assert.ok(html.includes(`location.replace(${JSON.stringify(route.target)})`), `${route.file}: redireciona para ${route.target}`);
    assert.ok(html.includes(`href="${route.target}"`), `${route.file}: link para quem está sem JavaScript`);
    assertBanner(route.image);
  }
});

test('as páginas existentes usam os banners com marca da versão atual', () => {
  for (const page of Share.pages) {
    assertBanner(page.image);
    for (const file of page.files) assert.equal(meta(read(file), 'property', 'og:image'), `${origin}/${page.image}`, `${file}: og:image`);
  }
});

test('a Vercel responde exatamente os endereços curtos do catálogo', () => {
  const config = JSON.parse(read('vercel.json'));
  assert.deepEqual(config.rewrites, Share.routes.map((route) => ({ source: route.path, destination: `/${route.file.replace(/\.html$/, '')}` })));
  const ignored = read('.vercelignore');
  assert.doesNotMatch(ignored, /^compartilhar/m);
});

test('o servidor local entrega os endereços curtos como a Vercel', async (t) => {
  const { createSiteServer } = require('../serve-lan.cjs');
  const server = createSiteServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const route of Share.routes) {
    const response = await fetch(`${base}${route.path}`);
    assert.equal(response.status, 200, route.path);
    assert.equal(meta(await response.text(), 'property', 'og:url'), `${origin}${route.path}`);
  }
  const missing = await fetch(`${base}/chales/nao-existe`);
  assert.equal(missing.status, 404);
  await missing.arrayBuffer();
});

test('o modal do chalé oferece compartilhar e abre direto pelo link do chalé', () => {
  const shell = read('js/booking-shell.js');
  assert.match(shell, /class=\\"chalet-modal-share\\" type=\\"button\\" aria-label=\\"Compartilhar este chalé\\"/);
  assert.match(shell, /class=\\"chalet-modal-share-status sr-only\\" role=\\"status\\" aria-live=\\"polite\\"/);
  const details = read('js/chalet-details.js');
  assert.match(details, /QuintaSharePages\?\.chaletPath\(key\)/);
  assert.match(details, /navigator\.share/);
  assert.match(details, /navigator\.clipboard\.writeText/);
  assert.match(details, /new URLSearchParams\(location\.search\)\.get\('chale'\)/);
  for (const file of ['index.html', 'busca.html']) {
    const html = read(file);
    const catalog = html.indexOf('js/share-pages.js?v=');
    assert.ok(catalog > 0 && catalog < html.indexOf('js/chalet-details.js?v='), `${file}: share-pages.js antes de chalet-details.js`);
  }
});
