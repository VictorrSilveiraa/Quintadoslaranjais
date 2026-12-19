// Avisa o IndexNow (Bing, Yandex, Seznam, Naver…) de que páginas do site mudaram, para recrawl rápido.
// A chave fica em js/site-config.js (indexNowKey) e o arquivo <chave>.txt na raiz do site prova que o site é nosso.
//
// Uso, depois do deploy em produção:
//   node scripts/indexnow.cjs                 → envia as páginas cujo lastmod é de hoje (sitemap gerado hoje)
//   node scripts/indexnow.cjs --all           → envia todas as páginas do sitemap.xml
//   node scripts/indexnow.cjs /chales /contato → envia só os endereços indicados
//   --dry-run mostra o que seria enviado, sem enviar.
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('../js/site-config.js');

const root = path.resolve(__dirname, '..');
const origin = SiteConfig.publicOrigin;
const key = SiteConfig.indexNowKey;
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const explicit = args.filter((arg) => arg.startsWith('/'));

function sitemapEntries() {
  const xml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  return Array.from(xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g), (match) => ({ url: match[1], lastmod: match[2] }));
}

function urlsToSend() {
  if (explicit.length) return explicit.map((pathname) => `${origin}${pathname}`);
  const entries = sitemapEntries();
  if (args.includes('--all')) return entries.map((entry) => entry.url);
  const today = new Date().toISOString().slice(0, 10);
  return entries.filter((entry) => entry.lastmod === today).map((entry) => entry.url);
}

(async () => {
  if (!fs.existsSync(path.join(root, `${key}.txt`))) throw new Error(`Falta o arquivo ${key}.txt na raiz do site.`);
  const urlList = urlsToSend();
  if (!urlList.length) {
    console.log('Nada para enviar: nenhuma página com lastmod de hoje. Use --all ou indique os endereços.');
    return;
  }
  const body = { host: new URL(origin).host, key, keyLocation: `${origin}/${key}.txt`, urlList };
  console.log(`${urlList.length} endereço(s):\n${urlList.join('\n')}`);
  if (dryRun) return;
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body)
  });
  // 200 = recebido; 202 = recebido, chave ainda em validação; 403/422 = chave ou endereços recusados.
  console.log(`IndexNow respondeu ${response.status} ${response.statusText}`);
  if (response.status >= 400) process.exitCode = 1;
})().catch((error) => { console.error(error.message); process.exit(1); });
