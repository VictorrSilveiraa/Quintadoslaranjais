const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./css/styles.css', 'utf8');

test('a foto da faixa Sobre a Quinta usa a cabana rústica e o selo de localização simplificado', () => {
  assert.match(html, /<figcaption>Viçosa do Ceará<\/figcaption>/);
  assert.match(html, /srcset="assets\/performance\/about-quinta-640\.avif 640w, assets\/performance\/about-quinta-960\.avif 960w"/);
  assert.match(html, /src="assets\/performance\/about-quinta-960\.webp"/);
  assert.match(html, /alt="Chalé rústico da Quinta dos Laranjais entre jardim e redes"/);
});

test('os indicadores da foto recebem composição própria no mobile', () => {
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.about-quinta-visual img\s*\{[^}]*object-position:\s*center 54%/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.about-quinta-facts > div\s*\{[^}]*display:\s*grid/);
});

test('o selo oficial integra a fotografia com carregamento responsivo e descrição acessível', () => {
  const visual = html.slice(
    html.indexOf('<figure class="about-quinta-visual"'),
    html.indexOf('</figure>', html.indexOf('<figure class="about-quinta-visual"')),
  );

  assert.match(visual, /<figcaption>Viçosa do Ceará<\/figcaption>[\s\S]*?<img class="about-quinta-brand-seal"/);
  assert.match(visual, /src="assets\/brand\/quinta-dos-laranjais-selo-320\.webp"/);
  assert.match(visual, /srcset="assets\/brand\/quinta-dos-laranjais-selo-160\.webp 160w, assets\/brand\/quinta-dos-laranjais-selo-320\.webp 320w"/);
  assert.match(visual, /sizes="\(max-width: 760px\) 88px, 132px"/);
  assert.match(visual, /alt="Selo oficial Quinta dos Laranjais Chalés — Viçosa do Ceará"/);
  assert.match(visual, /width="320" height="320" loading="lazy" decoding="async"/);
});

test('o selo ocupa o canto oposto ao local e mantém escala própria no mobile', () => {
  assert.match(css, /\.about-quinta-visual \.about-quinta-brand-seal\s*\{[^}]*position:\s*absolute[^}]*z-index:\s*2[^}]*top:\s*20px[^}]*right:\s*20px[^}]*width:\s*clamp\(88px,\s*10vw,\s*132px\)[^}]*drop-shadow\(/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.about-quinta-visual \.about-quinta-brand-seal\s*\{[^}]*top:\s*14px[^}]*right:\s*14px[^}]*width:\s*88px/);
});

test('os dois derivados do selo têm dimensões corretas e canal de transparência', () => {
  for (const size of [160, 320]) {
    const asset = path.join(path.join(__dirname, '..'), 'assets', 'brand', `quinta-dos-laranjais-selo-${size}.webp`);
    assert.ok(fs.existsSync(asset), `asset ${size}px ausente`);
    const data = fs.readFileSync(asset);
    assert.equal(data.toString('ascii', 12, 16), 'VP8X', `asset ${size}px não usa contêiner WebP estendido`);
    assert.ok(data[20] & 0x10, `asset ${size}px não declara transparência`);
    const width = 1 + data.readUIntLE(24, 3);
    const height = 1 + data.readUIntLE(27, 3);
    assert.deepEqual([width, height], [size, size]);
  }
});
