const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { nextSlideIndex, accordionState } = require('../js/faq-model.js');

const read = (file) => fs.readFileSync(file, 'utf8');

test('a home inclui uma FAQ acessível depois da localização', () => {
  const html = read('index.html');
  const location = html.indexOf('data-location-section');
  const faq = html.indexOf('data-faq-section');

  assert.ok(location >= 0);
  assert.ok(faq > location);
  assert.match(html, /<section class="faq-section" id="faq"[^>]*data-faq-section/);
  assert.match(html, /TEM ALGUMA DÚVIDA\?/);
  assert.match(html, /nós temos a resposta/);
  const faqMarkup = html.slice(faq, html.indexOf('</section>', faq) + '</section>'.length);
  assert.equal((faqMarkup.match(/data-faq-item/g) || []).length, 7);
  assert.equal((faqMarkup.match(/data-faq-trigger/g) || []).length, 7);
  assert.equal((faqMarkup.match(/data-faq-answer/g) || []).length, 7);
  assert.equal((faqMarkup.match(/aria-expanded="false"/g) || []).length, 7);
  assert.equal((faqMarkup.match(/role="region"/g) || []).length, 7);
  assert.match(html, /https:\/\/wa\.me\/5588999279960/);
});

test('a FAQ inclui carrossel, assets com dimensões e dados estruturados', () => {
  const html = read('index.html');
  const faqCss = read('css/faq.css');

  assert.match(html, /data-faq-carousel/);
  assert.equal((html.match(/src="assets\/performance\/faq-chale-0[1-3]-480\.webp"/g) || []).length, 3);
  assert.equal((html.match(/srcset="[^"]*faq-chale-0[1-3]-960\.webp 960w"/g) || []).length, 3);
  assert.doesNotMatch(html, /assets\/faq\/faq-chale-0[1-3]\.png/);
  assert.equal((html.match(/loading="lazy"/g) || []).length >= 3, true);
  // Desde 2026-12-19 o FAQPage fica só em /perguntas-frequentes (sem marcação duplicada); a home leva até lá.
  assert.doesNotMatch(html, /"@type": "FAQPage"/);
  assert.doesNotMatch(html, /class="faq-more"/, "a home não tem botão para a página de perguntas (ela existe só como conteúdo para buscadores e IAs)");
  const faqPage = read("perguntas-frequentes.html");
  assert.match(faqPage, /"@type": "FAQPage"/);
  assert.ok((faqPage.match(/"@type": "Question"/g) || []).length >= 7);
  assert.match(html, /css\/faq\.css\?v=/);
  assert.match(html, /js\/faq\.js\?v=/);
  assert.match(faqCss, /\.faq-section/);
  assert.match(faqCss, /grid-template-columns:\s*minmax\(0,\s*2fr\)\s+minmax\(0,\s*3fr\)/);
});

test('a FAQ cobre a hero mesmo antes do CSS adiado terminar de carregar', () => {
  const mainCss = read('css/styles.css');

  assert.match(mainCss, /\.faq-section\s*\{[^}]*position:\s*relative[^}]*z-index:\s*10[^}]*background:\s*var\(--color-surface\)/s);
});

test('o modelo da FAQ mantém um único item aberto e cicla o carrossel', () => {
  assert.deepEqual(accordionState(7), [false, false, false, false, false, false, false]);
  assert.deepEqual(accordionState(7, 3), [false, false, false, true, false, false, false]);
  assert.deepEqual(accordionState(7, 7), [false, false, false, false, false, false, false]);
  assert.equal(nextSlideIndex(0, 3), 1);
  assert.equal(nextSlideIndex(2, 3), 0);
  assert.equal(nextSlideIndex(0, 0), 0);
});

test('a composição da FAQ segue a tipografia, imagem e movimentos editoriais', () => {
  const html = read('index.html');
  const faqCss = read('css/faq.css');
  const motionCss = read('css/home-motion.css');

  assert.match(faqCss, /\.faq-trigger\s*\{[\s\S]*?font:\s*400 18px\/1\.4 var\(--font-body\)/);
  assert.match(faqCss, /\.faq-carousel\s*\{[\s\S]*?aspect-ratio:\s*4\s*\/\s*3/);
  assert.match(html, /<p class="faq-eyebrow" data-motion="wipe">TEM ALGUMA DÚVIDA\?<\/p>/);
  assert.match(html, /<h2 id="faq-title" data-motion="lines"[^>]*>nós temos a resposta<\/h2>/);
  assert.match(html, /<path d="M12 4v16M7 9l5-5 5 5"/);
  // A foto abre da esquerda para a direita; cada pergunta desenha o próprio filete e aparece.
  assert.match(html, /<div class="faq-carousel" data-motion="image-x"/);
  assert.match(motionCss, /\[data-motion="image-x"\]:not\(\[data-motion-state\]\) > \* \{ clip-path: inset\(0 100% 0 0\)/);
  assert.equal((html.match(/<article class="faq-item" data-faq-item data-motion="rule"/g) || []).length, 7);
  assert.match(motionCss, /\.faq-item\[data-motion="rule"\]:not\(\[data-motion-state\]\)::after \{ transform: scaleX\(0\)/);
  assert.match(read('js/faq.js'), /threshold:\s*\.2/);
  // A entrada não se repete: sair da seção só pausa a troca automática de fotos.
  assert.doesNotMatch(read('js/faq.js'), /resetReveal|is-revealed|faq-is-enhanced/);
  assert.doesNotMatch(faqCss, /faq-is-enhanced|faq-title-reveal/);
});

test('a FAQ conclui a entrada e a troca de fotos sem alongar a espera', () => {
  const css = read('css/faq.css');
  const js = read('js/faq.js');
  const html = read('index.html');
  assert.match(css, /\.faq-slide\s*\{[^}]*transition:\s*transform 650ms/s);
  assert.match(js, /}, 650\);/);
  // A primeira troca espera a cortina de entrada (1,0 s + atraso) e nunca mais.
  assert.match(js, /reduceMotion\.matches \? 0 : 1600/);
  const delays = [...html.matchAll(/data-faq-item data-motion="rule" data-motion-delay="(\d+)"/g)].map((match) => Number(match[1]));
  assert.deepEqual(delays, [180, 240, 290, 330, 360, 380, 400]);
  assert.ok(Math.max(...delays) <= 400, 'a última pergunta começa em até 400 ms');
});

test('a primeira pergunta começa alinhada à imagem e as divisórias têm presença', () => {
  const faqCss = read('css/faq.css');

  assert.match(faqCss, /\.faq-list\s*\{\s*border-top:\s*0/);
  assert.match(faqCss, /\.faq-item\s*\{[\s\S]*?border-bottom:\s*1px solid rgba\(77,53,40,\.2\)/);
  assert.match(faqCss, /\.faq-item:first-child \.faq-trigger\s*\{[\s\S]*?min-height:\s*56px;[\s\S]*?align-items:\s*flex-start;[\s\S]*?padding:\s*0 0 6px/);
  assert.match(faqCss, /\.faq-item:first-child \.faq-trigger-icon\s*\{\s*margin-top:\s*-10px/);
});

test('a FAQ recebe tipografia, respostas mais amplas e controles compactos somente no mobile', () => {
  const faqCss = read('css/faq.css');
  const mobile = faqCss.slice(faqCss.indexOf('@media (max-width: 767px)'));

  assert.match(mobile, /\.faq-section\s*\{[\s\S]*?padding-inline:\s*18px;/);
  assert.match(mobile, /\.faq-trigger\s*\{[\s\S]*?min-height:\s*64px;[\s\S]*?gap:\s*16px;[\s\S]*?font-size:\s*1rem;/);
  assert.match(mobile, /\.faq-trigger-icon\s*\{[\s\S]*?flex-basis:\s*38px;[\s\S]*?width:\s*38px;[\s\S]*?height:\s*38px;/);
  assert.match(mobile, /\.faq-answer p\s*\{[\s\S]*?max-width:\s*none;[\s\S]*?padding-right:\s*0;[\s\S]*?font-size:\s*\.9375rem;/);
  assert.match(mobile, /\.faq-trigger-icon svg\s*\{[\s\S]*?width:\s*17px;[\s\S]*?height:\s*17px;/);
});
