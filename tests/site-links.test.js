const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('../js/site-config.js');
const root = path.join(__dirname, '..');

function collectSiteSourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (entry.name === 'artifacts' || entry.name === 'vendor' || entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.superpowers' || entry.name === 'producao') return [];
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectSiteSourceFiles(fullPath);
    if (!/\.(?:html|js)$/.test(entry.name) || entry.name.endsWith('.test.js') || entry.name === 'site-config.js') return [];
    return [fullPath];
  });
}

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server.address()));
  });
}

function close(server) {
  return new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

test('todas as páginas oficiais carregam a configuração e mantêm links internos portáveis', () => {
  for (const pagePath of Object.values(SiteConfig.pages)) {
    const fullPath = path.join(root, pagePath);
    assert.equal(fs.existsSync(fullPath), true, `${pagePath} precisa existir`);

    const html = fs.readFileSync(fullPath, 'utf8');
    assert.match(html, /<script src="\/?js\/site-config\.js(?:\?[^"#]*)?"><\/script>/, `${pagePath} precisa carregar site-config.js`);
    assert.doesNotMatch(
      html,
      /(?:href|src|action)=["'](?:https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?|file:\/\/)/i,
      `${pagePath} não deve fixar origem local em links internos`
    );
  }
});

test('o servidor usa a origem canônica e entrega todas as páginas cadastradas', async t => {
  const { createSiteServer, getStartupMessage } = require('../serve-lan.cjs');
  assert.equal(getStartupMessage(), `Site disponível em ${SiteConfig.local.origin}/`);

  const server = createSiteServer();
  const address = await listen(server);
  t.after(() => close(server));
  const testOrigin = `http://127.0.0.1:${address.port}`;

  for (const [pageName, pagePath] of Object.entries(SiteConfig.pages)) {
    const response = await fetch(`${testOrigin}/${pagePath}`);
    assert.equal(response.status, 200, `${pageName} deve responder com HTTP 200`);
    await response.arrayBuffer();
  }

  const configResponse = await fetch(`${testOrigin}/js/site-config.js`);
  assert.equal(configResponse.status, 200, 'js/site-config.js deve estar disponível no servidor local');
  await configResponse.arrayBuffer();
});

test('todo domínio externo usado pelo site pertence ao inventário central', () => {
  const registeredOrigins = new Set([...Object.values(SiteConfig.externalOrigins), SiteConfig.publicOrigin]);
  const missing = new Map();

  for (const filePath of collectSiteSourceFiles(root)) {
    const source = fs.readFileSync(filePath, 'utf8');
    for (const match of source.matchAll(/https?:\/\/[^\s"'`<>)]+/g)) {
      const normalizedUrl = match[0].replace(/&amp;.*/, '').replace(/[.,;]+$/, '');
      const origin = new URL(normalizedUrl).origin;
      if (registeredOrigins.has(origin) || origin === SiteConfig.local.origin) continue;
      const relativePath = path.relative(root, filePath).split(path.sep).join('/');
      if (!missing.has(origin)) missing.set(origin, new Set());
      missing.get(origin).add(relativePath);
    }
  }

  assert.deepEqual(
    Array.from(missing, ([origin, files]) => ({ origin, files: Array.from(files).sort() })),
    [],
    'adicione cada novo domínio externo ao inventário de site-config.js'
  );
});

test('endereços limpos: sem .html nos links, na Vercel e no servidor local', async t => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.equal(config.cleanUrls, true, 'a Vercel tira o .html e redireciona os endereços antigos');
  assert.equal(config.trailingSlash, false);
  assert.deepEqual({ ...SiteConfig.routes }, { home: '/', search: '/busca', experiences: '/experiencias', gastronomy: '/gastronomia', contact: '/contato', chalets: '/chales', howToGet: '/como-chegar', guide: '/o-que-fazer-em-vicosa-do-ceara', faq: '/perguntas-frequentes', policies: '/informacoes-e-politicas', reservations: '/reservas' });

  for (const file of Object.values(SiteConfig.pages).concat('404.html')) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    assert.doesNotMatch(html, /href="[^"]*(?:index|busca|experiencias|gastronomia|contato)\.html/, `${file} não deve linkar páginas com .html`);
    assert.doesNotMatch(html, /href="\/#inicio"/, `${file}: a logo e o Início levam só ao domínio`);
  }

  const { createSiteServer } = require('../serve-lan.cjs');
  const server = createSiteServer();
  const address = await listen(server);
  t.after(() => close(server));
  const base = `http://127.0.0.1:${address.port}`;
  for (const route of Object.values(SiteConfig.routes)) {
    const response = await fetch(`${base}${route}`, { redirect: 'manual' });
    assert.equal(response.status, 200, route);
    await response.arrayBuffer();
  }
  for (const [old, clean] of [['/index.html', '/'], ['/experiencias.html', '/experiencias'], ['/busca.html?adults=2', '/busca?adults=2']]) {
    const response = await fetch(`${base}${old}`, { redirect: 'manual' });
    assert.equal(response.status, 308, old);
    assert.equal(response.headers.get('location'), clean);
  }
});
