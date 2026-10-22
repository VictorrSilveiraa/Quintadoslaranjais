const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { nextSlideIndex, accordionState } = require('./faq-model.js');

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
  const faqCss = read('faq.css');

  assert.match(html, /data-faq-carousel/);
  assert.equal((html.match(/src="assets\/performance\/faq-chale-0[1-3]-480\.webp"/g) || []).length, 3);
  assert.equal((html.match(/srcset="[^"]*faq-chale-0[1-3]-960\.webp 960w"/g) || []).length, 3);
  assert.doesNotMatch(html, /assets\/faq\/faq-chale-0[1-3]\.png/);
  assert.equal((html.match(/loading="lazy"/g) || []).length >= 3, true);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /"@type": "FAQPage"/);
  assert.equal((html.match(/"@type": "Question"/g) || []).length, 7);
  assert.match(html, /faq\.css\?v=/);
  assert.match(html, /faq\.js\?v=/);
  assert.match(faqCss, /\.faq-section/);
  assert.match(faqCss, /grid-template-columns:\s*minmax\(0,\s*2fr\)\s+minmax\(0,\s*3fr\)/);
});

test('a FAQ cobre a hero mesmo antes do CSS adiado terminar de carregar', () => {
  const mainCss = read('styles.css');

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
  const faqCss = read('faq.css');

  assert.match(faqCss, /\.faq-trigger\s*\{[\s\S]*?font:\s*400 18px\/1\.4 var\(--font-body\)/);
  assert.match(faqCss, /\.faq-carousel\s*\{[\s\S]*?aspect-ratio:\s*4\s*\/\s*3/);
  assert.match(html, /class="faq-title-reveal">TEM ALGUMA DÚVIDA\?</);
  assert.match(html, /<path d="M12 4v16M7 9l5-5 5 5"/);
  assert.match(faqCss, /\.faq-is-enhanced \.faq-carousel\s*\{[\s\S]*?clip-path:\s*inset\(0 100% 0 0\)/);
  assert.match(faqCss, /\.faq-is-enhanced\.is-revealed \.faq-carousel\s*\{[\s\S]*?clip-path:\s*inset\(0 0 0 0\)/);
  assert.match(faqCss, /\.faq-is-enhanced\.is-revealed \.faq-item\s*\{[\s\S]*?transition-delay:\s*calc\(150ms \+ var\(--faq-delay/);
  assert.match(faqCss, /\.faq-is-enhanced \.faq-item::after\s*\{[\s\S]*?transform:\s*scaleX\(0\)/);
  assert.match(faqCss, /\.faq-is-enhanced\.is-revealed \.faq-item::after\s*\{[\s\S]*?transform:\s*scaleX\(1\)/);
  assert.match(read('faq.js'), /threshold:\s*\.2/);
  assert.match(read('faq.js'), /function resetReveal\(\)[\s\S]*?section\.classList\.remove\('is-revealed'\)/);
  assert.match(read('faq.js'), /if \(isInView\) reveal\(\);[\s\S]*?else resetReveal\(\);/);
});

test('a FAQ conclui a entrada e a troca de fotos sem alongar a espera', () => {
  const css = read('faq.css');
  const js = read('faq.js');
  const html = read('index.html');
  assert.match(css, /\.faq-slide\s*\{[^}]*transition:\s*transform 650ms/s);
  assert.match(css, /\.faq-is-enhanced\.is-revealed \.faq-carousel\s*\{[^}]*clip-path 650ms/s);
  assert.match(js, /}, 650\);/);
  assert.match(js, /reduceMotion\.matches \? 0 : 700/);
  assert.match(html, /--faq-delay: 240ms/);
  assert.doesNotMatch(html, /--faq-delay: 600ms/);
});

test('a primeira pergunta começa alinhada à imagem e as divisórias têm presença', () => {
  const faqCss = read('faq.css');

  assert.match(faqCss, /\.faq-list\s*\{\s*border-top:\s*0/);
  assert.match(faqCss, /\.faq-item\s*\{[\s\S]*?border-bottom:\s*1px solid rgba\(77,53,40,\.2\)/);
  assert.match(faqCss, /\.faq-item:first-child \.faq-trigger\s*\{[\s\S]*?min-height:\s*56px;[\s\S]*?align-items:\s*flex-start;[\s\S]*?padding:\s*0 0 6px/);
  assert.match(faqCss, /\.faq-item:first-child \.faq-trigger-icon\s*\{\s*margin-top:\s*-10px/);
});

test('a FAQ recebe tipografia, respostas mais amplas e controles compactos somente no mobile', () => {
  const faqCss = read('faq.css');
  const mobile = faqCss.slice(faqCss.indexOf('@media (max-width: 767px)'));

  assert.match(mobile, /\.faq-section\s*\{[\s\S]*?padding-inline:\s*18px;/);
  assert.match(mobile, /\.faq-trigger\s*\{[\s\S]*?min-height:\s*64px;[\s\S]*?gap:\s*16px;[\s\S]*?font-size:\s*1rem;/);
  assert.match(mobile, /\.faq-trigger-icon\s*\{[\s\S]*?flex-basis:\s*38px;[\s\S]*?width:\s*38px;[\s\S]*?height:\s*38px;/);
  assert.match(mobile, /\.faq-answer p\s*\{[\s\S]*?max-width:\s*none;[\s\S]*?padding-right:\s*0;[\s\S]*?font-size:\s*\.9375rem;/);
  assert.match(mobile, /\.faq-trigger-icon svg\s*\{[\s\S]*?width:\s*17px;[\s\S]*?height:\s*17px;/);
});
