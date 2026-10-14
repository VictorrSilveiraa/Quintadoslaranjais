const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;

test('o servidor local disponibiliza todos os scripts e estilos declarados nas páginas', () => {
  const server = fs.readFileSync(path.join(root, 'serve-lan.cjs'), 'utf8');
  const pages = ['index.html', 'experiencias.html', 'gastronomia.html', 'busca.html', 'contato.html'];

  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    const references = Array.from(html.matchAll(/(?:src|href)="([^"?#]+\.(?:js|css))(?:\?[^"#]*)?"/g), (match) => match[1]);

    for (const reference of references) {
      assert.match(server, new RegExp(`['"]${reference.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`), `${reference}, usado por ${page}, precisa estar liberado no servidor`);
    }
  }
});
