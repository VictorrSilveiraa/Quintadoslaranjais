const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const nav = fs.readFileSync('./site-nav.js', 'utf8');
const home = fs.readFileSync('./index.html', 'utf8');
const styles = fs.readFileSync('./styles.css', 'utf8');
const searchStyles = fs.readFileSync('./busca.css', 'utf8');
const experiencesStyles = fs.readFileSync('./experiencias-page.css', 'utf8');
const experiencesPage = fs.readFileSync('./experiencias-page.js', 'utf8');
const officialPages = ['index.html', 'busca.html', 'experiencias.html', 'contato.html']
  .map((file) => fs.readFileSync(file, 'utf8'));
const brandPages = ['index.html', 'busca.html', 'experiencias.html', 'contato.html', 'gastronomia.html']
  .map((file) => [file, fs.readFileSync(file, 'utf8')]);

test('na página inicial o cabeçalho só fica branco quando a folha cobre toda a hero visível', () => {
  assert.match(nav, /const curtainSection = document\.body\.classList\.contains\('home-page'\)\s*\?\s*document\.querySelector\('\.highlights'\)/);
  assert.match(nav, /curtainSection\.getBoundingClientRect\(\)\.top <= siteHeader\.offsetHeight/);
  assert.match(nav, /curtainSection\s*\?\s*[^:]+\s*:\s*window\.scrollY > 24/);
  assert.match(home, /<script src="site-nav\.js\?v=20261015-mobile-menu-exit-v2"><\/script>/);
});

test('demais páginas preservam o gatilho curto existente', () => {
  assert.match(nav, /window\.scrollY > 24/);
});

test('cabeçalhos sólidos recebem uma divisória marrom sutil sem afetar o estado transparente', () => {
  assert.match(styles, /\.site-header\s*\{[\s\S]*?border-bottom:\s*1px solid transparent/);
  assert.match(styles, /\.site-header\.is-scrolled\s*\{[\s\S]*?border-color:\s*rgba\(77,\s*53,\s*40,\s*\.16\)/);
  assert.match(searchStyles, /\.search-page \.site-header\s*\{[\s\S]*?border-bottom:\s*1px solid rgba\(77,\s*53,\s*40,\s*\.16\)/);
  assert.match(experiencesStyles, /\.experiences-page \.site-header\s*\{[\s\S]*?border-bottom:\s*1px solid rgba\(77,\s*53,\s*40,\s*\.16\)/);
});

test('menu móvel usa ícone sem caixa e navegação editorial em tela inteira', () => {
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.menu-toggle\s*\{[\s\S]*?display:\s*grid;[\s\S]*?border:\s*0;[\s\S]*?background:\s*transparent;[\s\S]*?backdrop-filter:\s*none/);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.menu-toggle span\s*\{[\s\S]*?width:\s*24px;[\s\S]*?height:\s*1px/);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.menu-toggle\[aria-expanded="true"\] span:nth-child\(1\)[\s\S]*?rotate\(45deg\)/);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.site-nav\s*\{[\s\S]*?position:\s*fixed;[\s\S]*?inset:\s*0;[\s\S]*?min-height:\s*100dvh;[\s\S]*?border-radius:\s*0;[\s\S]*?background:\s*var\(--color-surface\)/);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.site-nav-links\s*\{[\s\S]*?flex-direction:\s*column;[\s\S]*?align-items:\s*center/);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.nav-link\s*\{[\s\S]*?font-family:\s*var\(--font-display\);[\s\S]*?font-size:\s*clamp\(1\.75rem,\s*8vw,\s*2\.35rem\)/);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.site-nav-footer\s*\{[\s\S]*?margin-top:\s*auto/);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?body\.menu-is-open\s*\{[\s\S]*?overflow:\s*hidden/);
  assert.match(nav, /siteHeader\.classList\.add\('menu-is-open'\)/);
  assert.match(nav, /document\.body\.classList\.add\('menu-is-open'\)/);
  assert.match(experiencesPage, /siteHeader\?\.classList\.add\('menu-is-open'\)/);
  assert.match(experiencesPage, /document\.body\.classList\.add\('menu-is-open'\)/);

  for (const page of officialPages) {
    assert.match(page, /<div class="site-nav-links">/);
    assert.match(page, /<div class="site-nav-footer">/);
    assert.match(page, /Sítio Tabatinga · Viçosa do Ceará/);
    assert.match(page, /class="site-nav-book"[^>]*>Reservar<\/a>/);
    assert.match(page, /\+55 \(88\) 99927-9960/);
    assert.match(page, /instagram\.com\/quintadoslaranjaischales/);
  }
});

test('slogan assina a hero desktop sem substituir a mensagem específica do mobile', () => {
  assert.match(home, /<p class="hero-description hero-description--desktop reveal">Para uma experiência incrível<\/p>/);
  assert.match(home, /<p class="hero-description hero-description--mobile reveal">Chalés aconchegantes, silêncio, rede e contato com a natureza para uma experiência inesquecível\.<\/p>/);
});

test('slogan aparece como assinatura discreta no menu móvel de todas as páginas oficiais', () => {
  for (const [file, page] of brandPages) {
    assert.match(page, /<p class="site-nav-tagline">Para uma experiência incrível<\/p>/, `${file} precisa exibir o slogan no menu móvel`);
  }

  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.site-nav-tagline\s*\{[\s\S]*?font-family:\s*var\(--font-body\);[\s\S]*?text-align:\s*center/);
});

test('menu móvel mantém o fechamento visível e anima a composição na entrada e saída', () => {
  assert.match(styles, /\.site-header\.menu-is-open \.header-actions,[\s\S]*?\.site-header\.menu-is-closing \.header-actions\s*\{[\s\S]*?position:\s*relative;[\s\S]*?z-index:\s*4;/);
  assert.match(styles, /\.site-nav\s*\{[\s\S]*?transition:[\s\S]*?visibility\s+0s\s+linear\s+\.46s/);
  assert.match(styles, /\.site-nav\.is-open\s*\{[\s\S]*?transition-delay:\s*0s/);
  assert.match(styles, /\.site-nav-place,[\s\S]*?\.site-nav-footer\s*\{[\s\S]*?opacity:\s*0;[\s\S]*?translate3d/);
  assert.match(styles, /\.site-nav\.is-open \.site-nav-links \.nav-link:nth-child\(5\)[\s\S]*?transition-delay:/);
  assert.match(styles, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.site-nav-place,[\s\S]*?\.site-nav-footer[\s\S]*?transition:\s*none/);
  assert.match(nav, /const menuExitDuration = prefersReducedMotion \? 0 : 320/);
  assert.match(nav, /siteNav\.classList\.add\('is-closing'\)/);
  assert.match(experiencesPage, /siteNav\.classList\.add\('is-closing'\)/);
});

test('fechamento libera a tela branca junto com a opacidade do menu', () => {
  const openHeaderRule = styles.match(/body \.site-header\.menu-is-open\s*\{([^}]*)\}/)?.[1] || '';

  assert.match(openHeaderRule, /height:\s*100dvh/);
  assert.match(openHeaderRule, /background:\s*var\(--color-surface\)/);
  assert.doesNotMatch(styles, /body \.site-header:is\(\.menu-is-open,\s*\.menu-is-closing\)/);
  assert.match(styles, /\.site-nav\s*\{[^}]*transition:[^;]*opacity\s+\.32s/s);
  assert.match(experiencesPage, /const menuExitDuration = prefersReducedMotion \? 0 : 320/);
});

test('botão do menu móvel não muda de sistema de posicionamento durante o fechamento', () => {
  const menuActionsRule = styles.match(/\.site-header\.menu-is-open \.header-actions,[\s\S]*?\.site-header\.menu-is-closing \.header-actions\s*\{([^}]*)\}/)?.[1] || '';

  assert.match(menuActionsRule, /position:\s*relative/);
  assert.doesNotMatch(menuActionsRule, /position:\s*fixed|top:|right:/);
  assert.match(styles, /\.header-inner\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*2;/s);
  assert.match(styles, /@media\s*\(max-width:\s*900px\)[\s\S]*?html\s*\{[^}]*scrollbar-gutter:\s*stable;/s);
});
