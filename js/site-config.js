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

  // Dados do negócio (NAP): a mesma grafia no rodapé, no JSON-LD e no Perfil da Empresa no Google.
  // Fonte: Victor, 2026-12-19. O e-mail e o Facebook não existem; não invente.
  const business = Object.freeze({
    name: 'Quinta dos Laranjais Chalés',
    legalName: 'Quinta dos Laranjais Chales LTDA',
    taxId: '53.028.850/0001-64',
    shortName: 'Quinta dos Laranjais',
    streetAddress: 'Sítio Tabatinga, S/N, Zona Rural',
    locality: 'Viçosa do Ceará',
    region: 'CE',
    postalCode: '62300-000',
    country: 'BR',
    latitude: -3.6013724855798226,
    longitude: -41.07232604232787,
    telephone: '+55 88 99927-9960',
    telephoneDisplay: '+55 (88) 99927-9960',
    whatsapp: '5588999279960',
    serviceHours: 'Atendimento diário · 8h às 22h',
    checkin: '14:00',
    checkout: '11:00',
    priceRange: 'A partir de R$ 600',
    instagram: 'https://www.instagram.com/quintadoslaranjaischales',
    googleProfile: 'https://share.google/VbZxcWEL6etX6ldjn',
    googleKnowledgeId: '/g/11twv12r0t',
    googleMaps: 'https://www.google.com/maps/search/?api=1&query=Quinta%20dos%20Laranjais%20Chal%C3%A9s%2C%20Vi%C3%A7osa%20do%20Cear%C3%A1'
  });

  // IndexNow (Bing, Yandex, Seznam…): o arquivo <chave>.txt fica na raiz; scripts/indexnow.cjs avisa as mudanças.
  const indexNowKey = '298407a299e3dfe483be5b60bcb0e42b';

  const pages = Object.freeze({
    home: 'index.html',
    search: 'busca.html',
    experiences: 'experiencias.html',
    gastronomy: 'gastronomia.html',
    contact: 'contato.html',
    chalets: 'chales.html',
    howToGet: 'como-chegar.html',
    guide: 'o-que-fazer-em-vicosa-do-ceara.html',
    faq: 'perguntas-frequentes.html',
    policies: 'informacoes-e-politicas.html',
    reservations: 'reservas.html'
  });

  // Endereços que o visitante vê (sem .html): a Vercel usa cleanUrls e o servidor local imita.
  const routes = Object.freeze({
    home: '/',
    search: '/busca',
    experiences: '/experiencias',
    gastronomy: '/gastronomia',
    contact: '/contato',
    chalets: '/chales',
    howToGet: '/como-chegar',
    guide: '/o-que-fazer-em-vicosa-do-ceara',
    faq: '/perguntas-frequentes',
    policies: '/informacoes-e-politicas',
    reservations: '/reservas'
  });

  const externalOrigins = Object.freeze({
    airbnb: 'https://www.airbnb.com.br',
    anpd: 'https://www.gov.br',
    bookingEngine: 'https://book.securebookings.net',
    geoapifyApi: 'https://api.geoapify.com',
    geoapifyWebsite: 'https://www.geoapify.com',
    googleFontsCss: 'https://fonts.googleapis.com',
    googleFontsFiles: 'https://fonts.gstatic.com',
    googleMaps: 'https://www.google.com',
    googleBusinessProfile: 'https://share.google',
    indexNow: 'https://api.indexnow.org',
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
    business,
    indexNowKey,
    pages,
    routes,
    externalOrigins,
    services,
    resolvePage,
    classifyOrigin,
    diagnoseOrigin
  });
});
