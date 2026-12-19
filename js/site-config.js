(function siteConfigFactory(globalScope, factory) {
  const config = factory();
  if (typeof module === 'object' && module.exports) module.exports = config;
  if (globalScope) globalScope.QuintaSiteConfig = config;
})(typeof window !== 'undefined' ? window : globalThis, function createSiteConfig() {
  const local = Object.freeze({
    protocol: 'http:',
    hostname: 'localhost',
    port: 8765,
    origin: 'http://localhost:8765'
  });

  // Endereço público do site: canônicas, Open Graph, sitemap.xml e robots.txt usam esta origem.
  // Domínio próprio desde 2026-12-18 (Registro.br → Vercel). Se mudar, o teste site-seo aponta o que precisa acompanhar.
  const publicOrigin = 'https://quintadoslaranjaischales.com.br';

  const pages = Object.freeze({
    home: 'index.html',
    search: 'busca.html',
    experiences: 'experiencias.html',
    gastronomy: 'gastronomia.html',
    contact: 'contato.html'
  });

  // Endereços que o visitante vê (sem .html): a Vercel usa cleanUrls e o servidor local imita.
  const routes = Object.freeze({
    home: '/',
    search: '/busca',
    experiences: '/experiencias',
    gastronomy: '/gastronomia',
    contact: '/contato'
  });

  const externalOrigins = Object.freeze({
    airbnb: 'https://www.airbnb.com.br',
    bookingEngine: 'https://book.securebookings.net',
    geoapifyApi: 'https://api.geoapify.com',
    geoapifyWebsite: 'https://www.geoapify.com',
    googleFontsCss: 'https://fonts.googleapis.com',
    googleFontsFiles: 'https://fonts.gstatic.com',
    googleMaps: 'https://www.google.com',
    hospedinApi: 'https://pms-api.hospedin.com',
    instagram: 'https://www.instagram.com',
    mapLibreCdn: 'https://unpkg.com',
    openFreeMap: 'https://tiles.openfreemap.org',
    openMeteo: 'https://api.open-meteo.com',
    schema: 'https://schema.org',
    svgNamespace: 'http://www.w3.org',
    waze: 'https://waze.com',
    whatsapp: 'https://wa.me'
  });

  const services = Object.freeze({
    geoapify: Object.freeze({
      apiOrigin: externalOrigins.geoapifyApi,
      requiredDevelopmentOrigins: Object.freeze([local.origin])
    })
  });

  function resolvePage(pageName, origin = local.origin) {
    const pagePath = pages[pageName];
    if (!pagePath) throw new Error(`Página desconhecida: ${pageName}`);
    return new URL(pagePath, `${String(origin).replace(/\/$/, '')}/`).toString();
  }

  function classifyOrigin(value) {
    let url;
    try {
      url = new URL(String(value || ''));
    } catch {
      return 'invalid';
    }

    if (url.protocol === 'file:') return 'file';
    if (url.origin === local.origin) return 'canonical-local';
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '::1') {
      return 'noncanonical-local';
    }
    return 'production';
  }

  function diagnoseOrigin(value) {
    const kind = classifyOrigin(value);
    return Object.freeze({
      kind,
      isCanonicalLocal: kind === 'canonical-local',
      geoapifyOriginExpected: services.geoapify.requiredDevelopmentOrigins.includes(String(value || '').replace(/\/$/, '')),
      recommendedOrigin: local.origin
    });
  }

  return Object.freeze({
    local,
    publicOrigin,
    pages,
    routes,
    externalOrigins,
    services,
    resolvePage,
    classifyOrigin,
    diagnoseOrigin
  });
});
