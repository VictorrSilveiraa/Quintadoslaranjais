// Lista das páginas HTML do site (raiz, chales/ e guia/) para os testes de SEO.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

/** Páginas geradas por scripts/generate-pages.cjs (relativas à raiz). */
function generated() {
  const files = ['chales.html', 'como-chegar.html', 'o-que-fazer-em-vicosa-do-ceara.html', 'perguntas-frequentes.html', 'informacoes-e-politicas.html', 'reservas.html', 'politica-de-privacidade.html', 'termos-de-uso.html', 'guia.html'];
  for (const folder of ['chales', 'guia']) {
    for (const name of fs.readdirSync(path.join(root, folder))) if (name.endsWith('.html')) files.push(`${folder}/${name}`);
  }
  return files;
}

/** Todas as páginas públicas que o visitante pode abrir. */
function all() {
  return ['index.html', 'busca.html', 'experiencias.html', 'gastronomia.html', 'contato.html', '404.html', ...generated()];
}

/** Endereço público de um arquivo de página (index.html → /, chales/bromelia.html → /chales/bromelia). */
function urlOf(file) {
  if (file === 'index.html') return '/';
  return `/${file.replace(/\.html$/, '')}`;
}

module.exports = { root, generated, all, urlOf };

/** Data (AAAA-MM-DD) da última revisão dos textos, a mesma que o gerador mostra como "Atualizado em". */
function contentUpdated() {
  return require('../../scripts/page-content.cjs').updated.iso;
}

module.exports.contentUpdated = contentUpdated;
