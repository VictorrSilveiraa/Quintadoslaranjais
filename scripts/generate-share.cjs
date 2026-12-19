// Gera as prévias de compartilhamento a partir de js/share-pages.js:
//   1. banners 1200×630 em assets/og/ (foto + degradê + logo + título), desenhados em HTML com as fontes do site
//      e fotografados pelo Chrome/Edge sem janela; o sharp converte para JPG leve;
//   2. páginas de compartilhar/ (metadados Open Graph + redirecionamento para a seção ou o chalé);
//   3. rewrites do vercel.json (endereços curtos) e og:image das páginas existentes apontando para o banner novo.
// Uso:  node scripts/generate-share.cjs            (tudo)
//       node scripts/generate-share.cjs --pages    (só HTML, sem Chrome/sharp)
// Precisa do sharp (`npm i --no-save sharp`, ou NODE_PATH apontando para um node_modules que o tenha).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const Share = require('../js/share-pages.js');
const SiteConfig = require('../js/site-config.js');
const { chaletData } = require('../js/chalet-data.js');

const root = path.resolve(__dirname, '..');
const origin = SiteConfig.publicOrigin;
const onlyPages = process.argv.includes('--pages');
const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function sharePageHtml(route) {
  // Chalés usam a descrição do próprio catálogo (chalet-data.js), a mesma do modal de detalhes.
  const entry = route.key ? { ...route, description: chaletData[route.key].description } : route;
  const url = `${origin}${entry.path}`;
  const image = `${origin}/${entry.image}`;
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f9f8f6" />
    <meta name="robots" content="noindex, follow" />
    <!-- Gerado por scripts/generate-share.cjs a partir de js/share-pages.js: não edite à mão. -->
    <title>${escape(entry.title)}</title>
    <meta name="description" content="${escape(entry.description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Quinta dos Laranjais" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content="${escape(entry.title)}" />
    <meta property="og:description" content="${escape(entry.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="${Share.imageSize.width}" />
    <meta property="og:image:height" content="${Share.imageSize.height}" />
    <meta property="og:image:alt" content="${escape(entry.alt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="icon" type="image/png" sizes="48x48" href="/assets/performance/favicon-48.png?v=20261012-performance" />
    <link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png?v=20261012-centered" />
    <script>location.replace(${JSON.stringify(entry.target)});</script>
    <style>
      body { min-height: 100vh; margin: 0; display: grid; place-items: center; padding: 32px; background: #f9f8f6; color: #4d3528; font-family: Montserrat, Arial, sans-serif; text-align: center; }
      img { width: 220px; height: auto; }
      a { display: inline-block; margin-top: 28px; padding: 15px 26px; background: #4d3528; color: #fff; font-size: 12px; font-weight: 500; letter-spacing: .16em; text-decoration: none; text-transform: uppercase; }
      a:focus-visible { outline: 2px solid #a64c30; outline-offset: 3px; }
    </style>
  </head>
  <body>
    <main>
      <img src="/assets/performance/logo-quinta-336.webp" alt="Quinta dos Laranjais" width="336" height="112" />
      <p>${escape(entry.heading)}</p>
      <a href="${escape(entry.target)}">Abrir no site</a>
    </main>
  </body>
</html>
`;
}

function bannerHtml(entry) {
  const file = (relative) => pathToFileURL(path.join(root, relative)).href;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8" /><style>
  @font-face { font-family: Cormorant; src: url(${file('assets/fonts/cormorant-latin.woff2')}) format('woff2'); font-weight: 300 700; }
  @font-face { font-family: Montserrat; src: url(${file('assets/fonts/montserrat-latin.woff2')}) format('woff2'); font-weight: 100 900; }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #2e160f; }
  .photo { position: absolute; inset: 0; background: url(${file(entry.photo)}) ${entry.focus} / cover no-repeat; }
  /* Degradê marrom profundo: mais denso no topo (logo) e na base (texto), a foto respira no meio. */
  .veil { position: absolute; inset: 0; background:
    linear-gradient(180deg, rgba(46,22,15,.66) 0%, rgba(46,22,15,.2) 27%, rgba(46,22,15,.3) 46%, rgba(46,22,15,.9) 100%); }
  .logo { position: absolute; top: 38px; left: 50%; width: 330px; transform: translateX(-50%); filter: brightness(0) invert(1); }
  .copy { position: absolute; left: 80px; right: 80px; bottom: 60px; color: #f9f8f6; text-align: center; text-shadow: 0 1px 14px rgba(46,22,15,.45); }
  .eyebrow { margin: 0; font: 500 15px/1 Montserrat, sans-serif; letter-spacing: .3em; text-transform: uppercase; opacity: .92; }
  .rule { width: 56px; height: 1px; margin: 22px auto 20px; background: rgba(249,248,246,.7); }
  h1 { margin: 0; font: 400 76px/1 Cormorant, serif; letter-spacing: -.005em; text-shadow: 0 2px 24px rgba(46,22,15,.35); }
  .line { margin: 20px 0 0; font: 400 21px/1.3 Montserrat, sans-serif; letter-spacing: .01em; opacity: .94; }
  </style></head><body>
  <div class="photo"></div><div class="veil"></div>
  <img class="logo" src="${file('assets/logo-quinta-dos-laranjais.png')}" alt="" />
  <div class="copy"><p class="eyebrow">${escape(entry.eyebrow)}</p><div class="rule"></div><h1>${escape(entry.heading)}</h1><p class="line">${escape(entry.line)}</p></div>
  </body></html>`;
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error('Chrome ou Edge não encontrado: defina CHROME_PATH.');
  return found;
}

async function renderBanners(entries) {
  const sharp = require('sharp');
  const browser = findBrowser();
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'quinta-og-'));
  const profile = path.join(work, 'profile');
  for (const entry of entries) {
    const html = path.join(work, `${entry.id}.html`);
    const png = path.join(work, `${entry.id}.png`);
    fs.writeFileSync(html, bannerHtml(entry));
    execFileSync(browser, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--allow-file-access-from-files', `--user-data-dir=${profile}`, '--virtual-time-budget=4000',
      '--window-size=1200,630', `--screenshot=${png}`, pathToFileURL(html).href
    ], { stdio: 'ignore' });
    const output = path.join(root, entry.image);
    await sharp(png).resize(1200, 630, { fit: 'cover', position: 'top' })
      .jpeg({ quality: 82, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(output);
    console.log(`${entry.image} (${Math.round(fs.statSync(output).size / 1024)} KB)`);
  }
  fs.rmSync(work, { recursive: true, force: true });
}

function writeSharePages() {
  fs.mkdirSync(path.join(root, 'compartilhar'), { recursive: true });
  // Remove páginas de compartilhamento que deixaram o catálogo (ex.: chalés, que viraram páginas reais).
  const keep = new Set(Share.routes.map((entry) => path.basename(entry.file)));
  for (const name of fs.readdirSync(path.join(root, 'compartilhar'))) if (name.endsWith('.html') && !keep.has(name)) fs.rmSync(path.join(root, 'compartilhar', name));
  for (const entry of Share.routes) {
    fs.writeFileSync(path.join(root, entry.file), sharePageHtml(entry));
    console.log(`${entry.file} → ${entry.path}`);
  }
}

function writeRewrites() {
  const file = path.join(root, 'vercel.json');
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  // cleanUrls (vercel.json) tira o .html: o destino do rewrite também vai sem extensão, senão dá 404.
  config.rewrites = Share.routes.map((route) => ({ source: route.path, destination: `/${route.file.replace(/\.html$/, '')}` }));
  fs.writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
}

function pointPagesToBanners() {
  for (const page of Share.pages) {
    for (const file of page.files) {
      const absolute = path.join(root, file);
      const html = fs.readFileSync(absolute, 'utf8');
      const updated = html.replace(/(<meta property="og:image" content=")[^"]*(" \/>)/, `$1${origin}/${page.image}$2`);
      if (updated !== html) fs.writeFileSync(absolute, updated);
    }
  }
}

(async () => {
  writeSharePages();
  writeRewrites();
  pointPagesToBanners();
  // Banners: páginas, todas as seções (inclusive /chales, que tem página real) e os chalés.
  if (!onlyPages) await renderBanners([...Share.pages, ...Share.sections, ...Share.chalets]);
})().catch((error) => { console.error(error); process.exit(1); });
