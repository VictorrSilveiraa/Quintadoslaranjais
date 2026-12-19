// Captura as telas reais do site num desktop (1440 x 1000, 1,5x), encaixadas depois na tela do tablet deitado para o motion.
// uso: node capturar.cjs [base]   (padrão: o site publicado)
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const BASE = process.argv[2] || 'https://quintadoslaranjaischales.com.br';
const OUT = path.resolve(__dirname, '..', 'capturas');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const W = 1440, H = 1000, DPR = 1.5;
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: DPR });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  return page;
}
async function shot(page, name, opts = {}) {
  const file = path.join(OUT, name + '.jpg');
  await page.screenshot({ path: file, type: 'jpeg', quality: 90, ...opts });
  console.log('ok', name);
}
async function loadAll(page) {
  // rola a página inteira para carregar as imagens preguiçosas, depois volta ao topo
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await sleep(120); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(800);
}
async function clickSel(page, sel) {
  await page.waitForSelector(sel, { visible: true, timeout: 15000 });
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), sel);
  await sleep(400);
  await page.click(sel);
}
async function rectOf(page, sel) {
  return page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  const info = {};
  try {
    // 1. Home: topo e a faixa da página até os chalés (para a rolagem)
    let page;
    if (!process.env.SO_BUSCA) {
    page = await newPage(browser);
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2500);
    await loadAll(page);
    await sleep(1200);
    await shot(page, '01-home-topo');
    const marks = await page.evaluate(() => {
      const y = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + window.scrollY : null; };
      return { sobre: y('#sobre'), chales: y('#acomodacoes'), experiencias: y('#experiencias'), avaliacoes: y('#avaliacoes'), localizacao: y('#localizacao'), faq: y('#faq'), total: document.documentElement.scrollHeight };
    });
    info.homeMarks = marks;
    console.log(marks);
    // faixa longa: topo até o fim dos chalés
    const stripH = Math.min(marks.total, Math.round(marks.experiencias));
    await shot(page, '02-home-faixa', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: W, height: stripH } });
    // seções avulsas
    for (const [name, key] of [['03-home-chales', 'chales'], ['04-home-experiencias', 'experiencias'], ['05-home-avaliacoes', 'avaliacoes'], ['06-home-localizacao', 'localizacao']]) {
      await page.evaluate((yy) => window.scrollTo(0, yy), Math.max(0, marks[key] - 10));
      await sleep(1800);
      await shot(page, name);
    }

    // 2. Modal do chalé Laranja da Terra
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(400);
    await page.evaluate((yy) => window.scrollTo(0, yy), marks.chales - 10);
    await sleep(800);
    info.cardButton = await rectOf(page, 'button.chalet-details-button[data-chalet="terra"]').catch(() => null);
    await shot(page, '07-chales-antes-do-toque');
    await page.click('button.chalet-details-button[data-chalet="terra"]');
    await sleep(2500);
    await shot(page, '08-modal-chale');
    // rola o modal até as comodidades
    await page.evaluate(() => { const m = document.querySelector('.chalet-modal'); const a = document.querySelector('.chalet-modal-amenities'); if (m && a) m.scrollTop = a.offsetTop - 40; });
    await sleep(1200);
    await shot(page, '09-modal-comodidades');
    await page.evaluate(() => { const m = document.querySelector('.chalet-modal'); if (m) m.scrollTop = 0; });
    await sleep(600);
    info.viewAll = await rectOf(page, '.gal-view-all').catch(() => null);
    await page.click('.gal-view-all').catch(async () => page.click('.gal-main-open'));
    await sleep(3000);
    await shot(page, '10-galeria-tour');
    await page.close();
    }

    // 3. Busca: barra de datas, calendário e hóspedes
    page = await newPage(browser);
    await page.goto(BASE + '/', { waitUntil: 'networkidle2', timeout: 60000 });
    await sleep(2500);
    info.checkin = await rectOf(page, '[data-date-field="checkin"]').catch(() => null);
    await shot(page, '11-barra-reserva');
    await page.click('[data-date-field="checkin"]');
    await sleep(1500);
    await shot(page, '12-calendario');
    // escolhe duas datas: primeiro dia disponível do mês seguinte e +2
    const days = await page.evaluate(() => {
      const panel = document.querySelector('#booking-calendar');
      const btns = [...panel.querySelectorAll('.chalet-modal-calendar-days button:not([disabled])')];
      return btns.slice(0, 40).map((b, i) => { const r = b.getBoundingClientRect(); return { i, t: b.textContent.trim(), label: b.getAttribute('aria-label'), x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    });
    info.days = days;
    const pick = days.findIndex((d) => /sexta/i.test(d.label || '')) >= 0 ? days.findIndex((d) => /sexta/i.test(d.label || '')) + 7 : 10;
    const a = days[pick], b = days[pick + 2];
    info.pickA = a; info.pickB = b;
    await page.mouse.click(a.x, a.y); await sleep(900);
    await shot(page, '13-calendario-checkin');
    await page.mouse.click(b.x, b.y); await sleep(1500);
    await shot(page, '14-calendario-periodo');
    // fecha calendário se ainda aberto e abre hóspedes
    info.guests = await rectOf(page, '.guest-trigger').catch(() => null);
    const guestOpen = await page.evaluate(() => !document.querySelector('#booking-guests-menu').hidden);
    if (!guestOpen) { await page.evaluate(() => document.querySelector('.guest-trigger').click()); await sleep(1200); }
    await page.click('#booking-guests-menu [data-type="adults"] [data-step="1"]'); await sleep(500);
    await shot(page, '16-hospedes');
    await page.evaluate(() => document.querySelector('#booking-guests-menu .chalet-modal-guests-done').click()); await sleep(800);
    info.search = await rectOf(page, '.button-search').catch(() => null);
    await shot(page, '17-pronto-para-buscar');
    await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 }).catch(() => null), page.evaluate(() => document.querySelector('.button-search').click())]);
    await sleep(6000);
    console.log('url', page.url());
    info.buscaUrl = page.url();
    await shot(page, '18-resultados');
    // botão de reservar do primeiro resultado
    const reserveSel = await page.evaluate(() => {
      const cands = [...document.querySelectorAll('button.search-reserve')];
      cands.forEach((e, i) => e.setAttribute('data-cap-reserve', i));
      return cands.map((e) => e.textContent.trim().slice(0, 40));
    });
    console.log('reservar', reserveSel);
    info.reserve = await rectOf(page, '[data-cap-reserve="0"]').catch(() => null);
    info.firstCard = await page.evaluate(() => { const c = document.querySelector('button.search-reserve'); const r = c.getBoundingClientRect(); return { y: r.y + window.scrollY }; }); await page.evaluate(() => { const c = document.querySelector('button.search-reserve'); c.scrollIntoView({ block: 'center' }); }); await sleep(800); await shot(page, '18b-resultado-botao'); info.reserve = await rectOf(page, '[data-cap-reserve="0"]'); await page.evaluate(() => document.querySelector('button.search-reserve').click());
    await sleep(2000);
    await shot(page, '19-reserva-opcoes');
    await page.close();

    // 4. Outras páginas
    for (const [name, url] of [['20-gastronomia', '/gastronomia'], ['21-experiencias', '/experiencias'], ['22-como-chegar', '/como-chegar']]) {
      page = await newPage(browser);
      await page.goto(BASE + url, { waitUntil: 'networkidle2', timeout: 60000 });
      await sleep(3000);
      await shot(page, name);
      await page.close();
    }
  } finally {
    fs.writeFileSync(path.join(OUT, 'capturas.json'), JSON.stringify(info, null, 2));
    await browser.close();
  }
})();
