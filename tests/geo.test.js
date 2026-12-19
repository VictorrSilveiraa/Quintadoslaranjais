// GEO (otimização para assistentes de IA): fatos em texto, entidade bem definida e caminho de reserva claro.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const SiteConfig = require('../js/site-config.js');
const SeoPages = require('./helpers/seo-pages.js');

const root = SeoPages.root;
const origin = SiteConfig.publicOrigin;
const B = SiteConfig.business;
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const nodes = (html) => Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), (match) => JSON.parse(match[1])).flatMap((data) => data['@graph'] || [data]);
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('toda página pública (menos a 404) traz as meta tags geográficas com as coordenadas do NAP', () => {
  for (const file of SeoPages.all().filter((name) => name !== '404.html' && name !== 'busca.html')) {
    const html = read(file);
    assert.match(html, /<meta name="geo\.region" content="BR-CE" \/>/, file);
    assert.match(html, /<meta name="geo\.placename" content="Viçosa do Ceará" \/>/, file);
    assert.ok(html.includes(`<meta name="geo.position" content="${B.latitude};${B.longitude}" />`), `${file}: geo.position`);
    assert.ok(html.includes(`<meta name="ICBM" content="${B.latitude}, ${B.longitude}" />`), `${file}: ICBM`);
  }
});

test('a home traz, só para leitores de tela e robôs (invisível na tela), um resumo factual que já responde onde, para quem, o que inclui e como reservar', () => {
  const html = read('index.html');
  const summary = html.match(/<section class="home-summary sr-only"[\s\S]*?<\/section>/)[0];
  const body = text(summary);
  for (const fact of ['Viçosa do Ceará', 'Serra da Ibiapaba', '4 km', 'cinco chalés', 'até 3 pessoas', 'até 5', 'café da manhã', 'check-in', 'check-out', 'WhatsApp']) {
    assert.ok(body.toLowerCase().includes(fact.toLowerCase()), `o resumo da home precisa citar "${fact}"`);
  }
  assert.ok(html.indexOf('class="home-summary sr-only"') < html.indexOf('class="about-quinta"'), 'o resumo vem antes das demais seções');
  assert.doesNotMatch(summary, /TODO_DONO|PREENCHER/);
});

test('a FAQ tem de 15 a 25 perguntas, cada uma com resposta direta, e o FAQPage espelha a página', () => {
  const html = read('perguntas-frequentes.html');
  const visible = Array.from(html.matchAll(/<summary><h3>([^<]+)<\/h3>/g), (match) => match[1]);
  const faq = nodes(html).find((node) => node['@type'] === 'FAQPage');
  assert.ok(visible.length >= 15 && visible.length <= 25, `${visible.length} perguntas`);
  assert.equal(faq.mainEntity.length, visible.length);
  for (const question of faq.mainEntity) {
    assert.ok(question.acceptedAnswer.text.length >= 25, `resposta curta demais: ${question.name}`);
    assert.ok(html.includes(question.acceptedAnswer.text.replace(/&/g, '&amp;')) || html.includes(question.acceptedAnswer.text), `a resposta de "${question.name}" precisa estar visível`);
  }
  for (const topic of ['faz frio', 'precisa de carro', 'distância', 'casal', 'fim de semana', 'ubajara e tianguá', 'café da manhã', 'reservar']) {
    assert.ok(visible.some((question) => question.toLowerCase().includes(topic)), `falta pergunta sobre "${topic}"`);
  }
  assert.equal(faq.dateModified, SeoPages.contentUpdated());
});

test('páginas de fatos mostram "Atualizado em" com a data do conteúdo', () => {
  const iso = SeoPages.contentUpdated();
  for (const file of ['perguntas-frequentes.html', 'informacoes-e-politicas.html', 'reservas.html', 'como-chegar.html', 'o-que-fazer-em-vicosa-do-ceara.html']) {
    assert.match(read(file), new RegExp(`Atualizado em <time datetime="${iso}">`), file);
  }
});

test('informações e políticas e reservas existem, entram no sitemap e não expõem pendências ao visitante', () => {
  const sitemap = read('sitemap.xml');
  for (const file of ['informacoes-e-politicas.html', 'reservas.html']) {
    const html = read(file);
    assert.ok(sitemap.includes(`<loc>${origin}${SeoPages.urlOf(file)}</loc>`), `${file} no sitemap`);
    assert.doesNotMatch(text(html), /TODO_DONO|PREENCHER/);
    assert.match(html, /<table class="cp-table cp-table--wrap">/, `${file}: informações em tabela HTML`);
  }
  const policies = text(read('informacoes-e-politicas.html'));
  for (const fact of ['Check-in', '14h às 17h', 'Check-out', '11h', 'Café da manhã', 'Animais de estimação', 'Estacionamento', 'Pagamento, sinal e cancelamento']) assert.ok(policies.includes(fact), fact);
  const reservations = read('reservas.html');
  assert.ok(reservations.includes(`https://wa.me/${B.whatsapp}?text=`), 'link do WhatsApp com mensagem pré-preenchida');
  assert.ok(reservations.includes(B.telephoneDisplay), 'telefone em texto');
  assert.ok(reservations.includes(SiteConfig.externalOrigins.bookingEngine), 'link do motor de reservas');
});

test('a página de chalés traz a tabela comparativa com os cinco chalés', () => {
  const html = read('chales.html');
  const table = html.match(/<table class="cp-table cp-table--wrap">[\s\S]*?<\/table>/)[0];
  assert.equal((table.match(/<tr><th scope="row">/g) || []).length, 5);
  for (const slug of ['laranja-da-terra', 'laranja-lima', 'tangerina', 'beija-flor', 'bromelia']) assert.ok(table.includes(`href="/chales/${slug}"`), slug);
  assert.match(table, /Jacuzzi rústica/);
});

test('o JSON-LD da pousada tem a hierarquia Viçosa → Serra da Ibiapaba → Ceará e a ação de reservar', () => {
  const business = nodes(read('index.html')).find((node) => node['@type'] === 'LodgingBusiness');
  assert.equal(business['@id'], `${origin}/#pousada`);
  assert.equal(business.containedInPlace.name, 'Viçosa do Ceará');
  assert.equal(business.containedInPlace.containedInPlace.name, 'Serra da Ibiapaba');
  assert.match(business.containedInPlace.containedInPlace.containedInPlace.name, /^Ceará/);
  assert.equal(business.potentialAction['@type'], 'ReserveAction');
  assert.equal(business.potentialAction.target.urlTemplate, `${origin}/reservas`);
  assert.ok(business.sameAs.length >= 2);
  assert.equal(business.aggregateRating, undefined, 'as notas são do Airbnb');
  const reservations = nodes(read('reservas.html')).find((node) => node['@type'] === 'WebPage');
  assert.equal(reservations.potentialAction['@type'], 'ReserveAction');
  assert.equal(reservations.about['@id'], `${origin}/#pousada`);
});

test('llms.txt é Markdown curto e só aponta para páginas que existem no sitemap', () => {
  const llms = read('llms.txt');
  assert.match(llms, /^# Quinta dos Laranjais Chalés$/m);
  assert.match(llms, /^> .+/m);
  const sitemap = read('sitemap.xml');
  const links = Array.from(llms.matchAll(/\]\((https:[^)]+)\)/g), (match) => match[1]);
  assert.ok(links.length >= 6);
  for (const link of links) assert.ok(sitemap.includes(`<loc>${link}</loc>`), `${link} precisa estar no sitemap`);
  assert.doesNotMatch(llms, /TODO_DONO|PREENCHER/);
  assert.ok(!fs.existsSync(path.join(root, 'llms-full.txt')));
});

test('a página de perguntas frequentes existe só como conteúdo para buscadores: nenhuma página linka para ela', () => {
  for (const file of SeoPages.all()) {
    assert.doesNotMatch(read(file), /href="\/perguntas-frequentes"/, `${file} não deve linkar para /perguntas-frequentes (use /#faq)`);
  }
  assert.ok(read('sitemap.xml').includes(`<loc>${origin}/perguntas-frequentes</loc>`), 'continua no sitemap');
});
