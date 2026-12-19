const path = require('node:path');
const fs = require('node:fs/promises');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const outputDirectory = path.join(root, 'assets', 'performance');

const jobs = [
  ['assets/logo-quinta-dos-laranjais.png', 'logo-quinta-336.webp', 336, 84],
  ['assets/hero/refugio-tropical-fogueira-mobile.webp', 'hero-mobile-480.webp', 480, 62],
  ['assets/hero/refugio-tropical-fogueira-mobile.webp', 'hero-mobile-828.webp', 828, 60],
  ['assets/laranja-da-terra/exterior/fachada-principal.webp', 'hero-desktop-1280.webp', 1280, 78],
  ['assets/laranja-da-terra/exterior/fachada-principal.webp', 'hero-desktop-1672.webp', 1672, 80],
  ['assets/about/refugio-tropical-cabana-rustica.webp', 'about-quinta-640.webp', 640, 76],
  ['assets/about/refugio-tropical-cabana-rustica.webp', 'about-quinta-960.webp', 960, 70],
  ['assets/laranja-lima/exterior/01.webp', 'chalet-lima-480.webp', 480, 76],
  ['assets/laranja-lima/exterior/01.webp', 'chalet-lima-960.webp', 960, 78],
  ['assets/laranja-lima/exterior/01.webp', 'chalet-lima-640.webp', 640, 76],
  ['assets/laranja-da-terra/quintal/chale-fogueira-noite.webp', 'chalet-terra-480.webp', 480, 76],
  ['assets/laranja-da-terra/quintal/chale-fogueira-noite.webp', 'chalet-terra-960.webp', 960, 78],
  ['assets/laranja-da-terra/quintal/chale-fogueira-noite.webp', 'chalet-terra-640.webp', 640, 76],
  ['assets/chale-tangerina/exterior/01.webp', 'chalet-tangerina-480.webp', 480, 76],
  ['assets/chale-tangerina/exterior/01.webp', 'chalet-tangerina-960.webp', 960, 78],
  ['assets/chale-tangerina/exterior/01.webp', 'chalet-tangerina-640.webp', 640, 76],
  ['assets/animal-de-servico.png', 'animal-de-servico-640.webp', 640, 78],
  ['assets/about/location-citrus-watercolor.png', 'location-citrus-480.webp', 480, 72],
  ['assets/about/location-citrus-watercolor.png', 'location-citrus-768.webp', 768, 74],
  ['assets/faq/faq-chale-01.png', 'faq-chale-01-480.webp', 480, 72],
  ['assets/faq/faq-chale-01.png', 'faq-chale-01-960.webp', 960, 74],
  ['assets/faq/faq-chale-01.png', 'faq-chale-01-1600.webp', 1600, 76], // banner dos termos de uso
  ['assets/faq/faq-chale-02.png', 'faq-chale-02-480.webp', 480, 72],
  ['assets/faq/faq-chale-02.png', 'faq-chale-02-960.webp', 960, 74],
  ['assets/faq/faq-chale-02.png', 'faq-chale-02-1600.webp', 1600, 76], // banner da política de privacidade
  ['assets/faq/faq-chale-03.png', 'faq-chale-03-480.webp', 480, 72],
  ['assets/faq/faq-chale-03.png', 'faq-chale-03-960.webp', 960, 74],
  ['assets/footer/moldura-botanica-chale.png', 'footer-botanico-480.webp', 480, 72],
  ['assets/footer/moldura-botanica-chale.png', 'footer-botanico-1200.webp', 1200, 74],
  ['assets/experiencias/fogueira/fogueira-original.jpg', 'experiencias-fogueira-1440.webp', 1440, 80],
];

const icons = [
  ['assets/highlights/nota-airbnb.png', 'highlight-nota-96.webp'],
  ['assets/highlights/superhost.png', 'highlight-superhost-96.webp'],
  ['assets/highlights/cafe-da-manha.png', 'highlight-cafe-96.webp'],
  ['assets/highlights/fogueira.png', 'highlight-fogueira-96.webp'],
];

const avifJobs = [
  ['assets/hero/refugio-tropical-fogueira-mobile.webp', 'hero-mobile-480.avif', 480, 48],
  ['assets/hero/refugio-tropical-fogueira-mobile.webp', 'hero-mobile-828.avif', 828, 48],
  ['assets/about/refugio-tropical-cabana-rustica.webp', 'about-quinta-640.avif', 640, 48],
  ['assets/about/refugio-tropical-cabana-rustica.webp', 'about-quinta-960.avif', 960, 48],
  ['assets/laranja-lima/exterior/01.webp', 'chalet-lima-480.avif', 480, 48],
  ['assets/laranja-lima/exterior/01.webp', 'chalet-lima-960.avif', 960, 48],
  ['assets/laranja-lima/exterior/01.webp', 'chalet-lima-640.avif', 640, 48],
  ['assets/laranja-da-terra/quintal/chale-fogueira-noite.webp', 'chalet-terra-480.avif', 480, 48],
  ['assets/laranja-da-terra/quintal/chale-fogueira-noite.webp', 'chalet-terra-960.avif', 960, 48],
  ['assets/laranja-da-terra/quintal/chale-fogueira-noite.webp', 'chalet-terra-640.avif', 640, 48],
  ['assets/chale-tangerina/exterior/01.webp', 'chalet-tangerina-480.avif', 480, 48],
  ['assets/chale-tangerina/exterior/01.webp', 'chalet-tangerina-960.avif', 960, 48],
  ['assets/chale-tangerina/exterior/01.webp', 'chalet-tangerina-640.avif', 640, 48],
  ['assets/experiencias/fogueira/fogueira-original.jpg', 'experiencias-fogueira-1440.avif', 1440, 52],
  ['assets/experiencias/cafe-da-manha/buffet.webp', 'experiencias-buffet-1440.avif', 1440, 58],
  ['assets/experiencias/cafe-da-manha/buffet.webp', 'experiencias-buffet-640.avif', 640, 58],
  ['assets/experiencias/cafe-da-manha/frutas.webp', 'experiencias-frutas-900.avif', 900, 58],
  ['assets/experiencias/cafe-da-manha/frutas.webp', 'experiencias-frutas-640.avif', 640, 58],
  ['assets/experiencias/cafe-da-manha/bebidas.webp', 'experiencias-bebidas-900.avif', 900, 58],
  ['assets/experiencias/cafe-da-manha/bebidas.webp', 'experiencias-bebidas-640.avif', 640, 58],
];

(async () => {
  await fs.mkdir(outputDirectory, { recursive: true });

  for (const [source, target, width, quality] of jobs) {
    await sharp(path.join(root, source))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toFile(path.join(outputDirectory, target));
  }

  for (const [source, target] of icons) {
    await sharp(path.join(root, source))
      .resize({ width: 96, height: 96, fit: 'contain', withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 100, effort: 6 })
      .toFile(path.join(outputDirectory, target));
  }

  for (const [source, target, width, quality] of avifJobs) {
    await sharp(path.join(root, source))
      .resize({ width, withoutEnlargement: true })
      .avif({ quality, effort: 7, chromaSubsampling: '4:2:0' })
      .toFile(path.join(outputDirectory, target));
  }

  await sharp(path.join(root, 'assets/brand/favicon-l-botanico.png'))
    .resize({ width: 48, height: 48, fit: 'cover' })
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toFile(path.join(outputDirectory, 'favicon-48.png'));

  // Aquarela da tela de carregamento da busca: exibida com no máximo 300px.
  await sharp(path.join(root, 'assets/search-loading-botanical.png'))
    .resize({ width: 640 })
    .webp({ quality: 86, alphaQuality: 100, effort: 6 })
    .toFile(path.join(outputDirectory, 'search-loading-botanical-640.webp'));

  await sharp(path.join(root, 'assets/guest-favorite-trophy.png'))
    .resize({ width: 24, height: 24, fit: 'contain' })
    .webp({ quality: 84, alphaQuality: 100, effort: 6 })
    .toFile(path.join(outputDirectory, 'guest-favorite-trophy-24.webp'));
})();
