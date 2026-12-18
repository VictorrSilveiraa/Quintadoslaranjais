const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./css/styles.css', 'utf8');

test('a aquarela forma um fundo responsivo real na seção Sobre a Quinta', () => {
  assert.match(html, /<picture class="about-quinta-background" aria-hidden="true">/);
  assert.match(html, /about-watercolor-640\.webp\?v=20261001-botanical 640w/);
  assert.match(html, /about-watercolor-960\.webp\?v=20261001-botanical 960w/);
  assert.match(html, /about-watercolor-1672\.webp\?v=20261001-botanical 1672w/);
  assert.match(html, /width="1672" height="716"/);
  assert.match(css, /\.about-quinta\s*\{[^}]*position:\s*relative[^}]*isolation:\s*isolate[^}]*overflow:\s*hidden/);
  assert.match(css, /\.about-quinta-background\s*\{[^}]*position:\s*absolute[^}]*inset:\s*-2px/);
  assert.match(css, /\.about-quinta-background img\s*\{[^}]*object-fit:\s*cover[^}]*object-position:\s*center right/);
});

test('o fundo mantém contraste e enquadramento próprios no celular', () => {
  assert.match(css, /@media \(max-width:\s*700px\)[\s\S]*?\.about-quinta-background img\s*\{[^}]*object-position:/);
  assert.match(css, /@media \(max-width:\s*700px\)[\s\S]*?\.about-quinta::before\s*\{/);
});

test('a ilustração fica ampliada, recortada à direita e discreta como fundo', () => {
  assert.match(css, /\.about-quinta-background img\s*\{[^}]*opacity:\s*\.5/);
  assert.match(css, /\.about-quinta-background img\s*\{[^}]*transform-origin:\s*right bottom/);
  assert.match(css, /\.about-quinta-background img\s*\{[^}]*transform:\s*translate\(18%,\s*2%\) scale\(1\.28\)/);
  assert.match(css, /@media \(max-width:\s*700px\)[\s\S]*?\.about-quinta-background img\s*\{[^}]*opacity:\s*\.36/);
});

test('as versões otimizadas da aquarela existem', () => {
  for (const width of [640, 960, 1672]) {
    const path = `assets/about/about-watercolor-${width}.webp`;
    assert.equal(fs.existsSync(path), true, `${path} deve existir`);
    assert.ok(fs.statSync(path).size > 0, `${path} não pode estar vazio`);
  }
});
