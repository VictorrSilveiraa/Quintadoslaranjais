const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const motion = require('../js/home-motion.js');
const html = fs.readFileSync('./index.html', 'utf8');
const css = fs.readFileSync('./css/home-motion.css', 'utf8');
const js = fs.readFileSync('./js/home-motion.js', 'utf8');
const script = fs.readFileSync('./js/script.js', 'utf8');
const styles = fs.readFileSync('./css/styles.css', 'utf8');

test('linhas de um título entram em onda, com intervalos decrescentes', () => {
  const steps = [0, 1, 2, 3, 4].map(motion.lineDelay);
  assert.deepEqual(steps, [0, 110, 200, 270, 330]);
  const gaps = steps.slice(1).map((value, index) => value - steps[index]);
  gaps.slice(1).forEach((gap, index) => assert.ok(gap < gaps[index], 'cada intervalo é menor que o anterior'));
  assert.ok(motion.lineDelay(6) > motion.lineDelay(4));
});

test('palavras com o mesmo topo formam a mesma linha', () => {
  assert.deepEqual(motion.groupLines([10, 10, 11, 80, 80, 150]), [0, 0, 0, 1, 1, 2]);
  assert.deepEqual(motion.groupLines([]), []);
});

test('quem entra junto segue a coreografia; quem chega depois, sozinho, entra na hora', () => {
  // A seção começou agora: o título (220 ms) espera a foto (0 ms) como previsto.
  assert.equal(motion.revealDelay({ declared: 220, now: 1000, scopeOrigin: 1000, batchMin: 0 }), 220);
  // O título chegou 100 ms depois da foto: só espera o que falta da coreografia.
  assert.equal(motion.revealDelay({ declared: 220, now: 1100, scopeOrigin: 1000, batchMin: 220 }), 120);
  // Chegou muito depois (rolagem lenta no celular): entra na hora.
  assert.equal(motion.revealDelay({ declared: 220, now: 5000, scopeOrigin: 1000, batchMin: 220 }), 0);
  // Segunda fileira de cards que entra junto mantém a ordem entre si.
  assert.equal(motion.revealDelay({ declared: 390, now: 5000, scopeOrigin: 1000, batchMin: 320 }), 70);
  // Nada espera mais que o teto.
  assert.equal(motion.revealDelay({ declared: 5000, now: 0, scopeOrigin: 0, batchMin: 0 }), motion.MAX_DELAY);
});

test('o que já passou aparece pronto; sem abertura, o que está na tela também', () => {
  assert.equal(motion.initialState({ top: -900, bottom: -10, viewportHeight: 800, introSkipped: false }), 'done');
  assert.equal(motion.initialState({ top: 200, bottom: 700, viewportHeight: 800, introSkipped: false }), 'pending');
  assert.equal(motion.initialState({ top: 200, bottom: 700, viewportHeight: 800, introSkipped: true }), 'done');
  assert.equal(motion.initialState({ top: 1200, bottom: 1700, viewportHeight: 800, introSkipped: true }), 'pending');
});

test('anima uma vez só: deixa de observar ao entrar e nunca volta a esconder', () => {
  assert.match(js, /release\(entry\.target\)/);
  assert.match(js, /observer\.unobserve\(target\)/);
  assert.match(js, /if \(!waiting\.size\) observer\.disconnect\(\)/);
  // O que ficou para trás sem ser visto aparece pronto (salto para âncora).
  assert.match(js, /function settlePassed\(\)[\s\S]*?getBoundingClientRect\(\)\.bottom <= 0/);
  assert.doesNotMatch(js, /removeAttribute\('data-motion-state'\)|delete [^;]*motionState/);
  assert.doesNotMatch(js, /addEventListener\('scroll'/);
  // Um observador para as entradas e outro só para baixar as fotos com folga.
  assert.equal((js.match(/new root\.IntersectionObserver/g) || []).length, 2);
});

test('foto nenhuma anima vazia: baixa antes de chegar e a seção espera junta pela foto decodificada', () => {
  // A cortina recorta a moldura inteira; o "lazy" do navegador não baixaria a foto escondida.
  assert.match(js, /if \(img\.loading === 'lazy'\) img\.loading = 'eager'/);
  assert.match(js, /img\.decode\(\)/);
  assert.match(js, /rootMargin: WARM_MARGIN/);
  assert.match(motion.WARM_MARGIN, /^\d+% 0px \d+% 0px$/);
  assert.ok(Number(motion.WARM_MARGIN.split(' ')[2].replace('%', '')) >= 150, 'baixa com pelo menos 1,5 tela de folga');
  // A espera junta é curta; depois o texto entra e a foto abre sozinha quando chegar.
  assert.ok(motion.PHOTO_WAIT > 0 && motion.PHOTO_WAIT <= 1000);
  assert.ok(motion.PHOTO_GIVE_UP >= 5000);
  ['image', 'image-x', 'window', 'photo'].forEach((kind) => assert.ok(motion.PHOTO_KINDS.includes(kind)));
  assert.match(js, /warmAhead\(\);\s*\n\s*let started = false;/);
  // A foto de abertura da home é pedida já no <head>.
  const head = html.slice(0, html.indexOf('</head>'));
  assert.match(head, /rel="preload" as="image"[^>]+hero-mobile-828\.avif[^>]+media="\(max-width: 600px\)"/);
  assert.match(head, /rel="preload" as="image"[^>]+hero-desktop-1672\.webp[^>]+media="\(min-width: 601px\)"/);
});

test('a entrada espera a cortina da abertura subir', () => {
  assert.match(js, /attributeFilter: \['data-intro'\]/);
  assert.match(js, /requestAnimationFrame\(\(\) => root\.requestAnimationFrame\(start\)\)/);
  assert.match(js, /setTimeout\(\(\) => \{ watcher\.disconnect\(\); begin\(true\); \}, 6500\)/);
});

test('cada seção da home tem a própria coreografia e nenhum resquício do sistema antigo', () => {
  assert.doesNotMatch(html, /data-reveal|data-chalet-arrival|class="[^"]*\breveal\b|chalet-arrival\.js/);
  for (const selector of ['class="hero"', 'class="highlights"', 'class="about-quinta"', 'class="chalets"', 'class="experiences"', 'class="restaurant-home"', 'class="rv-reviews"', 'class="loc-section"', 'class="faq-section"', 'class="site-footer"']) {
    const open = html.slice(html.indexOf(selector), html.indexOf('>', html.indexOf(selector)));
    assert.match(open, /data-motion-scope/, `${selector} define o relógio da própria coreografia`);
  }
  // O <h1> da hero reúne a sobrelinha (termo de busca) e a frase de abertura; a frase entra linha a linha.
  assert.match(html, /<h1 id="hero-title" class="hero-heading">\s*<span class="eyebrow hero-kicker" data-motion="wipe"[^>]*>Pousada em Viçosa do Ceará/);
  assert.match(html, /<span class="hero-display" data-motion="lines"/);
  for (const id of ['sobre-title', 'chalets-title', 'experiences-title', 'restaurant-home-title', 'rv-reviews-title', 'loc-title', 'faq-title', 'site-footer-title']) {
    assert.match(html, new RegExp(`id="${id}"[^>]*data-motion="lines"`), `${id} entra linha a linha`);
  }
  assert.match(html, /<picture class="hero-media" aria-hidden="true" data-motion="photo">/);
  assert.equal((html.match(/data-motion="rise" data-motion-delay="\d+"/g) || []).length, 5);
});

test('uma entrada por contêiner: nenhum elemento animado dentro de outro', () => {
  const opens = [...html.matchAll(/<(\w+)\b[^>]*\sdata-motion="[^"]+"[^>]*>/g)];
  assert.ok(opens.length > 50);
  // Cada painel de experiência é uma moldura de foto (cortina); o conteúdo dele vem junto, sem animação própria.
  const experiences = html.slice(html.indexOf('<section class="experiences"'), html.indexOf('</section>', html.indexOf('<section class="experiences"')));
  const items = [...experiences.matchAll(/<li class="experience-item"[\s\S]*?<\/li>/g)].map(([item]) => item);
  assert.equal(items.length, 4);
  items.forEach((item) => assert.equal((item.match(/data-motion=/g) || []).length, 1));
  // Os cards dos chalés não têm filhos animados.
  const card = html.slice(html.indexOf('<article class="chalet-card"'), html.indexOf('</article>', html.indexOf('<article class="chalet-card"')));
  assert.equal((card.match(/data-motion=/g) || []).length, 1);
});

test('atrasos curtos e decrescentes; a barra de reserva não ganha entrada', () => {
  const delays = [...html.matchAll(/data-motion-delay="(\d+)"/g)].map((match) => Number(match[1]));
  assert.ok(Math.max(...delays) <= 1000);
  const cards = [...html.matchAll(/data-motion="rise" data-motion-delay="(\d+)"/g)].map((match) => Number(match[1])).slice(0, 5);
  const gaps = cards.slice(1).map((value, index) => value - cards[index]);
  gaps.slice(1).forEach((gap, index) => assert.ok(gap < gaps[index]));
  assert.doesNotMatch(html, /data-booking-form[^>]*data-motion|booking-dock[^>]*data-motion/);
});

test('só transform, opacity e clip-path animam, sempre com movimento reduzido', () => {
  const transitions = [...css.matchAll(/transition:\s*([^;]+);/g)].map((match) => match[1]);
  assert.ok(transitions.length > 10);
  transitions.forEach((value) => {
    value.split(/,(?![^(]*\))/).forEach((part) => {
      const property = part.trim().split(/\s+/)[0];
      assert.ok(['transform', 'opacity', 'clip-path', 'none'].includes(property), `propriedade animada inesperada: ${property}`);
    });
  });
  assert.doesNotMatch(css, /will-change|transition:\s*all/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transform: none !important;[\s\S]*clip-path: none !important;[\s\S]*transition: opacity 300ms ease-out !important/);
  assert.match(css, /--m-ease-out: cubic-bezier\(\.23, 1, \.32, 1\)/);
  assert.match(css, /--m-ease-in-out: cubic-bezier\(\.77, 0, \.175, 1\)/);
});

test('estados escondidos só existem com JavaScript e o movimento pronto perde as transições', () => {
  const hidden = css.split('\n').filter((line) => /:not\(\[data-motion-state\]\)/.test(line) && !/^\s*html\.home-motion/.test(line) && !/^\s*@/.test(line));
  assert.deepEqual(hidden, []);
  assert.doesNotMatch(css, /data-motion-state="done"\][^{]*\{[^}]*transition/);
});

test('o código antigo de entrada da home saiu do script e do CSS principal', () => {
  assert.doesNotMatch(script, /revealObserver|chaletArrival|factsObserver|scroll-reveal/);
  assert.doesNotMatch(styles, /chalet-motion|about-facts-reveal|@keyframes rise-in|chalet-settle/);
  assert.ok(!fs.existsSync('./chalet-arrival.js') && !fs.existsSync('js/chalet-arrival.js'));
  assert.match(html, /<link rel="stylesheet" href="css\/home-motion\.css\?v=20261218-about-static" \/>/);
  assert.match(html, /<script src="js\/home-motion\.js\?v=20261218-probe-picture"><\/script>\s*<script src="js\/script\.js/);
  for (const file of ['css/home-motion.css', 'js/home-motion.js']) assert.equal(require('../serve-lan.cjs').isPublicPath(file), true);
});
