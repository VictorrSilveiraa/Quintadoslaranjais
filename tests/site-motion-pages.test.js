// Movimento das outras páginas (D033): Experiências, Gastronomia e Contato usam o mesmo sistema da home
// (home-motion.js/.css), com a coreografia de cada seção marcada no HTML.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(file, 'utf8');
const pages = {
  'experiencias.html': read('experiencias.html'),
  'gastronomia.html': read('gastronomia.html'),
  'contato.html': read('contato.html'),
};
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Elementos com data-motion que estão dentro de outro elemento com data-motion. */
function nestedMotion(html) {
  const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  const stack = [];
  const nested = [];
  for (const match of body.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b([^>]*?)(\/?)>/g)) {
    const [, closing, rawName, attrs, selfClosing] = match;
    const name = rawName.toLowerCase();
    if (closing) {
      const index = stack.map((entry) => entry.name).lastIndexOf(name);
      if (index !== -1) stack.length = index;
      continue;
    }
    const animated = /\sdata-motion="/.test(attrs);
    if (animated && stack.some((entry) => entry.animated)) nested.push(match[0].slice(0, 90));
    if (!VOID.has(name) && !selfClosing && name !== 'script' && name !== 'style') stack.push({ name, animated });
  }
  return nested;
}

function openTag(html, selector) {
  const start = html.indexOf(selector);
  assert.notEqual(start, -1, `${selector} existe`);
  return html.slice(html.lastIndexOf('<', start), html.indexOf('>', start) + 1);
}

test('as três páginas carregam o movimento do site e nada do sistema antigo', () => {
  for (const [file, html] of Object.entries(pages)) {
    assert.match(html, /<link rel="stylesheet" href="css\/home-motion\.css\?v=20261223-folhas" \/>/, `${file} carrega o CSS`);
    assert.match(html, /<script src="js\/home-motion\.js\?v=20261223-folhas"><\/script>/, `${file} carrega o JS`);
    assert.doesNotMatch(html, /data-reveal|--reveal-delay|is-visible/, `${file} sem reveal antigo`);
  }
  assert.ok(!fs.existsSync('js/experiencias-page.js'), 'o reveal com repetição de Experiências saiu');
  assert.doesNotMatch(read('js/gastronomia-page.js'), /data-reveal|revealObserver|gastronomy-motion/);
  assert.doesNotMatch(read('css/contato.css'), /@keyframes|contact-arrival-delay/);
  assert.doesNotMatch(read('css/experiencias-page.css'), /motion-ready|experience-text-drop/);
  assert.doesNotMatch(read('css/gastronomia.css'), /data-reveal|gastronomy-motion/);
  assert.doesNotMatch(read('css/styles.css'), /scroll-reveal|data-reveal/);
  assert.doesNotMatch(read('css/footer.css'), /scroll-reveal|data-reveal/);
  assert.doesNotMatch(read('js/page-loader.js'), /data-reveal/);
});

test('cada banner se abre em duas folhas sobre a foto parada e o título nasce das máscaras', () => {
  const heroes = {
    'experiencias.html': ['experience-page-hero-media', 'experience-page-title'],
    'gastronomia.html': ['restaurant-hero-media', 'restaurant-title'],
  };
  for (const [file, html] of Object.entries(pages)) {
    assert.match(openTag(html, 'data-site-hero'), /data-motion-scope/, `${file}: a hero define o relógio`);
    assert.equal((html.match(/data-motion="photo"/g) || []).length, 0, `${file}: a foto do banner fica parada`);
    assert.equal((html.match(/<span class="m-leaves" data-motion="leaves" aria-hidden="true"><\/span>/g) || []).length, 1, `${file}: um par de folhas`);
  }
  for (const [file, [media, title]] of Object.entries(heroes)) {
    assert.match(pages[file], new RegExp(`<picture class="${media}">`));
    assert.match(pages[file], new RegExp(`id="${title}" data-motion="lines" data-motion-delay="\\d+"`));
  }
  // Contato: as folhas se abrem e o painel sobe inteiro, com o conteúdo em onda dentro dele.
  assert.match(pages['contato.html'], /<picture class="contact-hero-media">/);
  assert.match(pages['contato.html'], /<article class="contact-panel" data-motion="rise" data-motion-delay="\d+">/);
  const css = read('css/home-motion.css');
  assert.match(css, /html\.home-motion \.contact-panel\[data-motion="rise"\]:not\(\[data-motion-state\]\)/);
  assert.match(css, /html\.home-motion \[data-site-hero\] \[data-motion="lines"\]/);
});

test('folhas do banner: tempos da referência, páginas geradas, abertura que se dissolve e movimento reduzido', () => {
  const css = read('css/home-motion.css');
  assert.match(css, /\.m-leaves\[data-motion-state="in"\]::before \{ transform: translateY\(-100%\); \}/);
  assert.match(css, /\.m-leaves\[data-motion-state="in"\]::after \{ transform: translateY\(100%\); \}/);
  assert.match(css, /transition: transform 1400ms var\(--m-ease-in-out\) 250ms/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*html\.home-motion \.m-leaves[^{]*\{ display: none; \}/);
  const motion = require('../js/home-motion.js');
  // O título (declarado em 400 ms) nasce 900 ms depois de as folhas começarem a se mover (250 ms).
  assert.equal(400 + motion.LEAVES_LEAD - 250, 900);
  assert.deepEqual([0, 1, 2, 30].map(motion.wordDelay), [0, 60, 120, 600]);
  assert.match(read('js/page-loader.js'), /\[data-intro="exiting"\]:has\(\.m-leaves\) \.page-loader\{transform:none;opacity:0/);
  for (const file of ['chales.html', 'chales/laranja-lima.html', 'como-chegar.html', 'reservas.html', 'guia.html', 'politica-de-privacidade.html', 'termos-de-uso.html']) {
    assert.match(read(file), /data-motion="leaves"/, file);
  }
  assert.doesNotMatch(read('index.html'), /m-leaves/, 'a home mantém a própria entrada');
});

test('coreografia por seção: cada seção tem o próprio relógio e o título entra linha a linha', () => {
  const experiences = pages['experiencias.html'];
  for (const id of ['cafe-da-manha', 'fogueira', 'jacuzzi-rustica', 'vicosa-do-ceara', 'serra-da-ibiapaba']) {
    assert.match(openTag(experiences, `id="${id}"`), /data-motion-scope/, `${id} define o relógio`);
  }
  for (const id of ['cafe-title', 'fogueira-title', 'jacuzzi-title', 'vicosa-route-title', 'serra-route-title', 'experience-cta-title']) {
    assert.match(experiences, new RegExp(`id="${id}" data-motion="lines"`), `${id} entra linha a linha`);
  }
  // Cada parada do roteiro é uma cena: a foto abre e depois local, nome e texto.
  const stops = [...experiences.matchAll(/<li class="(?:local-route-stop|day-trip)[^"]*"[^>]*>/g)].map((match) => match[0]);
  assert.equal(stops.length, 7);
  stops.forEach((stop) => assert.match(stop, /data-motion-scope/));
  assert.equal((experiences.match(/<h3 data-motion="lines" data-motion-delay="300">/g) || []).length, 7);

  const gastronomy = pages['gastronomia.html'];
  for (const name of ['restaurant-intro', 'restaurant-atmosphere', 'restaurant-menu', 'restaurant-reservations', 'restaurant-closing']) {
    assert.match(openTag(gastronomy, `<section class="${name}`), /data-motion-scope/, `${name} define o relógio`);
  }
  for (const id of ['restaurant-intro-title', 'atmosphere-title', 'menu-title', 'reservations-title', 'closing-title']) {
    if (id === 'reservations-title') continue; // dentro do painel, que sobe inteiro
    assert.match(gastronomy, new RegExp(`id="${id}" data-motion="lines"`), `${id} entra linha a linha`);
  }
  assert.match(gastronomy, /<div class="restaurant-reservations-panel" data-motion="rise"/);
  assert.equal((gastronomy.match(/class="restaurant-(?:atmosphere-\w+|dish[^"]*)" data-motion="image"/g) || []).length, 6);
});

test('uma entrada por contêiner e atrasos curtos, em onda dentro de cada seção', () => {
  for (const [file, html] of Object.entries(pages)) {
    assert.deepEqual(nestedMotion(html), [], `${file}: nenhum elemento animado dentro de outro`);
    const delays = [...html.matchAll(/data-motion-delay="(\d+)"/g)].map((match) => Number(match[1]));
    assert.ok(Math.max(...delays) <= 1000, `${file}: nenhum atraso passa de 1 s`);
  }
  const index = read('index.html');
  assert.deepEqual(nestedMotion(index), [], 'a home continua sem aninhamento');
  // As fotos em onda da gastronomia têm intervalos decrescentes.
  const atmosphere = [...pages['gastronomia.html'].matchAll(/restaurant-atmosphere-\w+" data-motion="image" data-motion-delay="(\d+)"/g)].map((m) => Number(m[1]));
  assert.ok(atmosphere[2] - atmosphere[1] < atmosphere[1] - atmosphere[0]);
});

test('cortinas e sobrelinhas terminam num recorte que o navegador interpola (não saltam)', () => {
  // De inset(...) para "none" não há interpolação: a cortina aparecia de uma vez. O estado "in" fixa inset(0).
  const css = read('css/home-motion.css');
  assert.match(css, /\[data-motion="wipe"\]\[data-motion-state="in"\] \{ clip-path: inset\(0\);/);
  assert.match(css, /:is\(\[data-motion="image"\], \[data-motion="image-x"\], \[data-motion="window"\]\)\[data-motion-state="in"\] > \* \{ clip-path: inset\(0\); \}/);
  // Foto direto na moldura: cortina e assentamento na mesma transição, um não apaga o outro.
  assert.match(css, /\[data-motion-state="in"\] > img \{\s*transition: clip-path 1000ms var\(--m-ease-in-out\), transform var\(--m-settle\) var\(--m-ease-out\);/);
});

test('o rodapé das três páginas entra como o da home', () => {
  for (const [file, html] of Object.entries(pages)) {
    const footer = html.slice(html.indexOf('<footer class="site-footer"'), html.indexOf('</footer>'));
    assert.match(footer, /data-site-footer data-motion-scope>/, file);
    assert.match(footer, /<img class="site-footer-logo" data-motion="soft"/, file);
    assert.match(footer, /id="site-footer-title" data-motion="lines" data-motion-delay="90"/, file);
    const columns = [...footer.matchAll(/class="site-footer-column[^"]*" data-motion="fade" data-motion-delay="(\d+)"/g)].map((m) => Number(m[1]));
    assert.deepEqual(columns, [0, 80, 140, 190], file);
    assert.match(footer, /<div class="site-footer-meta" data-motion="fade">/, file);
  }
});

test('títulos, textos e fotos animados não brigam com o layout da página', () => {
  // As máscaras das palavras são <span>: regras "h2 span" de página quebrariam cada palavra numa linha.
  assert.doesNotMatch(read('css/experiencias-page.css'), /\.fire-story-content h2 span/);
  assert.match(read('css/experiencias-page.css'), /\.fire-story-content h2 > span \{ display: block; white-space: nowrap; \}/);
  // No celular esses blocos viram display: contents (sem caixa): a entrada fica nos parágrafos.
  for (const cls of ['breakfast-text', 'fire-story-text', 'jacuzzi-text']) {
    assert.match(pages['experiencias.html'], new RegExp(`<div class="${cls}">`), `${cls} sem entrada própria`);
  }
  // A cortina recorta o <picture>: ele precisa ser um bloco do tamanho da moldura, não uma linha de 19px.
  assert.match(read('css/gastronomia.css'), /\.restaurant-intro-photo picture \{ display: block; width: 100%; height: 100%; \}/);
  // A moldura não mostra o fundo cinza de espera enquanto a foto está escondida, e a cortina espera a foto.
  assert.match(read('css/home-motion.css'), /:not\(\[data-motion-state="done"\]\) \{ background-color: transparent; \}/);
  const motion = require('../js/home-motion.js');
  assert.deepEqual([...motion.PHOTO_KINDS], ['image', 'image-x', 'window', 'photo', 'leaves']);
  assert.ok(motion.PHOTO_WAIT <= 1200);
});
