const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { isPublicPath } = require('../serve-lan.cjs');
const SiteConfig = require('../js/site-config.js');
const SeoPages = require('./helpers/seo-pages.js');

const root = path.join(__dirname, '..');
const pages = ['index.html', 'experiencias.html', 'gastronomia.html', 'busca.html', 'contato.html'];

test('o servidor local disponibiliza todos os scripts, estilos e imagens declarados nas páginas', () => {
  for (const page of pages) {
    assert.equal(isPublicPath(page), true, `${page} precisa ser entregue`);
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    const references = Array.from(html.matchAll(/(?:src|href|srcset)="([^"?#:]+\.(?:js|css|webp|avif|png|jpg|ico))(?:\?[^"#]*)?"/g), (match) => match[1]);
    for (const reference of references) {
      assert.equal(isPublicPath(reference), true, `${reference}, usado por ${page}, precisa estar liberado no servidor`);
      assert.ok(fs.existsSync(path.join(root, reference)), `${reference}, usado por ${page}, precisa existir`);
    }
  }
});

test('código de servidor, testes, documentação e segredos nunca são entregues', () => {
  for (const blocked of ['server/hospedin-client.js', 'server/availability-api.js', 'tests/server-assets.test.js', 'docs/DECISIONS.md', 'AGENTS.md', '.env.local', 'serve-lan.cjs', 'package.json', 'scripts/hospedin-check.cjs', '../outside.js', 'js/../server/hospedin-client.js']) {
    assert.equal(isPublicPath(blocked), false, `${blocked} não pode ser entregue`);
  }
});

test('a raiz do projeto guarda só as páginas e arquivos de configuração', () => {
  const allowed = new Set([...pages, '404.html', 'AGENTS.md', 'favicon.ico', 'robots.txt', 'llms.txt', 'sitemap.xml', 'package.json', 'package-lock.json', 'serve-lan.cjs', 'vercel.json', '.vercelignore', '.gitignore', '.env.example',
    // Páginas geradas (D038), manifesto e chave do IndexNow (o arquivo precisa ficar na raiz do site).
    ...SeoPages.generated().filter((file) => !file.includes('/')), 'site.webmanifest', `${SiteConfig.indexNowKey}.txt`]);
  const tracked = require('node:child_process').execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).trim().split('\n');
  const rootFiles = tracked.filter((file) => !file.includes('/'));
  assert.deepEqual(rootFiles.filter((file) => !allowed.has(file)), []);
});
