const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const campaign = require('./reveillon-campaign.js');

test('a campanha termina em 2 de janeiro no horário de Fortaleza', () => {
  assert.equal(campaign.isActive(new Date('2027-01-02T02:59:59Z')), true);
  assert.equal(campaign.isActive(new Date('2027-01-02T03:00:00Z')), false);
});

test('o contato pede informações sem afirmar preço ou disponibilidade', () => {
  const url = new URL(campaign.whatsappUrl);
  assert.equal(url.hostname, 'wa.me');
  assert.match(url.searchParams.get('text'), /Réveillon 2027/);
  assert.doesNotMatch(url.searchParams.get('text'), /disponível|preço garantido/i);
});

test('a campanha está ligada à navegação, ao rodapé e ao convite das páginas atuais', () => {
  for (const page of ['index.html', 'busca.html', 'experiencias.html', 'gastronomia.html', 'contato.html']) {
    const html = fs.readFileSync(path.join(__dirname, page), 'utf8');
    assert.match(html, /<script src="reveillon-campaign\.js/);
    assert.match(html, /<script src="reveillon-promo\.js/);
    assert.equal((html.match(/href="reveillon\.html" data-reveillon-link/g) || []).length, 2, page);
  }
});

test('a página contém os seis momentos e os dois cartazes otimizados', () => {
  const html = fs.readFileSync(path.join(__dirname, 'reveillon.html'), 'utf8');
  for (const detail of ['Recepção especial', 'Open drinks e ilha de frios', 'Música ao vivo', 'Ceia de Réveillon', 'Fogos e espumante', 'Café da manhã especial']) {
    assert.ok(html.includes(detail), detail);
  }
  for (const image of ['cartaz-banda-1080.webp', 'programacao-1080.webp', 'fogos-1200.webp']) {
    assert.ok(html.includes(image), image);
    assert.ok(fs.statSync(path.join(__dirname, 'assets', 'reveillon', image)).size < 300_000, image);
  }
});

test('o convite usa somente o cartaz completo e uma ação para a página do evento', () => {
  const script = fs.readFileSync(path.join(__dirname, 'reveillon-promo.js'), 'utf8');
  assert.match(script, /cartaz-banda-640\.webp/);
  assert.match(script, /cartaz-banda-1080\.webp/);
  assert.match(script, />Conhecer o Réveillon</);
  assert.doesNotMatch(script, /reveillon-promo-content|reveillon-promo-description|reveillon-promo-note/);
});

test('a programação é agrupada em três datas e a foto dos músicos mantém proporção 4 por 3', () => {
  const html = fs.readFileSync(path.join(__dirname, 'reveillon.html'), 'utf8');
  assert.match(html, /<ol class="reveillon-program-timeline">/);
  assert.equal((html.match(/class="reveillon-program-day"/g) || []).length, 3);
  assert.equal((html.match(/class="reveillon-program-event"/g) || []).length, 6);
  assert.equal((html.match(/class="reveillon-program-icon"/g) || []).length, 6);
  assert.match(html, /dupla-musicos-720\.webp 720w, assets\/reveillon\/dupla-musicos-1448\.webp 1448w/);
  assert.match(html, /width="1448" height="1086"/);
  for (const image of ['dupla-musicos-720.webp', 'dupla-musicos-1448.webp']) {
    assert.ok(fs.existsSync(path.join(__dirname, 'assets', 'reveillon', image)), image);
    assert.ok(fs.statSync(path.join(__dirname, 'assets', 'reveillon', image)).size < 300_000, image);
  }
});

test('datas e horários usam algarismos Montserrat alinhados', () => {
  const css = fs.readFileSync(path.join(__dirname, 'reveillon.css'), 'utf8');
  assert.match(css, /\.reveillon-program-date span\s*\{[^}]*font-family:\s*var\(--font-body/s);
  assert.match(css, /\.reveillon-program-time time\s*\{[^}]*font-family:\s*var\(--font-body/s);
  assert.match(css, /font-variant-numeric:\s*lining-nums tabular-nums/);
});

test('os cartazes usam uma coluna editorial à esquerda e as duas peças à direita', () => {
  const html = fs.readFileSync(path.join(__dirname, 'reveillon.html'), 'utf8');
  assert.match(html, /<div class="reveillon-posters-copy">/);
  assert.match(html, /<div class="reveillon-poster-grid">/);
  assert.equal((html.match(/<figure>/g) || []).length, 2);

  const css = fs.readFileSync(path.join(__dirname, 'reveillon.css'), 'utf8');
  assert.match(css, /\.reveillon-posters\s*\{[^}]*grid-template-columns:/);
  assert.match(css, /\.reveillon-poster-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2/);
});

test('a página aplica a escala editorial de títulos solicitada', () => {
  const css = fs.readFileSync(path.join(__dirname, 'reveillon.css'), 'utf8');
  assert.match(css, /--reveillon-title-size:\s*58px/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*--reveillon-title-size:\s*32px/);
});

test('a hero separa o título do texto e o dia 31 usa o marrom principal', () => {
  const css = fs.readFileSync(path.join(__dirname, 'reveillon.css'), 'utf8');
  assert.match(css, /\.reveillon-hero h1\s*\{[^}]*margin:\s*16px 0 clamp\(34px, 3vw, 46px\)/s);
  assert.match(css, /\.reveillon-program-day\[data-program-featured\]\s*\{[^}]*background:\s*#4d3528/s);
});
