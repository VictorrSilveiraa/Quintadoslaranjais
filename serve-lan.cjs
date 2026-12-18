const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('./site-config.js');
if (fs.existsSync(path.join(__dirname, '.env.local')) && typeof process.loadEnvFile === 'function') process.loadEnvFile(path.join(__dirname, '.env.local'));

const root = __dirname;
const port = SiteConfig.local.port;
const files = new Set([
  'site-config.js',
  'page-lifecycle.js',
  'fonts.css',
  'index.html',
  'experiencias.html',
  'gastronomia.html',
  'gastronomia.css',
  'gastronomia-page.js',
  'reveillon.html',
  'reveillon.css',
  'reveillon-campaign.js',
  'reveillon-promo.js',
  'busca.html',
  'contato.html',
  'contato.css',
  'busca.css',
  'busca.js',
  'reservation-choice.css',
  'reservation-choice-model.js',
  'reservation-choice.js',
  'search-loading.css',
  'search-loading.js',
  'assets/search-loading.css',
  'assets/search-loading.js',
  'assets/reviews.css',
  'assets/reviews-data.js',
  'assets/reviews-carousel-model.js',
  'assets/reviews-carousel.js',
  'assets/airbnb-logo.svg',
  'assets/footer/footer.css',
  'assets/footer/footer.js',
  'assets/vendor/quinta-map-5.24.0.css',
  'assets/vendor/quinta-map-5.24.0.js',
  'location.css',
  'location-config.js',
  'location-route-model.js',
  'location.js',
  'faq.css',
  'faq-model.js',
  'faq.js',
  'img/localizacao-chale.webp',
  'booking-shell.js',
  'booking-mobile-model.js',
  'booking-mobile-experience.js',
  'booking-controller.js',
  'booking-morph.js',
  'booking-search.js',
  'availability-client.js',
  'calendar-motion.js',
  'search-results-model.js',
  'chalet-data.js',
  'chalet-arrival.js',
  'chalet-rail.js',
  'anchor-navigation.js',
  'section-navigation.js',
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
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function handleRequest(request, response) {
  if (request.url?.startsWith('/api/availability?') || request.url === '/api/availability' || request.url?.startsWith('/api/blocked-dates?') || request.url === '/api/blocked-dates') {
    const kind = request.url.startsWith('/api/availability') ? 'availability' : 'blockedDates';
    require('./availability-api.js').handle(kind, request, response);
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
  const allowed = files.has(relative) || files.has(portableRelative) || (relative.startsWith(`assets${path.sep}`) && types[path.extname(relative).toLowerCase()]);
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

module.exports = Object.freeze({ createSiteServer, getStartupMessage });
