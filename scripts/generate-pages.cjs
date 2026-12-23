// Gera as páginas de conteúdo indexáveis (SEO) e os arquivos que dependem delas:
//   chales.html, chales/<slug>.html            → /chales e /chales/<slug> (uma página real por chalé)
//   como-chegar.html, o-que-fazer-em-vicosa-do-ceara.html, perguntas-frequentes.html
//   guia.html, guia/<slug>.html                 → estrutura de guia; rascunhos ficam com noindex e fora do sitemap
//   JSON-LD da home (entre <!-- seo:jsonld --> e <!-- /seo:jsonld -->) e das páginas existentes
//   sitemap.xml (lastmod real: muda só quando o conteúdo da página muda; estado em scripts/sitemap-state.json)
//
// Cabeçalho e rodapé vêm de contato.html (fonte única), com caminhos absolutos para funcionar em /chales/<slug>.
// Textos: scripts/page-content.cjs. Dados do negócio: js/site-config.js (business). Chalés: js/chalet-data.js.
// Uso: node scripts/generate-pages.cjs   (sem dependências; rode de novo depois de mudar textos, chalés ou rodapé)
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const SiteConfig = require('../js/site-config.js');
const Share = require('../js/share-pages.js');
const ChaletData = require('../js/chalet-data.js');
const { chaletData } = ChaletData;
const Gallery = require('../js/chalet-gallery-data.js');
const Content = require('./page-content.cjs');

const root = path.resolve(__dirname, '..');
const origin = SiteConfig.publicOrigin;
const B = SiteConfig.business;
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const abs = (url) => (/^https?:/.test(url) ? url : `${origin}/${String(url).replace(/^\//, '')}`);
const today = new Date().toISOString().slice(0, 10);

// ---------------------------------------------------------------------------------------------- dados e utilidades

const slugs = Object.fromEntries(Share.chalets.map((chalet) => [chalet.key, chalet.slug]));
const chaletName = (key) => (chaletData[key].name.startsWith('Chalé') ? chaletData[key].name : `Chalé ${chaletData[key].name}`);
const chaletUrl = (key) => `/chales/${slugs[key]}`;
const galleryOf = (key) => Gallery.getGallery(key).photos;

/** Largura e altura de um WebP (VP8, VP8L ou VP8X), sem dependências. */
function webpSize(file) {
  const bytes = fs.readFileSync(path.join(root, file));
  const chunk = bytes.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

function whatsapp(message) {
  return `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(message)}`;
}

// Versões (?v=) dos arquivos compartilhados: as mesmas de contato.html, para não duplicar cache.
const contactHtml = read('contato.html');
const versionOf = (file) => {
  const match = contactHtml.match(new RegExp(`${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=([^"]+)"`));
  if (!match) throw new Error(`contato.html não carrega ${file}`);
  return `/${file}?v=${match[1]}`;
};
const contentCss = `/css/conteudo.css?v=${crypto.createHash('sha1').update(read('css/conteudo.css')).digest('hex').slice(0, 10)}`;

/** Troca caminhos relativos (assets/, css/, js/) por absolutos dentro de src, srcset e href. */
function absolutize(html) {
  return html.replace(/\b(src|srcset|href)="([^"]*)"/g, (match, attribute, value) => {
    const fixed = value.replace(/(^|,\s*)(assets|css|js)\//g, '$1/$2/');
    return `${attribute}="${fixed}"`;
  });
}

function headerHtml(active) {
  let header = contactHtml.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
  header = absolutize(header)
    .replace(' is-active" href="#conteudo" aria-current="page">Contato', '" href="/contato">Contato')
    .replace(/ is-active"/g, '"').replace(/ aria-current="page"/g, '');
  if (active) {
    header = header.replace(`<a class="nav-link" href="${active}">`, `<a class="nav-link is-active" href="${active}" aria-current="page">`);
  }
  return header;
}

function footerHtml(message) {
  const footer = contactHtml.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)[0];
  // Só os links do WhatsApp da Quinta ganham a mensagem da página; o crédito da Køben fica como está.
  return absolutize(footer).replace(new RegExp(`https://wa\\.me/${B.whatsapp}\\?text=[^"]+`, 'g'), esc(whatsapp(message)));
}

/** Meta tags geográficas (sinal leve de localização). A home tem as mesmas linhas, escritas à mão. */
function geoMeta() {
  return [
    `    <meta name="geo.region" content="BR-CE" />`,
    `    <meta name="geo.placename" content="${esc(B.locality)}" />`,
    `    <meta name="geo.position" content="${B.latitude};${B.longitude}" />`,
    `    <meta name="ICBM" content="${B.latitude}, ${B.longitude}" />`
  ].join('\n');
}

/** "Atualizado em" visível, com <time> legível por máquinas. */
const updatedLine = () => `<p class="cp-note cp-updated">Atualizado em <time datetime="${Content.updated.iso}">${Content.updated.label}</time></p>`;

// ------------------------------------------------------------------------------------------------------- JSON-LD

const businessId = `${origin}/#pousada`;
const websiteId = `${origin}/#site`;

const amenity = (name) => ({ '@type': 'LocationFeatureSpecification', name, value: true });

function lodgingBusiness() {
  const photos = [
    'assets/laranja-da-terra/exterior/fachada-principal.webp',
    'assets/laranja-da-terra/quintal/chale-fogueira-noite.webp',
    'assets/laranja-lima/exterior/01.webp',
    'assets/chale-tangerina/exterior/01.webp',
    'assets/experiencias/cafe-da-manha/buffet.webp',
    'assets/experiencias/abertura-jardim.webp'
  ];
  return {
    '@type': 'LodgingBusiness',
    '@id': businessId,
    name: B.name,
    alternateName: B.shortName,
    description: 'Pousada rural com cinco chalés no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará, na Serra da Ibiapaba. Café da manhã incluso, fogueira à noite, banheira natural e restaurante próprio.',
    url: `${origin}/`,
    logo: abs('assets/brand/icon-512.png'),
    image: photos.map(abs),
    legalName: B.legalName,
    taxID: B.taxId,
    telephone: B.telephone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: B.streetAddress,
      addressLocality: B.locality,
      addressRegion: B.region,
      postalCode: B.postalCode,
      addressCountry: B.country
    },
    geo: { '@type': 'GeoCoordinates', latitude: B.latitude, longitude: B.longitude },
    hasMap: B.googleMaps,
    priceRange: B.priceRange,
    currenciesAccepted: 'BRL',
    checkinTime: B.checkin,
    checkoutTime: B.checkout,
    numberOfRooms: Object.keys(chaletData).length,
    petsAllowed: true,
    availableLanguage: [{ '@type': 'Language', name: 'Português', alternateName: 'pt-BR' }],
    amenityFeature: [
      'Café da manhã incluso', 'Wi-Fi gratuito', 'Estacionamento gratuito', 'Ar-condicionado', 'Smart TV',
      'Fogueira e lareira externa', 'Jacuzzi rústica externa', 'Varanda com rede', 'Restaurante', 'Aceita animais de estimação'
    ].map(amenity),
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: B.telephone,
      contactType: 'reservations',
      availableLanguage: 'Portuguese',
      hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '08:00', closes: '22:00' }
    },
    // Viçosa do Ceará → Serra da Ibiapaba → Ceará
    containedInPlace: {
      '@type': 'City',
      name: 'Viçosa do Ceará',
      containedInPlace: {
        '@type': 'Place',
        name: 'Serra da Ibiapaba',
        containedInPlace: { '@type': 'AdministrativeArea', name: 'Ceará, Brasil' }
      }
    },
    potentialAction: {
      '@type': 'ReserveAction',
      name: 'Reservar um chalé',
      target: { '@type': 'EntryPoint', urlTemplate: `${origin}/reservas`, inLanguage: 'pt-BR', actionPlatform: ['https://schema.org/DesktopWebPlatform', 'https://schema.org/MobileWebPlatform'] },
      result: { '@type': 'LodgingReservation', name: 'Reserva de chalé na Quinta dos Laranjais' }
    },
    areaServed: [
      { '@type': 'City', name: 'Viçosa do Ceará' },
      { '@type': 'Place', name: 'Serra da Ibiapaba' }
    ],
    containsPlace: Object.keys(chaletData).map((key) => ({ '@id': `${origin}${chaletUrl(key)}#chale` })),
    sameAs: [B.instagram, B.googleProfile, ...Object.values(chaletData).map((chalet) => chalet.airbnb)],
    identifier: { '@type': 'PropertyValue', propertyID: 'Google Knowledge Graph', value: B.googleKnowledgeId }
  };
}

const businessRef = () => ({ '@type': 'LodgingBusiness', '@id': businessId, name: B.name, url: `${origin}/` });

function website() {
  return {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${origin}/`,
    name: B.name,
    alternateName: B.shortName,
    inLanguage: 'pt-BR',
    publisher: { '@id': businessId }
  };
}

function breadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, url], index) => ({ '@type': 'ListItem', position: index + 1, name, item: `${origin}${url}` }))
  };
}

function graph(nodes) {
  return `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }, null, 2)}\n    </script>`;
}

// ---------------------------------------------------------------------------------------------------- componentes

const icons = {
  check: '<path d="m5 12.5 4.2 4.2L19 7" />',
  whatsapp: '<path d="M20.5 11.7a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.4-4.4a8.4 8.4 0 1 1 15.6-4.4Z"/>',
  arrow: '<path d="M5 12h14M14 7l5 5-5 5" />',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
  guest: '<circle cx="12" cy="8" r="3.4"/><path d="M5.5 20c.8-3.6 3.3-5.6 6.5-5.6s5.7 2 6.5 5.6"/>',
  bed: '<path d="M3 20V5m18 15V8M3 16h18M3 10h18v6H3zM6 10V7h5v3m2 0V7h5v3"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7"/>'
};
const icon = (name) => `<svg class="cp-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;

function waButton(message, label = 'Falar no WhatsApp', variant = '') {
  return `<a class="cp-button${variant}" href="${esc(whatsapp(message))}" target="_blank" rel="noopener noreferrer">${icon('whatsapp')}<span>${esc(label)}</span><span class="sr-only"> (abre em nova aba)</span></a>`;
}

function breadcrumbNav(items) {
  const last = items.length - 1;
  return `<nav class="cp-breadcrumb" aria-label="Você está aqui" data-motion="fade" data-motion-delay="200"><ol>${items.map(([name, url], index) => (index === last
    ? `<li><span aria-current="page">${esc(name)}</span></li>`
    : `<li><a href="${url}">${esc(name)}</a></li>`)).join('')}</ol></nav>`;
}

/** Folhas da entrada do banner (D041): cobrem a foto parada e se abrem, esquerda para cima e direita para baixo. */
const heroLeaves = '<span class="m-leaves" data-motion="leaves" aria-hidden="true"></span>';

/** Foto de topo: WebP responsivo; `sizes` 100vw e prioridade alta (é o LCP). */
function heroPicture({ src, srcset, alt, width, height }) {
  return `<picture class="cp-hero-media"><img src="${src}"${srcset ? ` srcset="${srcset}" sizes="100vw"` : ''} alt="${esc(alt)}" width="${width}" height="${height}" fetchpriority="high" decoding="async" /></picture>`;
}

function hero({ image, crumbs, eyebrow, title, lead, actions = '', modifier = '' }) {
  return `<section class="cp-hero${modifier ? ` cp-hero--${modifier}` : ''}" data-site-hero aria-labelledby="cp-title" data-motion-scope>
        ${heroPicture(image)}
        <span class="cp-hero-shade" aria-hidden="true"></span>
        <div class="cp-hero-inner">
          ${breadcrumbNav(crumbs)}
          <p class="cp-eyebrow" data-motion="wipe" data-motion-delay="280">${esc(eyebrow)}</p>
          <h1 id="cp-title" data-motion="lines" data-motion-delay="400">${esc(title)}</h1>
          ${lead ? `<p class="cp-lead" data-motion="fade" data-motion-delay="640">${esc(lead)}</p>` : ''}
          ${actions ? `<div class="cp-actions" data-motion="fade" data-motion-delay="740">${actions}</div>` : ''}
        </div>
        ${heroLeaves}
      </section>`;
}

function photo(src, alt, width, height, sizes, extra = '') {
  return `<img src="${src}" alt="${esc(alt)}" width="${width}" height="${height}" sizes="${sizes}" loading="lazy" decoding="async"${extra} />`;
}

function galleryPhoto(item, sizes) {
  const srcset = `/${item.thumb} 480w, /${item.medium} 960w`;
  return `<img src="/${item.medium}" srcset="${srcset}" sizes="${sizes}" alt="${esc(item.alt)}" width="${item.width}" height="${item.height}" loading="lazy" decoding="async" />`;
}

/** Foto do guia: as versões 640/1080 de assets/experiencias/<pasta>/<nome>. */
function guidePhoto(dir, name, alt, sizes) {
  const base = `assets/experiencias/${dir}/${name}`;
  const big = fs.existsSync(path.join(root, `${base}-1080.webp`)) ? `${base}-1080.webp` : `${base}-1440.webp`;
  const [width, height] = webpSize(big);
  return `<img src="/${big}" srcset="/${base}-640.webp 640w, /${big} ${width}w" sizes="${sizes}" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async" />`;
}

function chaletCard(key, headingLevel = 'h3') {
  const chalet = chaletData[key];
  const text = Content.chalets[key];
  const cover = galleryOf(key)[0];
  const name = chaletName(key);
  return `<article class="cp-card" data-motion="rise">
            <a class="cp-card-media" href="${chaletUrl(key)}" tabindex="-1" aria-hidden="true">${galleryPhoto(cover, '(max-width: 700px) calc(100vw - 48px), (max-width: 1100px) 45vw, 30vw')}</a>
            <div class="cp-card-body">
              <p class="cp-card-meta">${icon('guest')}Até ${chalet.capacity} pessoas · ${esc(text.audience)}</p>
              <${headingLevel} class="cp-card-title"><a href="${chaletUrl(key)}">${esc(name)}</a></${headingLevel}>
              <p>${esc(text.lead)}</p>
              <a class="cp-text-link" href="${chaletUrl(key)}">Conhecer o ${esc(name.replace(/^Chalé /, 'chalé '))}${icon('arrow')}</a>
            </div>
          </article>`;
}

function ctaBand({ title, text, message, secondary }) {
  return `<section class="cp-cta" aria-labelledby="cp-cta-title" data-motion-scope>
        <div class="cp-wrap cp-cta-inner">
          <h2 id="cp-cta-title" data-motion="lines">${esc(title)}</h2>
          <p data-motion="fade" data-motion-delay="200">${esc(text)}</p>
          <div class="cp-actions" data-motion="fade" data-motion-delay="300">
            ${waButton(message)}
            ${secondary || '<a class="cp-button cp-button--outline" href="/#reservas">Ver datas disponíveis</a>'}
          </div>
        </div>
      </section>`;
}

// ---------------------------------------------------------------------------------------------------- página base

function page({ file, url, title, description, ogImage, ogAlt, noindex = false, active, heroImage, body, jsonld, message, bodyClass = '' }) {
  if (title.length > 70) console.warn(`aviso: título longo (${title.length}) em ${url}`);
  if (description.length < 120 || description.length > 170) console.warn(`aviso: descrição com ${description.length} caracteres em ${url}`);
  const canonical = `${origin}${url}`;
  const og = abs(ogImage);
  const preload = heroImage.srcset
    ? `<link rel="preload" as="image" href="${heroImage.src}" imagesrcset="${heroImage.srcset}" imagesizes="100vw" fetchpriority="high" />`
    : `<link rel="preload" as="image" href="${heroImage.src}" fetchpriority="high" />`;
  const html = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#4d3528" />
    <!-- Gerado por scripts/generate-pages.cjs: edite os textos em scripts/page-content.cjs e rode o gerador. -->
    <meta name="description" content="${esc(description)}" />
${geoMeta()}
${noindex ? '    <meta name="robots" content="noindex, follow" />\n' : `    <link rel="canonical" href="${canonical}" />\n`}    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(B.name)}" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${og}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(ogAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${og}" />
    <meta name="twitter:image:alt" content="${esc(ogAlt)}" />
    <script src="${versionOf('js/page-lifecycle.js')}"></script>
    <script src="${versionOf('js/page-loader.js')}"></script>
    <link rel="icon" href="/favicon.ico" sizes="32x32" />
    <link rel="icon" type="image/png" sizes="192x192" href="/assets/brand/icon-192.png" />
    <link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png?v=20261012-centered" />
    <link rel="manifest" href="/site.webmanifest" />
    ${preload}
    <link rel="preload" href="/assets/fonts/cormorant-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/assets/fonts/montserrat-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${versionOf('css/fonts.css')}" />
    <link rel="stylesheet" href="${versionOf('css/styles.css')}" />
    <link rel="stylesheet" href="${versionOf('css/site-menu.css')}" />
    <link rel="stylesheet" href="${versionOf('css/home-motion.css')}" />
    <link rel="stylesheet" href="${contentCss}" />
    <link rel="preload" as="style" href="${versionOf('css/footer.css')}" onload="this.onload=null;this.rel='stylesheet'" />
    <noscript><link rel="stylesheet" href="${versionOf('css/footer.css')}" /></noscript>
    ${graph(jsonld)}
    <title>${esc(title)}</title>
  </head>
  <body class="content-page${bodyClass ? ` ${bodyClass}` : ''}">
    <a class="skip-link" href="#conteudo">Ir para o conteúdo</a>
    ${headerHtml(active)}
    <main id="conteudo">
      ${body}
    </main>
    ${footerHtml(message)}

    <script src="${versionOf('js/site-config.js')}"></script>
    <script src="${versionOf('js/anchor-navigation.js')}"></script>
    <script src="${versionOf('js/site-nav.js')}"></script>
    <script src="${versionOf('js/home-motion.js')}"></script>
    <script src="${versionOf('js/footer.js')}"></script>
    <script src="${versionOf('js/smooth-scroll.js')}"></script>
  </body>
</html>
`;
  const absolute = path.join(root, file);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, html);
  console.log(`${file} → ${url}${noindex ? ' (noindex)' : ''}`);
  return { file, url, noindex };
}

// ---------------------------------------------------------------------------------------------------------- páginas

const generated = [];

// /chales/<slug>
for (const key of Content.chaletOrder) {
  const chalet = chaletData[key];
  const text = Content.chalets[key];
  const name = chaletName(key);
  const url = chaletUrl(key);
  const photos = galleryOf(key);
  const cover = photos[0];
  const share = Share.chalets.find((entry) => entry.key === key);
  // Galeria: até 8 fotos, alternando ambientes para mostrar o chalé inteiro.
  const byRoom = new Map();
  photos.forEach((item) => { if (!byRoom.has(item.roomId)) byRoom.set(item.roomId, []); byRoom.get(item.roomId).push(item); });
  const selection = [];
  for (let round = 0; selection.length < 8 && round < 4; round++) {
    for (const list of byRoom.values()) if (list[round] && selection.length < 8 && list[round] !== cover) selection.push(list[round]);
  }
  const amenities = [...new Map(chalet.amenities.map(([, label]) => [label, label])).values()];
  const facts = chalet.facts.map(([kind, label, detail]) => `<li>${icon(kind === 'guest' ? 'guest' : kind === 'bed' ? 'bed' : 'leaf')}<span><strong>${esc(label)}</strong>${esc(detail)}</span></li>`).join('');
  const others = Content.chaletOrder.filter((other) => other !== key);
  const message = `Olá! Vi o ${name} no site da Quinta dos Laranjais e gostaria de saber a disponibilidade para as minhas datas.`;
  const body = `${hero({
    image: { src: `/${cover.src}`, srcset: `/${cover.medium} 960w, /${cover.src} ${cover.width}w`, alt: cover.alt, width: cover.width, height: cover.height },
    crumbs: [['Início', '/'], ['Chalés', '/chales'], [name, url]],
    eyebrow: `Chalé na serra · ${B.locality}`,
    title: name,
    lead: text.lead,
    actions: `<a class="cp-button cp-button--light" href="/?chale=${encodeURIComponent(key)}#acomodacoes">Ver datas e reservar</a>${waButton(message, 'WhatsApp', ' cp-button--ghost')}`
  })}

      <section class="cp-section" aria-labelledby="cp-about-title" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">O chalé</p>
            <h2 id="cp-about-title" data-motion="lines">${esc(name)}, na serra de Viçosa do Ceará</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            <p>${esc(chalet.story.intro)}</p>
            <ul class="cp-facts" aria-label="Destaques do ${esc(name)}">${facts}</ul>
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-gallery-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-gallery-title" class="cp-section-title" data-motion="lines">Fotos do ${esc(name.replace(/^Chalé /, 'chalé '))}</h2>
          <div class="cp-gallery">
            ${selection.map((item, index) => `<figure data-motion="image" data-motion-delay="${(index % 4) * 70}">${galleryPhoto(item, '(max-width: 700px) calc(100vw - 48px), (max-width: 1100px) 45vw, 30vw')}<figcaption>${esc(item.roomTitle)}</figcaption></figure>`).join('\n            ')}
          </div>
          <p class="cp-center"><a class="cp-button cp-button--outline" href="/?chale=${encodeURIComponent(key)}#acomodacoes">Ver todas as fotos</a></p>
        </div>
      </section>

      <section class="cp-section" aria-labelledby="cp-space-title" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">Detalhes</p>
            <h2 id="cp-space-title" data-motion="lines">O espaço e as comodidades</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            ${chalet.story.sections.map((section) => `<h3>${esc(section.title)}</h3>\n            ${section.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n            ')}`).join('\n            ')}
            <h3>Comodidades</h3>
            <ul class="cp-amenities">${amenities.map((label) => `<li>${icon('check')}${esc(label)}</li>`).join('')}</ul>
            <p class="cp-note">Check-in das 14h às 17h · check-out até as 11h · até ${chalet.petCapacity} pets.</p>
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-others-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-others-title" class="cp-section-title" data-motion="lines">Conheça os outros chalés</h2>
          <div class="cp-cards cp-cards--four">
          ${others.map((other) => chaletCard(other)).join('\n          ')}
          </div>
          <p class="cp-center"><a class="cp-text-link" href="/chales">Ver todos os chalés em Viçosa do Ceará${icon('arrow')}</a> <span class="cp-sep" aria-hidden="true">·</span> <a class="cp-text-link" href="/como-chegar">Como chegar à Quinta${icon('arrow')}</a></p>
        </div>
      </section>

      ${ctaBand({
        title: `Reserve o ${name}`,
        text: 'Escolha as datas no site ou fale com a gente pelo WhatsApp: na reserva direta há condição especial.',
        message,
        secondary: `<a class="cp-button cp-button--outline" href="/?chale=${encodeURIComponent(key)}#acomodacoes">Ver datas e reservar</a>`
      })}`;
  const accommodation = {
    '@type': 'Accommodation',
    '@id': `${origin}${url}#chale`,
    name,
    description: chalet.description,
    url: `${origin}${url}`,
    image: [cover, ...selection].slice(0, 6).map((item) => abs(item.src)),
    occupancy: { '@type': 'QuantitativeValue', minValue: 1, maxValue: chalet.capacity, unitText: 'hóspedes' },
    bed: text.beds.map(([type, count]) => ({ '@type': 'BedDetails', typeOfBed: type, numberOfBeds: count })),
    accommodationCategory: 'Chalé',
    amenityFeature: amenities.map(amenity),
    petsAllowed: true,
    containedInPlace: { '@id': businessId },
    sameAs: chalet.airbnb
  };
  generated.push(page({
    file: `chales/${slugs[key]}.html`, url, title: text.title, description: text.description,
    ogImage: share.image, ogAlt: share.alt, active: '/chales', heroImage: { src: `/${cover.src}`, srcset: `/${cover.medium} 960w, /${cover.src} ${cover.width}w` },
    jsonld: [accommodation, businessRef(), breadcrumb([['Início', '/'], ['Chalés', '/chales'], [name, url]])],
    message, body
  }));
}

// /chales
{
  const P = Content.chaletsPage;
  const share = Share.sections.find((entry) => entry.id === 'chales');
  const heroSrc = 'assets/laranja-da-terra/quintal/chale-fogueira-noite.webp';
  const [width, height] = webpSize(heroSrc);
  const heroSet = fs.existsSync(path.join(root, heroSrc.replace('.webp', '-960.webp'))) ? `/${heroSrc.replace('.webp', '-960.webp')} 960w, /${heroSrc} ${width}w` : '';
  const message = 'Olá! Vi os chalés no site da Quinta dos Laranjais e gostaria de ajuda para escolher o ideal para a minha viagem.';
  const body = `${hero({
    image: { src: `/${heroSrc}`, srcset: heroSet, alt: 'Chalé da Quinta dos Laranjais iluminado à noite, com fogueira acesa no quintal', width, height },
    crumbs: [['Início', '/'], ['Chalés', '/chales']],
    eyebrow: 'Hospedagem na Serra da Ibiapaba',
    title: 'Chalés em Viçosa do Ceará',
    lead: 'Cinco chalés entre o jardim e as montanhas, para casal, família ou amigos.',
    actions: `<a class="cp-button cp-button--light" href="/#reservas">Ver datas disponíveis</a>`
  })}

      <section class="cp-section" aria-labelledby="cp-intro-title" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">Acomodações</p>
            <h2 id="cp-intro-title" data-motion="lines">Um chalé para cada jeito de viajar</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            ${P.intro.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n            ')}
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-list-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-list-title" class="cp-section-title" data-motion="lines">Nossos chalés</h2>
          <div class="cp-cards">
          ${Content.chaletOrder.map((key) => chaletCard(key)).join('\n          ')}
          </div>
        </div>
      </section>

      <section class="cp-section" aria-labelledby="cp-compare-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-compare-title" class="cp-section-title" data-motion="lines">Compare os chalés</h2>
          <div class="cp-table-wrap" data-motion="fade">
            <table class="cp-table cp-table--wrap">
              <caption class="sr-only">Comparação dos cinco chalés da Quinta dos Laranjais: capacidade, camas e comodidades</caption>
              <thead><tr><th scope="col">Chalé</th><th scope="col">Pessoas</th><th scope="col">Camas</th><th scope="col">Indicado para</th><th scope="col">Jacuzzi rústica</th><th scope="col">Área gourmet</th><th scope="col">Frigobar</th><th scope="col">Pets</th></tr></thead>
              <tbody>
                ${Content.chaletOrder.map((key) => {
    const chalet = chaletData[key];
    const labels = chalet.amenities.map(([, label]) => label);
    const has = (label) => (labels.includes(label) ? 'Sim' : 'Não');
    return `<tr><th scope="row"><a href="${chaletUrl(key)}">${esc(chaletName(key))}</a></th><td>até ${chalet.capacity}</td><td>${esc(Content.chalets[key].bedShort)}</td><td>${esc(Content.chalets[key].audience)}</td><td>${has('Jacuzzi rústica externa')}</td><td>${has('Área gourmet equipada')}</td><td>${has('Frigobar')}</td><td>até ${chalet.petCapacity}</td></tr>`;
  }).join('\n                ')}
              </tbody>
            </table>
          </div>
          <p class="cp-note">Todos os chalés têm café da manhã incluso, Wi-Fi, ar-condicionado, Smart TV, lareira externa e estacionamento gratuito.</p>
        </div>
      </section>

      <section class="cp-section" aria-labelledby="cp-included-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-included-title" class="cp-section-title" data-motion="lines">Incluso em todas as estadias</h2>
          <ul class="cp-included">
            ${P.included.map(([label, detail]) => `<li data-motion="fade">${icon('check')}<span><strong>${esc(label)}</strong>${esc(detail)}</span></li>`).join('\n            ')}
          </ul>
          <p class="cp-center"><a class="cp-text-link" href="/informacoes-e-politicas">Informações e políticas${icon('arrow')}</a> <span class="cp-sep" aria-hidden="true">·</span> <a class="cp-text-link" href="/o-que-fazer-em-vicosa-do-ceara">O que fazer em Viçosa do Ceará${icon('arrow')}</a></p>
        </div>
      </section>

      ${ctaBand({ title: 'Precisa de ajuda para escolher?', text: 'Conte quantas pessoas vão e as datas da viagem: a gente indica o chalé ideal.', message })}`;
  const list = {
    '@type': 'ItemList',
    name: 'Chalés da Quinta dos Laranjais',
    itemListElement: Content.chaletOrder.map((key, index) => ({ '@type': 'ListItem', position: index + 1, url: `${origin}${chaletUrl(key)}`, name: chaletName(key) }))
  };
  generated.push(page({
    file: 'chales.html', url: '/chales', title: P.title, description: P.description,
    ogImage: share.image, ogAlt: share.alt, active: '/chales', heroImage: { src: `/${heroSrc}`, srcset: heroSet },
    jsonld: [list, businessRef(), breadcrumb([['Início', '/'], ['Chalés', '/chales']])], message, body
  }));
}

// /como-chegar
{
  const P = Content.howToGet;
  const heroSrc = 'assets/experiencias/vicosa/igreja-matriz-1080.webp';
  const [width, height] = webpSize(heroSrc);
  const heroSet = `/assets/experiencias/vicosa/igreja-matriz-640.webp 640w, /${heroSrc} ${width}w`;
  const mapsRoute = `https://www.google.com/maps/dir/?api=1&destination=${B.latitude},${B.longitude}`;
  const waze = `https://waze.com/ul?ll=${B.latitude},${B.longitude}&navigate=yes`;
  const message = 'Olá! Estou planejando a viagem até a Quinta dos Laranjais e gostaria de uma ajuda com o caminho.';
  const [mapWidth, mapHeight] = webpSize('assets/location/localizacao-chale.webp');
  const body = `${hero({
    image: { src: `/${heroSrc}`, srcset: heroSet, alt: 'Igreja Matriz de Nossa Senhora da Assunção, no centro histórico de Viçosa do Ceará', width, height },
    crumbs: [['Início', '/'], ['Como chegar', '/como-chegar']],
    eyebrow: 'Localização · Serra da Ibiapaba',
    title: 'Como chegar em Viçosa do Ceará',
    lead: 'A Quinta fica no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará.',
    actions: `<a class="cp-button cp-button--light" href="${esc(mapsRoute)}" target="_blank" rel="noopener noreferrer">Abrir no Google Maps<span class="sr-only"> (abre em nova aba)</span></a><a class="cp-button cp-button--ghost" href="${esc(waze)}" target="_blank" rel="noopener noreferrer">Abrir no Waze<span class="sr-only"> (abre em nova aba)</span></a>`
  })}

      <section class="cp-section" aria-labelledby="cp-where-title" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">Onde estamos</p>
            <h2 id="cp-where-title" data-motion="lines">No alto da serra, perto do centro</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            ${P.intro.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n            ')}
            <address class="cp-address">${icon('pin')}<span><strong>${esc(B.name)}</strong>${esc(B.streetAddress)}<br />${esc(B.locality)} – ${esc(B.region)}, ${esc(B.postalCode)}<br /><a href="tel:+${B.whatsapp}">${esc(B.telephoneDisplay)}</a></span></address>
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-distances-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-distances-title" class="cp-section-title" data-motion="lines">Distâncias até a Quinta</h2>
          <div class="cp-table-wrap" data-motion="fade">
            <table class="cp-table">
              <caption class="sr-only">Distância e tempo aproximado de carro até a Quinta dos Laranjais</caption>
              <thead><tr><th scope="col">Saindo de</th><th scope="col">Distância</th><th scope="col">Tempo de carro</th></tr></thead>
              <tbody>
                ${P.routes.map(([city, distance, time]) => `<tr><th scope="row">${esc(city)}</th><td>${esc(distance)}</td><td>${esc(time)}</td></tr>`).join('\n                ')}
              </tbody>
            </table>
          </div>
          <p class="cp-note">${esc(P.note)}</p>
        </div>
      </section>

      <section class="cp-section" aria-labelledby="cp-routes-title" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">Rotas</p>
            <h2 id="cp-routes-title" data-motion="lines">O caminho, de onde você vier</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            ${P.sections.map((section) => `<h3 id="${section.id}">${esc(section.title)}</h3>\n            ${section.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n            ')}`).join('\n            ')}
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-map-title" data-motion-scope>
        <div class="cp-wrap cp-map">
          <figure class="cp-map-media" data-motion="image">${photo('/assets/location/localizacao-chale.webp', 'Chalé da Quinta dos Laranjais cercado de verde no Sítio Tabatinga', mapWidth, mapHeight, '(max-width: 900px) calc(100vw - 48px), 50vw')}</figure>
          <div class="cp-map-copy">
            <h2 id="cp-map-title" data-motion="lines">Trace a rota no mapa</h2>
            <p data-motion="fade" data-motion-delay="160">No mapa interativo da página inicial você digita a sua cidade e vê o trajeto, a distância e o tempo até a Quinta.</p>
            <div class="cp-actions" data-motion="fade" data-motion-delay="240">
              <a class="cp-button" href="/#localizacao">Abrir o mapa da Quinta</a>
              <a class="cp-button cp-button--outline" href="${esc(mapsRoute)}" target="_blank" rel="noopener noreferrer">Google Maps<span class="sr-only"> (abre em nova aba)</span></a>
            </div>
            <p class="cp-note"><a class="cp-text-link" href="/o-que-fazer-em-vicosa-do-ceara">Veja o que fazer em Viçosa do Ceará${icon('arrow')}</a></p>
            ${updatedLine()}
          </div>
        </div>
      </section>

      ${ctaBand({ title: 'Ficou alguma dúvida sobre o caminho?', text: 'Fale com a gente pelo WhatsApp, todos os dias, das 8h às 22h.', message })}`;
  const share = Share.sections.find((entry) => entry.id === 'localizacao');
  generated.push(page({
    file: 'como-chegar.html', url: '/como-chegar', title: P.title, description: P.description,
    ogImage: share.image, ogAlt: share.alt, heroImage: { src: `/${heroSrc}`, srcset: heroSet },
    jsonld: [{ ...businessRef(), address: lodgingBusiness().address, geo: lodgingBusiness().geo, hasMap: B.googleMaps, telephone: B.telephone }, breadcrumb([['Início', '/'], ['Como chegar', '/como-chegar']])],
    message, body
  }));
}

// /o-que-fazer-em-vicosa-do-ceara
{
  const P = Content.guide;
  const heroSrc = 'assets/experiencias/vicosa/igreja-do-ceu-1080.webp';
  const [width, height] = webpSize(heroSrc);
  const heroSet = `/assets/experiencias/vicosa/igreja-do-ceu-640.webp 640w, /${heroSrc} ${width}w`;
  const url = '/o-que-fazer-em-vicosa-do-ceara';
  const message = 'Olá! Vi o guia de Viçosa do Ceará no site da Quinta dos Laranjais e gostaria de ajuda para montar meu roteiro.';
  const attraction = (item, dir) => `<article class="cp-attraction" id="${item.id}" data-motion="rise">
            <figure>${guidePhoto(item.imageDir || dir, item.image, item.alt, '(max-width: 700px) calc(100vw - 48px), (max-width: 1100px) 45vw, 30vw')}</figure>
            <div class="cp-attraction-body">
              <p class="cp-card-meta">${esc(item.eyebrow)}</p>
              <h3>${esc(item.title)}</h3>
              ${item.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n              ')}
            </div>
          </article>`;
  const body = `${hero({
    image: { src: `/${heroSrc}`, srcset: heroSet, alt: 'Igreja do Céu no alto do morro, com vista para Viçosa do Ceará', width, height },
    crumbs: [['Início', '/'], ['O que fazer em Viçosa do Ceará', url]],
    eyebrow: 'Guia da Quinta · Serra da Ibiapaba',
    title: 'O que fazer em Viçosa do Ceará',
    lead: 'Centro histórico, igrejas, engenhos, cachoeiras e bate-voltas pela Serra da Ibiapaba.'
  })}

      <section class="cp-section" aria-labelledby="cp-guide-intro" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">A cidade</p>
            <h2 id="cp-guide-intro" data-motion="lines">Uma cidade de serra, história e natureza</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            ${P.intro.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n            ')}
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-city-title" data-motion-scope>
        <div class="cp-wrap">
          <p class="cp-kicker" data-motion="wipe">Na cidade</p>
          <h2 id="cp-city-title" class="cp-section-title" data-motion="lines">Pontos turísticos de Viçosa do Ceará</h2>
          <div class="cp-cards cp-cards--four">
          ${P.city.map((item) => attraction(item, 'vicosa')).join('\n          ')}
          </div>
        </div>
      </section>

      <section class="cp-section" aria-labelledby="cp-around-title" data-motion-scope>
        <div class="cp-wrap">
          <p class="cp-kicker" data-motion="wipe">Nos arredores</p>
          <h2 id="cp-around-title" class="cp-section-title" data-motion="lines">Bate-voltas pela Rota da Ibiapaba</h2>
          <div class="cp-cards">
          ${P.around.map((item) => attraction(item, 'arredores')).join('\n          ')}
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-itinerary-title" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">Sugestão</p>
            <h2 id="cp-itinerary-title" data-motion="lines">Três dias na serra, sem correria</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            <ol class="cp-steps">${P.itinerary.map(([title, text]) => `<li><strong>${esc(title)}</strong><span>${esc(text)}</span></li>`).join('')}</ol>
            <p>Entre um passeio e outro, a Quinta é o lugar para desacelerar: <a href="/experiencias">conheça as experiências da Quinta</a>, como o café da manhã entre laranjeiras e a banheira natural, e <a href="/chales">escolha o seu chalé em Viçosa do Ceará</a>.</p>
            <p class="cp-note">${esc(P.note)}</p>
            ${updatedLine()}
          </div>
        </div>
      </section>

      ${ctaBand({ title: 'Quer ajuda para montar o roteiro?', text: 'Conte quantos dias você terá na serra: a equipe da Quinta combina os passeios com o ritmo da sua hospedagem.', message, secondary: '<a class="cp-button cp-button--outline" href="/como-chegar">Como chegar</a>' })}`;
  const attractions = [...P.city, ...P.around];
  const share = Share.pages.find((entry) => entry.id === 'experiencias');
  generated.push(page({
    file: 'o-que-fazer-em-vicosa-do-ceara.html', url, title: P.title, description: P.description,
    ogImage: share.image, ogAlt: share.alt, active: '/experiencias', heroImage: { src: `/${heroSrc}`, srcset: heroSet },
    jsonld: [
      {
        '@type': 'TouristDestination',
        name: 'Viçosa do Ceará',
        description: 'Cidade histórica na Serra da Ibiapaba, no Ceará.',
        url: `${origin}${url}`,
        includesAttraction: attractions.map((item) => ({ '@type': 'TouristAttraction', name: item.title, description: item.paragraphs[0], image: abs(`assets/experiencias/${item.imageDir || (P.city.includes(item) ? 'vicosa' : 'arredores')}/${item.image}-640.webp`) }))
      },
      businessRef(),
      breadcrumb([['Início', '/'], ['O que fazer em Viçosa do Ceará', url]])
    ],
    message, body
  }));
}

// /perguntas-frequentes
{
  const P = Content.faq;
  const heroSrc = 'assets/performance/faq-chale-01-960.webp';
  const [width, height] = webpSize(heroSrc);
  const heroSet = `/assets/performance/faq-chale-01-480.webp 480w, /${heroSrc} ${width}w`;
  const message = 'Olá! Tenho uma dúvida sobre a hospedagem na Quinta dos Laranjais: ';
  let counter = 0;
  const body = `${hero({
    image: { src: `/${heroSrc}`, srcset: heroSet, alt: 'Chalé da Quinta dos Laranjais entre o jardim e as árvores', width, height },
    crumbs: [['Início', '/'], ['Perguntas frequentes', '/perguntas-frequentes']],
    eyebrow: 'Tem alguma dúvida?',
    title: 'Perguntas frequentes',
    lead: 'Tudo o que os hóspedes costumam perguntar antes de reservar.'
  })}

      ${P.groups.map((group, groupIndex) => `<section class="cp-section${groupIndex % 2 ? ' cp-section--white' : ''}" aria-labelledby="cp-faq-${groupIndex}" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <h2 id="cp-faq-${groupIndex}" data-motion="lines">${esc(group.title)}</h2>
          </div>
          <div class="cp-faq" data-motion="fade" data-motion-delay="160">
            ${group.items.map(([question, answer]) => `<details class="cp-faq-item"${counter++ === 0 ? ' open' : ''}><summary><h3>${esc(question)}</h3><span class="cp-faq-sign" aria-hidden="true"></span></summary><p>${esc(answer)}</p></details>`).join('\n            ')}
          </div>
        </div>
      </section>`).join('\n\n      ')}

      <section class="cp-section" aria-labelledby="cp-faq-more" data-motion-scope>
        <div class="cp-wrap cp-links">
          <h2 id="cp-faq-more" class="cp-section-title" data-motion="lines">Continue planejando</h2>
          ${updatedLine()}
          <ul data-motion="fade">
            <li><a class="cp-text-link" href="/informacoes-e-politicas">Informações e políticas${icon('arrow')}</a></li>
            <li><a class="cp-text-link" href="/reservas">Como reservar${icon('arrow')}</a></li>
            <li><a class="cp-text-link" href="/chales">Conheça os chalés em Viçosa do Ceará${icon('arrow')}</a></li>
            <li><a class="cp-text-link" href="/como-chegar">Como chegar à Quinta${icon('arrow')}</a></li>
            <li><a class="cp-text-link" href="/o-que-fazer-em-vicosa-do-ceara">O que fazer em Viçosa do Ceará${icon('arrow')}</a></li>
            <li><a class="cp-text-link" href="/gastronomia">Restaurante Flor de Laranjeira${icon('arrow')}</a></li>
          </ul>
        </div>
      </section>

      ${ctaBand({ title: 'Não encontrou a sua resposta?', text: 'Fale com a gente pelo WhatsApp, todos os dias, das 8h às 22h.', message })}`;
  const faqLd = {
    '@type': 'FAQPage',
    url: `${origin}/perguntas-frequentes`,
    inLanguage: 'pt-BR',
    dateModified: Content.updated.iso,
    about: { '@id': businessId },
    mainEntity: P.groups.flatMap((group) => group.items.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })))
  };
  const share = Share.pages.find((entry) => entry.id === 'quinta-dos-laranjais');
  generated.push(page({
    file: 'perguntas-frequentes.html', url: '/perguntas-frequentes', title: P.title, description: P.description,
    ogImage: share.image, ogAlt: share.alt, heroImage: { src: `/${heroSrc}`, srcset: heroSet },
    jsonld: [faqLd, businessRef(), breadcrumb([['Início', '/'], ['Perguntas frequentes', '/perguntas-frequentes']])], message, body
  }));
}

// /informacoes-e-politicas e /reservas: fatos da hospedagem e o caminho de reserva (leitura fácil para pessoas e assistentes de IA)
{
  const policyTable = (rows, caption) => `<div class="cp-table-wrap" data-motion="fade">
            <table class="cp-table cp-table--wrap">
              <caption class="sr-only">${esc(caption)}</caption>
              <thead><tr><th scope="col">Assunto</th><th scope="col">Como funciona</th></tr></thead>
              <tbody>
                ${rows.map(([label, value]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(value)}</td></tr>`).join('\n                ')}
              </tbody>
            </table>
          </div>`;
  const share = Share.pages.find((entry) => entry.id === 'quinta-dos-laranjais');
  const heroOf = (name, alt) => {
    const src = `assets/performance/${name}-960.webp`;
    const [width, height] = webpSize(src);
    return { src: `/${src}`, srcset: `/assets/performance/${name}-480.webp 480w, /${src} ${width}w`, alt, width, height };
  };

  // /informacoes-e-politicas
  {
    const P = Content.policiesPage;
    const url = '/informacoes-e-politicas';
    const image = heroOf('faq-chale-02', 'Chalé da Quinta dos Laranjais com varanda, redes e jardim');
    const message = 'Olá! Li as informações e políticas no site da Quinta dos Laranjais e gostaria de combinar uma reserva.';
    const body = `${hero({
      image, crumbs: [['Início', '/'], ['Informações e políticas', url]], eyebrow: 'Antes de reservar',
      title: 'Informações e políticas', lead: 'Horários, café da manhã, pets, estacionamento e como reservar.'
    })}

      <section class="cp-section" aria-labelledby="cp-policies-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-policies-title" class="cp-section-title" data-motion="lines">O que você precisa saber</h2>
          <p class="cp-intro" data-motion="fade">${esc(P.intro)}</p>
          ${policyTable(P.rows, 'Horários, regras e comodidades da Quinta dos Laranjais')}
          ${updatedLine()}
          <p class="cp-center"><a class="cp-text-link" href="/reservas">Como reservar${icon('arrow')}</a> <span class="cp-sep" aria-hidden="true">·</span> <a class="cp-text-link" href="/como-chegar">Como chegar${icon('arrow')}</a></p>
        </div>
      </section>

      ${ctaBand({ title: 'Ficou com alguma dúvida?', text: 'Fale com a gente pelo WhatsApp, todos os dias, das 8h às 22h.', message })}`;
    generated.push(page({
      file: 'informacoes-e-politicas.html', url, title: P.title, description: P.description,
      ogImage: share.image, ogAlt: share.alt, heroImage: { src: image.src, srcset: image.srcset },
      jsonld: [
        { '@type': 'WebPage', '@id': `${origin}${url}#pagina`, url: `${origin}${url}`, name: P.title, inLanguage: 'pt-BR', dateModified: Content.updated.iso, about: { '@id': businessId }, isPartOf: { '@id': websiteId } },
        businessRef(), breadcrumb([['Início', '/'], ['Informações e políticas', url]])
      ],
      message, body
    }));
  }

  // /reservas
  {
    const P = Content.reservationsPage;
    const url = '/reservas';
    const image = heroOf('faq-chale-03', 'Chalé da Quinta dos Laranjais com redes e jardim ensolarado');
    const message = 'Olá! Gostaria de reservar um chalé na Quinta dos Laranjais. Datas: __ a __. Quantas pessoas: __.';
    const engine = `${ChaletData.bookingEngine.url}?id=${ChaletData.bookingEngine.id}&lang=${ChaletData.bookingEngine.lang}`;
    const summaryRows = Content.policiesPage.rows.filter(([label]) => ['Check-in', 'Check-out', 'Café da manhã', 'Animais de estimação', 'Pagamento, sinal e cancelamento', 'Valores'].includes(label));
    const body = `${hero({
      image, crumbs: [['Início', '/'], ['Reservas', url]], eyebrow: 'Reserve o seu chalé',
      title: 'Reservas', lead: 'Escolha as datas no site, fale pelo WhatsApp ou reserve online.',
      actions: `<a class="cp-button cp-button--light" href="/#reservas">Escolher datas no site</a>${waButton(message, 'Reservar pelo WhatsApp', ' cp-button--ghost')}`
    })}

      <section class="cp-section" aria-labelledby="cp-ways-title" data-motion-scope>
        <div class="cp-wrap cp-split">
          <div class="cp-split-head">
            <p class="cp-kicker" data-motion="wipe">Três caminhos</p>
            <h2 id="cp-ways-title" data-motion="lines">Como reservar um chalé</h2>
          </div>
          <div class="cp-prose" data-motion="fade" data-motion-delay="160">
            <p>${esc(P.intro)}</p>
            <ol class="cp-steps">${P.steps.map(([title, text]) => `<li><strong>${esc(title)}</strong><span>${esc(text)}</span></li>`).join('')}</ol>
            <h3>Reserva online</h3>
            <p><a href="/#reservas">Escolha as datas na busca do site</a> ou <a href="${esc(engine)}" target="_blank" rel="noopener noreferrer">acesse o sistema oficial de reservas<span class="sr-only"> (abre em nova aba)</span></a> da Quinta.</p>
            <h3>WhatsApp e telefone</h3>
            <p>Reserva direta, com condição especial: <a href="${esc(whatsapp(message))}" target="_blank" rel="noopener noreferrer">${esc(B.telephoneDisplay)}<span class="sr-only"> (abre o WhatsApp em nova aba)</span></a>. Atendimento todos os dias, das 8h às 22h. Telefone: <a href="tel:${esc(B.telephone.replace(/[^+\d]/g, ''))}">${esc(B.telephoneDisplay)}</a>.</p>
            <!-- TODO_DONO: incluir o e-mail de contato da Quinta, se houver. -->
          </div>
        </div>
      </section>

      <section class="cp-section cp-section--white" aria-labelledby="cp-terms-title" data-motion-scope>
        <div class="cp-wrap">
          <h2 id="cp-terms-title" class="cp-section-title" data-motion="lines">Condições da reserva</h2>
          ${policyTable(summaryRows, 'Principais condições da reserva na Quinta dos Laranjais')}
          ${updatedLine()}
          <p class="cp-center"><a class="cp-text-link" href="/informacoes-e-politicas">Ver todas as informações e políticas${icon('arrow')}</a> <span class="cp-sep" aria-hidden="true">·</span> <a class="cp-text-link" href="/chales">Conhecer os chalés${icon('arrow')}</a></p>
        </div>
      </section>

      ${ctaBand({ title: 'Prefere falar com a gente?', text: 'Conte as datas e quantas pessoas vão: respondemos com a melhor opção de chalé.', message })}`;
    generated.push(page({
      file: 'reservas.html', url, title: P.title, description: P.description,
      ogImage: share.image, ogAlt: share.alt, heroImage: { src: image.src, srcset: image.srcset },
      jsonld: [
        {
          '@type': 'WebPage', '@id': `${origin}${url}#pagina`, url: `${origin}${url}`, name: P.title, inLanguage: 'pt-BR', dateModified: Content.updated.iso, about: { '@id': businessId }, isPartOf: { '@id': websiteId },
          potentialAction: { '@type': 'ReserveAction', name: 'Reservar um chalé', target: { '@type': 'EntryPoint', urlTemplate: `${origin}${url}`, inLanguage: 'pt-BR' }, result: { '@type': 'LodgingReservation', name: 'Reserva de chalé na Quinta dos Laranjais' } }
        },
        businessRef(), breadcrumb([['Início', '/'], ['Reservas', url]])
      ],
      message, body
    }));
  }
}

// /politica-de-privacidade e /termos-de-uso: banner como o da Casa PraiaMar e texto numa coluna centralizada.
{
  const share = Share.pages.find((entry) => entry.id === 'quinta-dos-laranjais');
  const message = 'Olá! Tenho uma dúvida sobre privacidade ou sobre os termos de uso do site da Quinta dos Laranjais.';
  const waLink = whatsapp(message);
  // Escapa o texto e troca [texto](endereço) por link; o endereço "whatsapp" vira o link do WhatsApp.
  const inline = (text) => esc(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label, href) => {
    const target = href === 'whatsapp' ? waLink : href;
    const external = /^https?:/.test(target);
    return `<a href="${esc(target)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}${external ? '<span class="sr-only"> (abre em nova aba)</span>' : ''}</a>`;
  });
  const block = (item) => {
    if (Array.isArray(item)) return `<ul>${item.map((entry) => `<li>${inline(entry)}</li>`).join('')}</ul>`;
    if (item && item.h) return `<h3>${esc(item.h)}</h3>`;
    return `<p>${inline(item)}</p>`;
  };
  const legal = ({ P, file, url, name, imageName, imageAlt, other }) => {
    const base = `assets/performance/${imageName}`;
    const [width, height] = webpSize(`${base}-1600.webp`);
    const image = { src: `/${base}-1600.webp`, srcset: `/${base}-480.webp 480w, /${base}-960.webp 960w, /${base}-1600.webp ${width}w`, alt: imageAlt, width, height };
    // Banner como o das páginas internas da Casa PraiaMar: foto em largura total, título único em caixa alta,
    // centralizado na parte de baixo, e o botão redondo de rolar.
    const body = `<section class="cp-hero cp-hero--banner" data-site-hero aria-labelledby="cp-title" data-motion-scope>
        ${heroPicture(image)}
        <span class="cp-hero-shade" aria-hidden="true"></span>
        <div class="cp-hero-inner">
          <h1 id="cp-title" data-motion="lines" data-motion-delay="400">${esc(name)}</h1>
        </div>
        <a class="cp-hero-scroll" href="#texto" aria-label="Rolar para o texto" data-motion="fade" data-motion-delay="740">
          <svg viewBox="0 0 16 24" width="14" height="21" aria-hidden="true"><rect x="1" y="1" width="14" height="22" rx="7" /><path class="cp-hero-wheel" d="M8 5.5v3.5" /></svg>
        </a>
        ${heroLeaves}
      </section>

      <div class="cp-section cp-legal" id="texto" data-motion-scope>
        <div class="cp-legal-body">
          <p class="cp-legal-intro" data-motion="fade">${esc(P.intro)}</p>
          ${P.sections.map((section) => `<section class="cp-legal-section" id="${section.id}" aria-labelledby="${section.id}-titulo">
            <h2 id="${section.id}-titulo">${esc(section.title)}</h2>
            ${section.blocks.map(block).join('\n            ')}
          </section>`).join('\n          ')}
          <aside class="cp-legal-contact" aria-labelledby="cp-legal-contact-title">
            <div class="cp-legal-contact-main">
              <div>
                <h2 id="cp-legal-contact-title">Fale com a gente</h2>
                <p>Dúvidas sobre estes textos ou pedidos sobre os seus dados: respondemos pelo WhatsApp, todos os dias, das 8h às 22h.</p>
              </div>
              ${waButton(message)}
            </div>
            <dl class="cp-legal-contact-facts">
              <div><dt>Razão social</dt><dd>${esc(B.legalName)}</dd></div>
              <div><dt>CNPJ</dt><dd>${esc(B.taxId)}</dd></div>
              <div><dt>WhatsApp</dt><dd><a href="${esc(waLink)}" target="_blank" rel="noopener noreferrer">${esc(B.telephoneDisplay)}<span class="sr-only"> (abre em nova aba)</span></a></dd></div>
              <div><dt>Endereço</dt><dd>${esc(B.streetAddress)}, ${esc(B.locality)} – ${esc(B.region)}, CEP ${esc(B.postalCode)}</dd></div>
            </dl>
          </aside>
          <div class="cp-legal-end">
            <p class="cp-note">Atualizado em <time datetime="${Content.legalUpdated.iso}">${Content.legalUpdated.label}</time></p>
            <a class="cp-text-link" href="${other[1]}">${esc(other[0])}${icon('arrow')}</a>
          </div>
        </div>
      </div>`;
    generated.push(page({
      file, url, title: P.title, description: P.description,
      ogImage: share.image, ogAlt: share.alt, heroImage: { src: image.src, srcset: image.srcset },
      jsonld: [
        { '@type': 'WebPage', '@id': `${origin}${url}#pagina`, url: `${origin}${url}`, name: P.title, inLanguage: 'pt-BR', dateModified: Content.legalUpdated.iso, about: { '@id': businessId }, isPartOf: { '@id': websiteId } },
        businessRef(), breadcrumb([['Início', '/'], [name, url]])
      ],
      message, body, bodyClass: 'legal-page'
    }));
  };

  legal({
    P: Content.privacyPage, file: 'politica-de-privacidade.html', url: '/politica-de-privacidade', name: 'Política de privacidade',
    imageName: 'faq-chale-02', imageAlt: 'Varanda de chalé da Quinta dos Laranjais com redes e jardim',
    other: ['Ler os Termos de uso', '/termos-de-uso']
  });
  legal({
    P: Content.termsPage, file: 'termos-de-uso.html', url: '/termos-de-uso', name: 'Termos de uso',
    imageName: 'faq-chale-01', imageAlt: 'Chalé rústico da Quinta dos Laranjais com varanda, rede e jardim ao entardecer',
    other: ['Ler a Política de privacidade', '/politica-de-privacidade']
  });
}

// /guia e /guia/<slug>: estrutura do blog. Enquanto todos os posts forem rascunho, o índice também fica noindex.
{
  const published = Content.posts.filter((post) => !post.draft);
  const message = 'Olá! Li o guia no site da Quinta dos Laranjais e gostaria de ajuda para planejar a viagem.';
  for (const post of Content.posts) {
    const url = `/guia/${post.slug}`;
    const heroSrc = `assets/experiencias/${post.imageDir}/${post.image}-${post.imageDir === 'ubajara' ? '1440' : '1080'}.webp`;
    const [width, height] = webpSize(heroSrc);
    const body = `${hero({
      image: { src: `/${heroSrc}`, alt: post.alt, width, height },
      crumbs: [['Início', '/'], ['Guia', '/guia'], [post.heading, url]],
      eyebrow: post.draft ? 'Rascunho · em revisão' : 'Guia da Quinta',
      title: post.heading,
      lead: post.description
    })}

      <article class="cp-section" data-motion-scope>
        <div class="cp-wrap cp-article">
          ${post.sections.map(([title, paragraphs, todo]) => `<h2>${esc(title)}</h2>${todo ? `\n          ${todo}` : ''}\n          ${paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n          ')}`).join('\n          ')}
          <p>Para planejar os passeios, veja também <a href="/o-que-fazer-em-vicosa-do-ceara">o que fazer em Viçosa do Ceará</a> e <a href="/como-chegar">como chegar à Quinta</a>.</p>
        </div>
      </article>

      ${ctaBand({ title: 'Venha viver a serra', text: 'Escolha o seu chalé e deixe que a gente ajude com o roteiro.', message, secondary: '<a class="cp-button cp-button--outline" href="/chales">Ver os chalés</a>' })}`;
    const share = Share.pages.find((entry) => entry.id === 'experiencias');
    generated.push(page({
      file: `guia/${post.slug}.html`, url, title: post.title, description: post.description, noindex: post.draft,
      ogImage: share.image, ogAlt: share.alt, heroImage: { src: `/${heroSrc}` },
      jsonld: [{ '@type': 'Article', headline: post.heading, description: post.description, image: abs(heroSrc), inLanguage: 'pt-BR', author: { '@id': businessId }, publisher: { '@id': businessId }, mainEntityOfPage: `${origin}${url}` }, businessRef(), breadcrumb([['Início', '/'], ['Guia', '/guia'], [post.heading, url]])],
      message, body
    }));
  }
  const heroSrc = 'assets/experiencias/ubajara/teleferico-1440.webp';
  const [width, height] = webpSize(heroSrc);
  const body = `${hero({
    image: { src: `/${heroSrc}`, srcset: `/assets/experiencias/ubajara/teleferico-640.webp 640w, /${heroSrc} ${width}w`, alt: 'Bondinho do Parque Nacional de Ubajara sobre o vale da Serra da Ibiapaba', width, height },
    crumbs: [['Início', '/'], ['Guia', '/guia']],
    eyebrow: 'Guia da Quinta',
    title: 'Guia da Serra da Ibiapaba',
    lead: 'Dicas para planejar a viagem a Viçosa do Ceará e arredores.'
  })}

      <section class="cp-section" aria-labelledby="cp-posts-title" data-motion-scope>
        <div class="cp-wrap cp-links">
          <h2 id="cp-posts-title" class="cp-section-title" data-motion="lines">Artigos</h2>
          <ul data-motion="fade">
            <li><a class="cp-text-link" href="/o-que-fazer-em-vicosa-do-ceara">O que fazer em Viçosa do Ceará${icon('arrow')}</a></li>
            <li><a class="cp-text-link" href="/como-chegar">Como chegar em Viçosa do Ceará${icon('arrow')}</a></li>
            ${Content.posts.map((post) => `<li><a class="cp-text-link" href="/guia/${post.slug}">${esc(post.heading)}${post.draft ? ' (rascunho)' : ''}${icon('arrow')}</a></li>`).join('\n            ')}
          </ul>
        </div>
      </section>`;
  const share = Share.pages.find((entry) => entry.id === 'experiencias');
  generated.push(page({
    file: 'guia.html', url: '/guia', title: 'Guia da Serra da Ibiapaba | Quinta dos Laranjais',
    description: 'Dicas para planejar a viagem a Viçosa do Ceará e à Serra da Ibiapaba: melhor época, roteiros, passeios e como chegar, pela equipe da Quinta.',
    noindex: published.length === 0, ogImage: share.image, ogAlt: share.alt, heroImage: { src: `/${heroSrc}`, srcset: `/assets/experiencias/ubajara/teleferico-640.webp 640w, /${heroSrc} ${width}w` },
    jsonld: [businessRef(), breadcrumb([['Início', '/'], ['Guia', '/guia']])], message, body
  }));
}

// -------------------------------------------------------------------------------- JSON-LD das páginas existentes

function writeJsonLd(file, nodes) {
  const html = read(file);
  const block = `<!-- seo:jsonld -->\n    ${graph(nodes)}\n    <!-- /seo:jsonld -->`;
  const pattern = /<!-- seo:jsonld -->[\s\S]*?<!-- \/seo:jsonld -->/;
  if (!pattern.test(html)) throw new Error(`${file}: faltam os marcadores <!-- seo:jsonld --> e <!-- /seo:jsonld -->`);
  const updated = html.replace(pattern, block);
  if (updated !== html) fs.writeFileSync(path.join(root, file), updated);
}

writeJsonLd('index.html', [website(), lodgingBusiness()]);
writeJsonLd('experiencias.html', [businessRef(), breadcrumb([['Início', '/'], ['Experiências', '/experiencias']])]);
writeJsonLd('contato.html', [{ ...businessRef(), telephone: B.telephone, address: lodgingBusiness().address, contactPoint: lodgingBusiness().contactPoint }, breadcrumb([['Início', '/'], ['Contato', '/contato']])]);
writeJsonLd('gastronomia.html', [
  {
    '@type': 'Restaurant',
    '@id': `${origin}/gastronomia#restaurante`,
    name: 'Flor de Laranjeira',
    description: 'Restaurante intimista e romântico, com luz baixa, lareira, vinhos e gastronomia artesanal na Quinta dos Laranjais.',
    image: `${origin}/assets/gastronomia/hero-desktop-1600.webp`,
    url: `${origin}/gastronomia`,
    telephone: B.telephone,
    acceptsReservations: true,
    address: lodgingBusiness().address,
    geo: lodgingBusiness().geo,
    containedInPlace: { '@id': businessId },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '12:00', closes: '15:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '18:00', closes: '22:00' }
    ]
  },
  businessRef(),
  breadcrumb([['Início', '/'], ['Gastronomia', '/gastronomia']])
]);

// ---------------------------------------------------------------------------------------------------- sitemap.xml

const existing = [
  ['index.html', '/'], ['experiencias.html', '/experiencias'], ['gastronomia.html', '/gastronomia'], ['contato.html', '/contato']
];
const indexable = [...existing, ...generated.filter((entry) => !entry.noindex).map((entry) => [entry.file, entry.url])];
const stateFile = path.join(__dirname, 'sitemap-state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : {};
const nextState = {};
for (const [file, url] of indexable) {
  // O hash ignora o ano do rodapé e as versões ?v= (mudam sem mudar o conteúdo).
  const hash = crypto.createHash('sha1').update(read(file).replace(/\?v=[^"']+/g, '')).digest('hex');
  nextState[url] = state[url] && state[url].hash === hash ? state[url] : { hash, lastmod: today };
}
fs.writeFileSync(stateFile, `${JSON.stringify(nextState, null, 2)}\n`);
const order = (url) => (url === '/' ? 0 : url === '/chales' ? 1 : url.startsWith('/chales/') ? 2 : 3);
const urls = Object.keys(nextState).sort((a, b) => order(a) - order(b) || a.localeCompare(b));
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<!-- Gerado por scripts/generate-pages.cjs: lastmod muda só quando o conteúdo da página muda. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url>\n    <loc>${origin}${url}</loc>\n    <lastmod>${nextState[url].lastmod}</lastmod>\n  </url>`).join('\n')}
</urlset>
`);
console.log(`sitemap.xml: ${urls.length} endereços`);

module.exports = { indexableUrls: urls };
