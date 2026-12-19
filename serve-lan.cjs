const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('./js/site-config.js');
const SharePages = require('./js/share-pages.js');
if (fs.existsSync(path.join(__dirname, '.env.local')) && typeof process.loadEnvFile === 'function') process.loadEnvFile(path.join(__dirname, '.env.local'));

const root = __dirname;
const port = SiteConfig.local.port;
// Na raiz só as páginas e arquivos públicos; o resto vem das pastas públicas.
// server/, tests/, docs/, scripts/ e .env* nunca são servidos.
const files = new Set([
  'index.html',
  'busca.html',
  'experiencias.html',
  'gastronomia.html',
  'contato.html',
  'chales.html',
  'como-chegar.html',
  'o-que-fazer-em-vicosa-do-ceara.html',
  'perguntas-frequentes.html',
  'informacoes-e-politicas.html',
  'reservas.html',
  'politica-de-privacidade.html',
  'termos-de-uso.html',
  'guia.html',
  '404.html',
  'site.webmanifest',
  `${SiteConfig.indexNowKey}.txt`, // chave do IndexNow (scripts/indexnow.cjs)
  'favicon.ico',
  'robots.txt',
  'llms.txt',
  'sitemap.xml',
]);
// chales/ e guia/ guardam páginas geradas (scripts/generate-pages.cjs): /chales/<slug> → chales/<slug>.html.
const publicFolders = ['assets', 'css', 'js', 'compartilhar', 'chales', 'guia'];
const pageFolders = ['chales', 'guia'];

/** Caminho relativo com barras normais (ex.: 'js/busca.js'): pode ser entregue pelo servidor local? */
function isPublicPath(relativePath) {
  const portable = String(relativePath).split(path.sep).join('/');
  if (portable.split('/').includes('..')) return false;
  if (files.has(portable)) return true;
  const [folder] = portable.split('/');
  return publicFolders.includes(folder) && portable.includes('/') && Boolean(types[path.extname(portable).toLowerCase()]);
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

/** Endereço limpo de uma página pedida com .html (ex.: '/contato.html' → '/contato'), ou null. */
function cleanPagePath(pathname) {
  const nested = /^\/([a-z]+)\/([a-z0-9-]+)\.html$/i.exec(pathname);
  if (nested && pageFolders.includes(nested[1]) && fs.existsSync(path.join(root, nested[1], `${nested[2]}.html`))) return `/${nested[1]}/${nested[2]}`;
  const match = /^\/([a-z0-9-]+)\.html$/i.exec(pathname);
  if (!match || !files.has(`${match[1]}.html`) || match[1] === '404') return null;
  return match[1] === 'index' ? '/' : `/${match[1]}`;
}

// Como na Vercel: endereço inexistente recebe a página 404.html, com status 404.
function sendNotFound(request, response) {
  fs.readFile(path.join(root, '404.html'), (error, body) => {
    if (error) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(404, { 'Content-Type': types['.html'], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : body);
  });
}

function handleRequest(request, response) {
  if (request.url?.startsWith('/api/availability?') || request.url === '/api/availability' || request.url?.startsWith('/api/blocked-dates?') || request.url === '/api/blocked-dates') {
    const kind = request.url.startsWith('/api/availability') ? 'availability' : 'blockedDates';
    require('./server/availability-api.js').handle(kind, request, response);
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let requested;
  try {
    const url = new URL(request.url, SiteConfig.local.origin);
    const pathname = decodeURIComponent(url.pathname);
    // Endereços limpos, como o cleanUrls do vercel.json: /experiencias.html → /experiencias e /index.html → /.
    const clean = cleanPagePath(pathname);
    if (clean) {
      response.writeHead(308, { Location: `${clean}${url.search}` }).end();
      return;
    }
    // Endereços curtos de compartilhamento (/chales/laranja-lima, /localizacao), como os rewrites do vercel.json.
    const relative = pathname.replace(/^\/+/, '');
    requested = SharePages.fileForPath(pathname)
      || (files.has(`${relative}.html`) ? `${relative}.html` : null)
      || (pageFolders.includes(relative.split('/')[0]) && relative.includes('/') && !path.extname(relative) ? `${relative}.html` : relative)
      || SiteConfig.pages.home;
  } catch {
    response.writeHead(400).end();
    return;
  }

  const filePath = path.resolve(root, requested);
  const relative = path.relative(root, filePath);
  const portableRelative = relative.split(path.sep).join('/');
  const allowed = isPublicPath(portableRelative);
  if (!allowed || relative.startsWith('..') || path.isAbsolute(relative)) {
    sendNotFound(request, response);
    return;
  }

  fs.stat(filePath, (error, stat) => {
    if (error || !stat.isFile()) {
      sendNotFound(request, response);
      return;
    }
    response.writeHead(200, {
      'Content-Type': types[path.extname(filePath).toLowerCase()],
      'Content-Length': stat.size,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(filePath).pipe(response);
  });
}

function createSiteServer() {
  return http.createServer(handleRequest);
}

function getStartupMessage() {
  return `Site disponível em ${SiteConfig.local.origin}/`;
}

if (require.main === module) {
  createSiteServer().listen(port, '0.0.0.0', () => {
    console.log(getStartupMessage());
  });
}

module.exports = Object.freeze({ createSiteServer, getStartupMessage, isPublicPath });
