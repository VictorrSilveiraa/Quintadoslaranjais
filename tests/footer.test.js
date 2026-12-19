const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(file, 'utf8');

test('a landing page termina com um rodapé editorial completo e acessível', () => {
  const html = read('index.html');
  const faq = html.indexOf('data-faq-section');
  const footer = html.indexOf('data-site-footer');

  assert.ok(footer > faq);
  assert.match(html, /<footer class="site-footer"[^>]*aria-labelledby="site-footer-title"[^>]*data-site-footer/);
  assert.match(html, /<img class="site-footer-backdrop"[^>]*src="assets\/performance\/footer-botanico-480\.webp"[^>]*srcset="[^"]*footer-botanico-1200\.webp 1200w"[^>]*alt=""[^>]*width="1672"[^>]*height="941"[^>]*loading="lazy"[^>]*decoding="async"/);
  assert.match(html, /id="site-footer-title"/);
  assert.match(html, /aria-label="Navegação do rodapé"/);
  assert.match(html, /aria-label="Chalés"/);
  assert.match(html, /aria-label="Experiências"/);
  assert.match(html, /aria-label="Redes sociais"/);
  assert.match(html, /data-loc-directions-open/);
  assert.match(html, /data-footer-year/);
  assert.doesNotMatch(html, /data-footer-placeholder="email"/);
  assert.doesNotMatch(html, /SEU_EMAIL@DOMINIO\.COM/);
  assert.match(html, /href="https:\/\/www\.instagram\.com\/quintadoslaranjaischales"/);
  assert.doesNotMatch(html, /data-footer-placeholder="instagram"/);
  assert.match(html, /data-footer-placeholder="airbnb"/);
  assert.match(html, /<a class="site-footer-link" href="\/politica-de-privacidade">Política de privacidade<\/a>/);
  assert.match(html, /<a class="site-footer-link" href="\/termos-de-uso">Termos de uso<\/a>/);
});

test('todas as páginas usam o rodapé editorial como padrão', () => {
  for (const page of ['index.html', 'busca.html', 'experiencias.html', 'contato.html', 'gastronomia.html']) {
    const html = read(page);
    assert.match(html, /css\/footer\.css\?v=/, `${page} precisa carregar o CSS do rodapé`);
    assert.match(html, /<footer class="site-footer"[^>]*id="rodape"[^>]*data-site-footer/, `${page} precisa renderizar o rodapé padrão`);
    assert.match(html, /js\/footer\.js\?v=/, `${page} precisa carregar o comportamento compartilhado`);
    assert.match(html, /<h2 id="site-footer-title"[^>]*>Para uma experiência incrível<\/h2>/);
    assert.doesNotMatch(html, /Entre laranjeiras, o tempo aprende a desacelerar\./);
    assert.match(html, /site-footer-grid/);
    assert.match(html, />\+55 \(88\) 99927-9960<\/a>/, `${page} deve exibir o número de WhatsApp no rodapé`);
    assert.match(html, /href="https:\/\/www\.instagram\.com\/quintadoslaranjaischales"/, `${page} deve usar o perfil oficial do Instagram`);
    assert.doesNotMatch(html, /data-footer-placeholder="instagram"/, `${page} não deve manter o Instagram como placeholder`);
  }

  assert.doesNotMatch(read('busca.html'), /class="search-footer"/);
  assert.doesNotMatch(read('experiencias.html'), /class="experience-page-footer"/);
});

test('links do rodapé reutilizam os destinos e os diálogos existentes', () => {
  const html = read('index.html');
  const footerStart = html.indexOf('data-site-footer');
  const footerEnd = html.indexOf('</footer>', footerStart);
  const footer = html.slice(footerStart, footerEnd);

  for (const anchor of ['#inicio', '#acomodacoes', '#avaliacoes', '#localizacao', '#faq', '/como-chegar', '/contato']) {
    assert.match(footer, new RegExp(`href="${anchor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
  }
  assert.doesNotMatch(footer, /Todos os chalés/);
  for (const chalet of ['lima', 'tangerina', 'terra', 'beija-flor', 'bromelia']) {
    assert.match(footer, new RegExp(`class="[^"]*chalet-details-button[^"]*"[^>]*data-chalet="${chalet}"`));
  }
  for (const experience of ['cafe-da-manha', 'fogueira', 'jacuzzi-rustica', 'parque-ubajara']) {
    assert.match(footer, new RegExp(`/experiencias#${experience}`));
  }
  assert.match(footer, /href="\/gastronomia">Restaurante Flor de Laranjeira<\/a>/);
  assert.match(footer, /https:\/\/wa\.me\/5588999279960/);
});

test('todos os rodapés apresentam a jornada completa de experiências', () => {
  const experienceLinks = [
    ['/experiencias#cafe-da-manha', 'Café da manhã'],
    ['/experiencias#fogueira', 'Fogueira ao ar livre'],
    ['/experiencias#jacuzzi-rustica', 'Banheira natural de imersão'],
    ['/gastronomia', 'Restaurante Flor de Laranjeira'],
    ['/experiencias#vicosa-do-ceara', 'Roteiro em Viçosa'],
    ['/experiencias#serra-da-ibiapaba', 'Serra da Ibiapaba'],
    ['/experiencias#parque-ubajara', 'Parque Nacional de Ubajara'],
  ];

  for (const page of ['index.html', 'busca.html', 'experiencias.html', 'contato.html', 'gastronomia.html']) {
    const html = read(page);
    const footerStart = html.indexOf('data-site-footer');
    const footerEnd = html.indexOf('</footer>', footerStart);
    const footer = html.slice(footerStart, footerEnd);

    for (const [href, label] of experienceLinks) {
      assert.match(footer, new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}">${label}<\\/a>`), `${page} deve listar ${label}`);
    }
  }
});

test('o rodapé usa a imagem em tela cheia, sobreposições quentes e composição responsiva', () => {
  const css = read('css/footer.css');

  assert.match(css, /\.site-footer\s*\{[\s\S]*?background:\s*var\(--color-primary-dark\)/);
  assert.match(css, /\.site-footer\s*\{[\s\S]*?margin-top:\s*clamp\(48px,\s*5vw,\s*76px\)/);
  assert.match(css, /\.site-footer-backdrop\s*\{[\s\S]*?object-fit:\s*cover;[\s\S]*?object-position:/);
  assert.match(css, /\.site-footer::before\s*\{[\s\S]*?linear-gradient/);
  assert.doesNotMatch(css, /\.site-footer::before\s*\{[\s\S]*?linear-gradient\(90deg/);
  assert.match(css, /\.site-footer::before\s*\{[\s\S]*?linear-gradient\(rgba\(46,22,15,\.88\),\s*rgba\(46,22,15,\.88\)\)/);
  assert.doesNotMatch(css, /\.site-footer::after\s*\{/);
  assert.match(css, /\.site-footer-grid\s*\{[\s\S]*?display:\s*grid/);
  assert.match(css, /\.site-footer-link::after\s*\{[\s\S]*?transform:\s*scaleX\(0\)/);
  assert.match(css, /\.site-footer-link:hover::after[\s\S]*?transform:\s*scaleX\(1\)/);
  assert.match(css, /@media\s*\(max-width:\s*900px\)/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.site-footer\s*\{[\s\S]*?margin-top:\s*36px/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test('o topo refinado usa a logo oficial, escala reduzida e ritmo compacto', () => {
  const html = read('index.html');
  const css = read('css/footer.css');

  assert.match(html, /<img class="site-footer-logo"[^>]*src="assets\/performance\/logo-quinta-336\.webp"[^>]*alt="Quinta dos Laranjais"[^>]*width="336"[^>]*height="112"/);
  assert.doesNotMatch(html, /<p class="site-footer-brand">Quinta dos Laranjais<\/p>/);
  assert.match(css, /\.site-footer-logo\s*\{[\s\S]*?width:\s*clamp\([^;]+\);[\s\S]*?filter:\s*brightness\(0\) invert\(1\)/);
  assert.match(css, /\.site-footer-lead h2\s*\{[\s\S]*?clamp\(2\.4rem,\s*3\.55vw,\s*3\.65rem\)\/1\.02/);
  assert.match(css, /\.site-footer-inner\s*\{[\s\S]*?padding:\s*clamp\(72px,\s*7vw,\s*96px\)/);
  assert.match(css, /\.site-footer-grid\s*\{[\s\S]*?margin-top:\s*clamp\(46px,\s*4\.5vw,\s*64px\)/);
  assert.match(css, /\.site-footer-backdrop\s*\{[\s\S]*?opacity:\s*1;[\s\S]*?brightness\(2\.8\)/);
});

test('o comportamento do rodapé atualiza o ano e neutraliza links ainda não configurados', () => {
  const html = read('index.html');
  const js = read('js/footer.js');

  assert.match(html, /css\/footer\.css\?v=/);
  assert.match(html, /js\/footer\.js\?v=/);
  assert.match(js, /new Date\(\)\.getFullYear\(\)/);
  assert.match(js, /\[data-footer-placeholder\]/);
  assert.match(js, /event\.preventDefault\(\)/);
});

test('o rodapé condensa os quatro blocos em acordeões acessíveis apenas no mobile', () => {
  const css = read('css/footer.css');
  const js = read('js/footer.js');

  assert.match(js, /site-footer-accordion-trigger/);
  assert.match(js, /aria-expanded/);
  assert.match(js, /site-footer-accordion-panel/);
  assert.match(js, /matchMedia\('\(max-width: 600px\)'\)/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.site-footer-accordion-trigger/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.site-footer-accordion-panel/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?font:\s*500 1rem\/1\.3/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?width:\s*34px;[\s\S]*?height:\s*34px/);
});
