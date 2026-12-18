const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
const script = fs.readFileSync(path.join(root, 'js/script.js'), 'utf8');

const start = html.indexOf('<section class="experiences" id="experiencias"');
const markup = html.slice(start, html.indexOf('</section>', start) + '</section>'.length);

test('a seção de experiências fica após os chalés e o menu abre a página editorial', () => {
  const chaletsStart = html.indexOf('<section class="chalets"');
  assert.ok(chaletsStart >= 0, 'a seção de chalés precisa existir');
  assert.ok(start > chaletsStart, 'experiências deve vir depois dos chalés');
  assert.match(html, /<a class="nav-link" href="experiencias\.html">Experiências<\/a>/);
  assert.match(html, /aria-labelledby="experiences-title"/);
});

test('apresenta quatro experiências como painéis de foto que levam à página de cada uma', () => {
  assert.match(markup, /<h2 id="experiences-title"[^>]*>\s*<span>Experiências que<\/span>\s*<span>fazem o tempo<\/span>\s*<span>desacelerar\.<\/span>\s*<\/h2>/);
  for (const name of ['Café da manhã', 'Banheira natural', 'Fogueira ao ar livre', 'Serra da Ibiapaba']) assert.match(markup, new RegExp(name));
  const links = [...markup.matchAll(/<a class="experience-link" href="(experiencias\.html#[a-z-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(links, ['experiencias.html#cafe-da-manha', 'experiencias.html#jacuzzi-rustica', 'experiencias.html#fogueira', 'experiencias.html#serra-da-ibiapaba']);
  const images = [...markup.matchAll(/<img class="experience-card-image"[^>]+>/g)].map(([tag]) => tag);
  assert.equal(images.length, 4);
  for (const tag of images) {
    assert.match(tag, /src="[^"]+\.webp"/);
    assert.match(tag, /srcset="/);
    assert.match(tag, /alt="[^"]+"/);
    assert.match(tag, /loading="lazy"/);
    assert.match(tag, /decoding="async"/);
    assert.match(tag, /width="\d+" height="\d+"/);
  }
  assert.equal((markup.match(/class="experience-cta"/g) || []).length, 4);
});

test('o CTA geral abre a página completa de experiências', () => {
  assert.match(markup, /<a class="experiences-button" href="experiencias\.html"[^>]*>Ver todas as experiências<\/a>/);
});

test('o título é centralizado: balanceado no desktop e em duas linhas no mobile', () => {
  assert.match(css, /\.experiences-intro h2\s*\{[^}]*margin:\s*0 auto[^}]*text-wrap:\s*balance/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.experiences-intro h2\s*\{[^}]*text-wrap:\s*balance/);
  assert.doesNotMatch(markup, /experiences-eyebrow|experience-index|experience-note"[^>]*>[^<]*Entre o verde/);
});

test('a coreografia segue o sistema do site: título em linhas, fotos em cortina, sem animação dentro dos painéis', () => {
  assert.doesNotMatch(markup, /data-reveal/);
  assert.match(markup, /<h2 id="experiences-title" data-motion="lines"/);
  assert.equal((markup.match(/<li class="experience-item" data-motion="image"/g) || []).length, 4);
  assert.equal((markup.match(/data-motion=/g) || []).length, 6);
  assert.doesNotMatch(script, /data-reveal-repeat|revealObserver/);
});

test('o desktop usa painéis em largura total que se expandem sem redimensionar a foto', () => {
  assert.match(css, /\.experiences-list\s*\{[^}]*display:\s*flex[^}]*container-type:\s*inline-size/s);
  assert.match(css, /\.experience-item\s*\{[^}]*flex:\s*1 1 0[^}]*transition:\s*flex-grow/s);
  assert.match(css, /\.experience-item:hover,\s*\.experience-item:focus-within\s*\{\s*flex-grow:/);
  assert.match(css, /\.experience-card-image\s*\{[^}]*width:\s*46cqw/s);
  assert.match(css, /\.experience-more\s*\{[^}]*max-height:\s*0/s);
  assert.doesNotMatch(css, /\.experience-(?:item|link|media)\s*\{[^}]*border-radius:\s*[1-9]/s);
});

test('até 900px os painéis viram carrossel com o próximo cartão à vista e texto sempre aberto', () => {
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.experiences-list\s*\{[^}]*overflow-x:\s*auto[^}]*scroll-snap-type:\s*x mandatory/s);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.experience-item\s*\{[^}]*aspect-ratio:\s*3 \/ 4\.4/s);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.experience-more\s*\{[^}]*max-height:\s*none/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.experience-item\s*\{[^}]*flex-basis:\s*82%/s);
  assert.match(css, /\.experiences\s*\{[^}]*scroll-margin-top:/s);
});
