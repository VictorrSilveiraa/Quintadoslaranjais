const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'experiencias.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/experiencias-page.css'), 'utf8');

test('os roteiros aparecem depois da jacuzzi e antes do CTA de hospedagem', () => {
  const jacuzzi = html.indexOf('id="jacuzzi-rustica"');
  const vicosa = html.indexOf('id="vicosa-do-ceara"');
  const serra = html.indexOf('id="serra-da-ibiapaba"');
  const stayCta = html.indexOf('class="experience-page-cta"');

  assert.ok(jacuzzi >= 0 && vicosa > jacuzzi && serra > vicosa && stayCta > serra);
  assert.equal((html.match(/id="parque-ubajara"/g) || []).length, 1, 'Ubajara não pode ser duplicado');
});

test('o roteiro de Viçosa apresenta as quatro paradas aprovadas em uma lista ordenada', () => {
  const section = html.slice(html.indexOf('id="vicosa-do-ceara"'), html.indexOf('id="serra-da-ibiapaba"'));
  assert.match(section, /<ol class="local-route-list">/);
  for (const title of ['Igreja Matriz', 'Igreja do Céu', 'Rota dos Engenhos de Cachaça', 'Cachoeiras de Viçosa']) {
    assert.match(section, new RegExp(`<h3[^>]*>${title}<\\/h3>`));
  }
  assert.doesNotMatch(section, /Cachoeira (?:Dourada|do Itarumã)|Cascata Tropical/);
});

test('os arredores são apresentados como três bate-voltas independentes', () => {
  const section = html.slice(html.indexOf('id="serra-da-ibiapaba"'), html.indexOf('class="experience-page-cta"'));
  assert.match(section, /<ol class="day-trip-list">/);
  assert.match(section, /Parque Nacional de Ubajara/);
  assert.match(section, /Sítio do Bosco/);
  assert.match(section, /Fazenda Santo Expedito/);
  assert.doesNotMatch(section, /R\$|ingresso|abre às|fecha às/i);
});

test('a composição editorial omite numeração, divisórias e a antiga faixa escura', () => {
  const routes = html.slice(html.indexOf('id="vicosa-do-ceara"'), html.indexOf('class="experience-page-cta"'));
  assert.doesNotMatch(routes, /route-stop-number/);
  assert.doesNotMatch(routes, /route-chapter-intro--dark/);
  assert.match(css, /@media\s*\(min-width:\s*901px\)[\s\S]*?\.route-chapter-intro\s*\{[^}]*display:\s*block/s);
  assert.match(css, /@media\s*\(min-width:\s*901px\)[\s\S]*?\.route-chapter-intro h2\s*\{[^}]*white-space:\s*nowrap/s);
  assert.doesNotMatch(css, /\.local-route-stop \+ \.local-route-stop\s*\{[^}]*border-top/s);
  assert.doesNotMatch(css, /\.day-trip \+ \.day-trip\s*\{[^}]*border-top/s);
});

test('as duplas de fotografias têm alturas alinhadas e a casa abre a rota dos engenhos', () => {
  const engenhosStart = html.indexOf('local-route-stop local-route-stop--gallery');
  const engenhosEnd = html.indexOf('local-route-stop local-route-stop--reverse local-route-stop--gallery');
  const engenhos = html.slice(engenhosStart, engenhosEnd);
  assert.ok(engenhos.indexOf('engenho-detalhe-1080.webp') < engenhos.indexOf('engenhos-1080.webp'));
  assert.match(css, /\.route-stop-gallery,\s*\.day-trip-gallery\s*\{[^}]*align-items:\s*stretch/s);
  assert.match(css, /\.route-stop-gallery \.route-stop-photo[^}]*height:\s*100%/s);
  assert.match(css, /\.day-trip-gallery \.day-trip-photo[^}]*height:\s*100%/s);
});

test('o CTA de roteiro abre o WhatsApp oficial com mensagem contextual e aviso operacional', () => {
  const message = 'Olá! Estou planejando minha estadia na Quinta dos Laranjais e gostaria de ajuda para montar um roteiro por Viçosa do Ceará e pela Serra da Ibiapaba.';
  const encoded = encodeURIComponent(message).replace(/'/g, '%27');
  assert.match(html, /class="route-help"/);
  assert.match(html, new RegExp(`href="https:\\/\\/wa\\.me\\/5588999279960\\?text=${encoded.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  assert.match(html, /target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /Acessos, horários e necessidade de agendamento podem mudar/);
});

test('o convite de roteiro usa o fundo editorial claro e título contínuo no desktop', () => {
  assert.match(css, /\.route-help\s*\{[^}]*background:\s*transparent/s);
  assert.match(css, /\.route-help\s*\{[^}]*border-top:\s*1px solid rgba\(77, 53, 40, \.18\)/s);
  assert.match(css, /@media\s*\(min-width:\s*901px\)[\s\S]*?\.route-help h3\s*\{[^}]*white-space:\s*nowrap/s);
  assert.match(css, /\.route-help-link:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-accent\)/s);
});

test('as novas fotografias usam AVIF e WebP responsivos com metadados de estabilidade', () => {
  const routes = html.slice(html.indexOf('id="vicosa-do-ceara"'), html.indexOf('class="experience-page-cta"'));
  const pictures = [...routes.matchAll(/<picture class="route-photo-source">[\s\S]*?<\/picture>/g)].map(match => match[0]);
  assert.equal(pictures.length, 8, 'as oito fotografias novas devem usar picture responsivo');
  for (const picture of pictures) {
    assert.match(picture, /type="image\/avif"/);
    assert.match(picture, /\.avif 640w[^>]+\.avif 1080w/);
    assert.match(picture, /\.webp 640w[^>]+\.webp 1080w/);
    assert.match(picture, /loading="lazy"/);
    assert.match(picture, /decoding="async"/);
    assert.match(picture, /width="\d+" height="\d+"/);
  }
});

test('o layout cria capítulos editoriais responsivos sem rolagem horizontal', () => {
  assert.match(css, /\.route-chapter\s*\{/);
  assert.match(css, /\.local-route-stop\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /\.day-trip\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.local-route-stop[^}]*grid-template-columns:\s*1fr/s);
  const compact = css.slice(css.lastIndexOf('@media (max-width: 600px)'));
  assert.match(compact, /\.route-chapter[^}]*padding-left:\s*20px/s);
  assert.match(compact, /\.route-chapter[^}]*padding-right:\s*20px/s);
  assert.match(css, /\.route-help-link:focus-visible/);
});

test('o ritmo desktop é compacto e o mobile ocupa a largura útil simetricamente', () => {
  const desktop = css.slice(css.indexOf('@media (min-width: 901px)'), css.indexOf('@media (max-width: 900px)'));
  assert.match(desktop, /\.route-chapter\s*\{[^}]*padding-top:\s*64px[^}]*padding-bottom:\s*48px/s);
  assert.match(desktop, /\.local-route-stop,\s*\.day-trip\s*\{[^}]*padding:\s*48px 0/s);
  assert.match(desktop, /\.route-chapter-intro\s*\{[^}]*margin-bottom:\s*24px/s);

  const mobile = css.slice(css.lastIndexOf('@media (max-width: 600px)'));
  assert.match(mobile, /\.route-chapter\s*\{[^}]*width:\s*calc\(100% \+ 40px\)/s);
  assert.match(mobile, /\.route-chapter\s*\{[^}]*max-width:\s*none/s);
});

test('os assets otimizados dos novos roteiros existem e ficam abaixo de 400 KB', () => {
  const assets = [
    ['vicosa', 'igreja-matriz'],
    ['vicosa', 'igreja-do-ceu'],
    ['vicosa', 'engenhos'],
    ['vicosa', 'engenho-detalhe'],
    ['vicosa', 'cachoeiras'],
    ['vicosa', 'cachoeiras-detalhe'],
    ['arredores', 'sitio-do-bosco'],
    ['arredores', 'fazenda-santo-expedito']
  ];

  for (const [folder, name] of assets) {
    for (const width of [640, 1080]) {
      for (const extension of ['webp', 'avif']) {
        const file = path.join(root, 'assets', 'experiencias', folder, `${name}-${width}.${extension}`);
        assert.ok(fs.existsSync(file), `${file} precisa existir`);
        assert.ok(fs.statSync(file).size <= 400 * 1024, `${file} deve ter no máximo 400 KB`);
      }
    }
  }
});
