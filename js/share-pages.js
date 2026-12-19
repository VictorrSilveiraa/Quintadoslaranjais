// Prévias de compartilhamento (WhatsApp, Instagram, Facebook, X, LinkedIn, Telegram, iMessage, e-mail).
// Fonte única de: banners 1200×630 de cada página, endereços curtos dos chalés e das seções da home
// (/chales/laranja-lima, /localizacao…) e textos dos metadados. `node scripts/generate-share.cjs` lê este
// arquivo e gera as imagens em assets/og/ e as páginas em compartilhar/. Ao trocar foto ou texto de um banner,
// suba `imageVersion`: WhatsApp e Facebook guardam a imagem pelo endereço, e o nome novo força a troca.
(function sharePagesFactory(globalScope, factory) {
  const catalog = factory();
  if (typeof module === 'object' && module.exports) module.exports = catalog;
  if (globalScope) globalScope.QuintaSharePages = catalog;
})(typeof window !== 'undefined' ? window : globalThis, function createSharePages() {
  const imageVersion = 2;
  const imageSize = Object.freeze({ width: 1200, height: 630 });
  const imagePath = (id) => `assets/og/${id}-v${imageVersion}.jpg`;

  // Páginas que já existem: só o banner é gerado; título e descrição ficam nas metatags de cada HTML.
  const pages = [
    {
      id: 'quinta-dos-laranjais', files: ['index.html', 'busca.html'],
      photo: 'assets/laranja-da-terra/exterior/fachada-principal.webp', focus: '50% 58%',
      alt: 'Chalé da Quinta dos Laranjais entre jardim e coqueiros ao sol',
      eyebrow: 'Viçosa do Ceará · Serra da Ibiapaba', heading: 'Descanse em meio à natureza',
      line: 'Chalés aconchegantes com café da manhã incluso'
    },
    {
      id: 'experiencias', files: ['experiencias.html'],
      photo: 'assets/experiencias/abertura-jardim.webp', focus: '50% 60%',
      alt: 'Banheira natural de imersão e cadeiras de descanso cercadas pelo jardim da Quinta',
      eyebrow: 'Experiências', heading: 'Viva a Quinta e a serra',
      line: 'Jardim, fogueira e roteiros pela Ibiapaba'
    },
    {
      id: 'gastronomia', files: ['gastronomia.html'],
      photo: 'assets/gastronomia/hero-desktop-1600.webp', focus: '50% 50%',
      alt: 'Salão iluminado do Flor de Laranjeira',
      eyebrow: 'Restaurante', heading: 'Flor de Laranjeira',
      line: 'Lareira, vinhos e gastronomia artesanal'
    },
    {
      id: 'contato', files: ['contato.html'],
      photo: 'assets/contato/refugio-tropical.webp', focus: '50% 55%',
      alt: 'Chalé da Quinta dos Laranjais entre árvores e jardim ao pôr do sol',
      eyebrow: 'Contato', heading: 'Fale com a Quinta',
      line: 'Chalés, datas e experiências em Viçosa do Ceará'
    }
  ];

  // Seções da home com endereço próprio: /sobre leva a /#sobre, mas mostra a prévia da seção.
  const sections = [
    {
      id: 'sobre', path: '/sobre', target: '/#sobre',
      title: 'O que é a Quinta dos Laranjais',
      description: 'Hospedagem rural no Sítio Tabatinga, a 4 km do centro de Viçosa do Ceará: cinco chalés cercados de verde, café da manhã incluso e noites ao redor da fogueira.',
      photo: 'assets/about/refugio-tropical-cabana-rustica.webp', focus: '50% 55%',
      alt: 'Cabana rústica da Quinta cercada de jardim tropical',
      eyebrow: 'A Quinta', heading: 'Um convite para desacelerar',
      line: 'Cinco chalés cercados de verde no Sítio Tabatinga'
    },
    {
      id: 'chales', path: '/chales', target: '/#acomodacoes', standalone: true,
      title: 'Nossos chalés — Quinta dos Laranjais',
      description: 'Cinco chalés em Viçosa do Ceará para casal, família ou amigos, com café da manhã incluso. Conheça o Laranja Lima, o Laranja da Terra, o Tangerina, o Beija-flor e o Bromélia.',
      photo: 'assets/laranja-da-terra/quintal/chale-fogueira-noite.webp', focus: '50% 60%',
      alt: 'Chalé da Quinta dos Laranjais iluminado à noite, com fogueira no quintal',
      eyebrow: 'Acomodações', heading: 'Nossos chalés',
      line: 'Para casal, família ou amigos, com café da manhã incluso'
    },
    {
      id: 'avaliacoes', path: '/avaliacoes', target: '/#avaliacoes',
      title: 'Avaliações dos hóspedes — Quinta dos Laranjais',
      description: '35 avaliações no Airbnb, nota média 4,98 de 5. Veja o que os hóspedes contam sobre a estadia na Quinta dos Laranjais.',
      photo: 'assets/laranja-da-terra/exterior/descanso-na-rede.webp', focus: '50% 50%',
      alt: 'Rede na varanda de um chalé da Quinta',
      eyebrow: 'Avaliações dos hóspedes', heading: 'Nota 4,98 no Airbnb',
      line: '35 avaliações de quem já se hospedou na Quinta'
    },
    {
      id: 'localizacao', path: '/localizacao', target: '/#localizacao',
      title: 'Como chegar — Quinta dos Laranjais',
      description: 'Na serra de Viçosa do Ceará, a 4 km do centro: veja o mapa, trace a rota e abra no Google Maps ou no Waze.',
      photo: 'assets/experiencias/vicosa/igreja-matriz-1080.webp', focus: '50% 40%',
      alt: 'Igreja Matriz de Nossa Senhora da Assunção no centro histórico de Viçosa do Ceará',
      eyebrow: 'Localização', heading: 'Onde você vai ficar',
      line: 'Na serra de Viçosa do Ceará, a 4 km do centro'
    }
  ];

  // Chalés: `key` é a chave de chalet-data.js. Desde 2026-12-19 /chales/<slug> é uma página real e indexável,
  // gerada por scripts/generate-pages.cjs; daqui ela usa só o banner (image) e o texto alternativo.
  const chalets = [
    {
      key: 'lima', slug: 'laranja-lima', name: 'Laranja Lima',
      photo: 'assets/laranja-lima/exterior/01.webp', focus: '50% 55%',
      alt: 'Chalé Laranja Lima com varanda voltada para as montanhas',
      eyebrow: 'Chalé · Até 5 pessoas', line: 'Varanda com vista para as montanhas e jacuzzi rústica'
    },
    {
      key: 'terra', slug: 'laranja-da-terra', name: 'Laranja da Terra',
      photo: 'assets/laranja-da-terra/exterior/fachada-varanda.webp', focus: '50% 50%',
      alt: 'Varanda do Chalé Laranja da Terra entre plantas e flores',
      eyebrow: 'Chalé · Até 3 pessoas', line: 'Natureza, canto dos pássaros e fogueira à noite'
    },
    {
      key: 'tangerina', slug: 'tangerina', name: 'Chalé Tangerina',
      photo: 'assets/chale-tangerina/exterior/01.webp', focus: '50% 55%',
      alt: 'Chalé Tangerina com varanda e jardim',
      eyebrow: 'Chalé · Até 5 pessoas', line: 'Varanda com vista para as montanhas e jacuzzi rústica'
    },
    {
      key: 'beija-flor', slug: 'beija-flor', name: 'Chalé Beija-flor',
      photo: 'assets/chale-beija-flor/exterior/capa.webp', focus: '50% 55%',
      alt: 'Chalé Beija-flor entre o verde da Quinta',
      eyebrow: 'Chalé · Até 3 pessoas', line: 'Intimista e charmoso, ideal para casal'
    },
    {
      key: 'bromelia', slug: 'bromelia', name: 'Chalé Bromélia',
      photo: 'assets/chale-bromelia/exterior/capa.webp', focus: '50% 55%',
      alt: 'Chalé Bromélia entre o verde da Quinta',
      eyebrow: 'Chalé · Até 3 pessoas', line: 'Intimista e charmoso, ideal para casal'
    }
  ].map((chalet) => Object.assign(chalet, {
    id: `chale-${chalet.slug}`,
    path: `/chales/${chalet.slug}`,
    target: `/?chale=${encodeURIComponent(chalet.key)}#acomodacoes`,
    title: `${chalet.name} — Quinta dos Laranjais`,
    heading: chalet.name
  }));

  // Só as seções da home sem página própria ganham página de compartilhamento com redirecionamento.
  // `standalone` (como /chales) e os chalés têm páginas reais: aqui guardam só o banner.
  [...sections, ...chalets].forEach((entry) => Object.assign(entry, { image: imagePath(entry.id) }));
  const routes = sections.filter((entry) => !entry.standalone).map((entry) => Object.freeze(Object.assign(entry, {
    file: `compartilhar/${entry.id}.html`
  })));
  pages.forEach((page) => Object.assign(page, { image: imagePath(page.id) }));

  /** Arquivo de compartilhar/ que responde a um caminho curto (/chales/laranja-lima), ou null. */
  function fileForPath(pathname) {
    const clean = String(pathname || '').replace(/\/+$/, '') || '/';
    const route = routes.find((entry) => entry.path === clean);
    return route ? route.file : null;
  }

  /** Endereço curto do chalé (ex.: /chales/laranja-lima) a partir da chave de chalet-data.js. */
  function chaletPath(key) {
    const chalet = chalets.find((entry) => entry.key === key);
    return chalet ? chalet.path : null;
  }

  return Object.freeze({
    imageVersion,
    imageSize,
    pages: Object.freeze(pages.map(Object.freeze)),
    sections: Object.freeze(sections),
    chalets: Object.freeze(chalets),
    routes: Object.freeze(routes),
    fileForPath,
    chaletPath
  });
});
