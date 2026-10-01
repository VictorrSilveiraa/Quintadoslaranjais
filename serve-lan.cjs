const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = 8765;
const files = new Set([
  'index.html',
  'experiencias.html',
  'busca.html',
  'busca.css',
  'busca.js',
  'booking-shell.js',
  'booking-controller.js',
  'booking-search.js',
  'chalet-data.js',
  'site-nav.js',
  'styles.css',
  'experiencias-page.css',
  'chalet-details.css',
  'chalet-gallery.css',
  'booking-dates.js',
  'booking-guests.js',
  'script.js',
  'experiencias-page.js',
  'chalet-gallery-data.js',
  'chalet-details.js',
  'chalet-gallery.js',
]);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  let requested;
  try {
    requested = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
  } catch {
    response.writeHead(400).end();
    return;
  }

  const filePath = path.resolve(root, requested);
  const relative = path.relative(root, filePath);
  const allowed = files.has(relative) || (relative.startsWith(`assets${path.sep}`) && types[path.extname(relative).toLowerCase()]);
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
}).listen(port, '0.0.0.0', () => {
  console.log(`Site disponível na porta ${port}`);
});
