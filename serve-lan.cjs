const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('./js/site-config.js');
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
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
]);
const publicFolders = ['assets', 'css', 'js'];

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
};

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
    requested = decodeURIComponent(new URL(request.url, SiteConfig.local.origin).pathname).replace(/^\/+/, '') || SiteConfig.pages.home;
  } catch {
    response.writeHead(400).end();
    return;
  }

  const filePath = path.resolve(root, requested);
  const relative = path.relative(root, filePath);
  const portableRelative = relative.split(path.sep).join('/');
  const allowed = isPublicPath(portableRelative);
  if (!allowed || relative.startsWith('..') || path.isAbsolute(relative)) {
    response.writeHead(404).end();
    return;
  }

  fs.stat(filePath, (error, stat) => {
    if (error || !stat.isFile()) {
      response.writeHead(404).end();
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
