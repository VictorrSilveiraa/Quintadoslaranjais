/*
 * Abertura "a flor de laranjeira desabrocha" (2026-12-18) — mesma lógica da abertura da Casa PraiaMar,
 * com a marca e a identidade da Quinta:
 *
 *   1. a cortina marrom é pintada já no primeiro frame (este arquivo roda no <head>, síncrono);
 *   2. o ramo da logo se desenha, a flor desabrocha pétala a pétala e o nome "Quinta dos Laranjais"
 *      se escreve da esquerda para a direita, com uma linha de progresso embaixo;
 *   3. a cortina sobe quando a foto principal da página está decodificada E o tempo mínimo passou
 *      (contado desde o início da navegação), nunca depois do teto MAX — a página não fica refém da foto;
 *   4. ao clicar num link para outra página do site, a cortina sobe de baixo, cobre a página e só então
 *      navega: a página seguinte já abre coberta e repete a abertura, sem corte;
 *   5. voltar/avançar do navegador (e a chegada da busca, que tem a própria transição) pula a abertura;
 *   6. failsafe: a cortina some sozinha aos 6 s mesmo se algo falhar.
 *
 * Estados em html[data-intro]: (ausente) abrindo · "exiting" saindo · "done" fora · "leaving" cobrindo para sair.
 * Enquanto a abertura está na tela, as animações do <body> ficam pausadas e as revelações seguradas,
 * para que a entrada da página aconteça junto com a subida da cortina.
 */
(function attachPageLoader(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) root.PageLoader = api;
})(typeof window !== 'undefined' ? window : globalThis, (root) => {
  'use strict';

  /** Tempo mínimo na tela (desde o início da navegação), teto, saída e cobertura ao trocar de página. */
  const TIMING = Object.freeze({ min: 1900, max: 2800, exit: 950, cover: 560, stuck: 8000 });
  const REDUCED = Object.freeze({ min: 400, max: 1200, exit: 320, cover: 200, stuck: 8000 });
  const DONE_EVENT = 'quinta:intro-done';
  const SEARCH_LOADING_KEY = 'quinta-search-loading-start';
  // Caminho a partir da raiz no servidor (vale para /chales/<slug> e /guia/<slug>); relativo em file://.
  const WORDMARK_SRC = `${typeof location !== 'undefined' && location.protocol === 'file:' ? '' : '/'}assets/brand/loader-wordmark.webp?v=20261218-loader`;
  const COLORS = Object.freeze({ curtain: '#2E160F', ink: '#F9F8F6', blossom: '#E39A5B' });

  /** Pétalas medidas na logo original: [ângulo em graus, comprimento]. */
  const PETALS = [[-92, 65], [-10, 71], [53, 70], [110, 66], [180, 60]];

  function timingFor(reducedMotion) {
    return reducedMotion ? REDUCED : TIMING;
  }

  function samePage(a, b) {
    const clean = (pathname) => pathname.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '');
    return clean(a.pathname) === clean(b.pathname) && a.search === b.search;
  }

  /**
   * Para onde um clique leva, se a cortina deve cobrir a saída; senão null.
   * Só páginas do próprio site, mesmo clique simples que o navegador seguiria na mesma aba.
   */
  function destinationFor(anchor, event, here) {
    if (!anchor || !event || event.defaultPrevented) return null;
    if ((event.button || 0) !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
    const target = (anchor.getAttribute('target') || '').trim().toLowerCase();
    if (target && target !== '_self') return null;
    if (anchor.hasAttribute('download') || anchor.hasAttribute('data-no-loader')) return null;
    const href = (anchor.getAttribute('href') || '').trim();
    if (!href || href.startsWith('#')) return null;
    let url;
    try { url = new URL(href, here.href); } catch (_) { return null; }
    if (url.protocol !== 'http:' && url.protocol !== 'https:' && url.protocol !== 'file:') return null;
    if (url.origin !== here.origin) return null;
    if (samePage(url, here)) return null;
    const last = url.pathname.split('/').pop() || '';
    if (last.includes('.') && !/\.html?$/i.test(last)) return null;
    return url;
  }

  /** Pula a abertura no voltar/avançar e na chegada da busca (que já tem a própria transição). */
  function shouldSkipIntro(navigationType, searchLoadingPending) {
    return navigationType === 'back_forward' || Boolean(searchLoadingPending);
  }

  function petalPath(length) {
    const l = length;
    return `M2 0C${(l * 0.28).toFixed(1)} -15 ${(l * 0.72).toFixed(1)} -12 ${l} 0C${(l * 0.72).toFixed(1)} 12 ${(l * 0.28).toFixed(1)} 15 2 0Z`;
  }

  function markup() {
    const petals = PETALS.map(([angle, length], index) => (
      `<g transform="translate(358 255) rotate(${angle})"><path class="pl-petal" style="--i:${index}" d="${petalPath(length)}"/></g>`
    )).join('');
    return `<div class="pl-mark">
  <div class="pl-lockup">
    <svg class="pl-sprig" viewBox="0 0 490 430" focusable="false">
      <g fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">
        <path class="pl-line pl-stem" pathLength="1" d="M15 90C130 92 222 168 262 268C292 338 380 404 472 415"/>
        <path class="pl-line pl-leaf-inner" pathLength="1" d="M15 90C76 98 110 142 130 194C160 264 202 308 262 318"/>
        <path class="pl-line pl-leaf-up" pathLength="1" d="M268 292C260 248 268 206 296 180C332 150 396 108 392 18"/>
        <path class="pl-line pl-leaf-up-edge" pathLength="1" d="M269 186C264 98 318 38 392 18"/>
        ${petals}
      </g>
      <circle class="pl-heart" cx="358" cy="255" r="6.5"/>
    </svg>
    <span class="pl-wordmark"><img src="${WORDMARK_SRC}" alt="" width="960" height="254" decoding="async"></span>
  </div>
  <span class="pl-rule"></span>
</div>`;
  }

  const EASE_OUT = 'cubic-bezier(.23,1,.32,1)';
  const EASE_IN_OUT = 'cubic-bezier(.77,0,.175,1)';

  function css() {
    return `
.page-loader{position:fixed;inset:0;z-index:2147483000;display:none;place-items:center;background:${COLORS.curtain};color:${COLORS.ink};contain:layout paint;animation:pl-failsafe 1ms linear 6s forwards}
html:not([data-intro="done"]) .page-loader{display:grid}
.pl-mark{display:flex;flex-direction:column;align-items:center;will-change:transform,opacity}
.pl-lockup{position:relative;width:clamp(250px,20vw,320px);aspect-ratio:1942/463}
.pl-sprig{position:absolute;left:0;top:0;width:25.23%;height:92.87%;overflow:visible}
.pl-wordmark{position:absolute;left:25.23%;top:17.06%;width:74.77%;height:82.94%;display:block;clip-path:inset(0 100% 0 0);animation:pl-draw 900ms ${EASE_OUT} 1000ms both}
.pl-wordmark img{display:block;width:100%;height:100%}
.pl-line{stroke-dasharray:1;stroke-dashoffset:1;animation:pl-stroke 1000ms ${EASE_IN_OUT} both}
.pl-stem{animation-delay:80ms}
.pl-leaf-inner{animation-duration:820ms;animation-delay:300ms}
.pl-leaf-up{animation-duration:820ms;animation-delay:430ms}
.pl-leaf-up-edge{animation-duration:700ms;animation-delay:620ms}
.pl-petal{transform-box:view-box;transform-origin:0 0;animation:pl-bloom 700ms ${EASE_OUT} both;animation-delay:calc(900ms + var(--i) * 75ms)}
.pl-heart{fill:${COLORS.blossom};stroke:none;transform-box:fill-box;transform-origin:center;animation:pl-pop 520ms ${EASE_OUT} 1420ms both}
.pl-rule{position:relative;display:block;width:clamp(250px,20vw,320px);height:1px;margin-top:clamp(1.5rem,2.4vw,2rem);background:rgb(249 248 246 / .2);overflow:hidden}
.pl-rule::after{content:"";position:absolute;inset:0;background:${COLORS.ink};transform-origin:left center;animation:pl-progress 1820ms linear 80ms both}
html[data-intro="exiting"] .page-loader{pointer-events:none;transform:translateY(-100%);transition:transform 900ms ${EASE_IN_OUT}}
html[data-intro="exiting"] .pl-mark{opacity:0;transform:translateY(-6vh);transition:opacity 450ms ${EASE_OUT},transform 900ms ${EASE_IN_OUT}}
/* Páginas com banner em folhas (D041): a cortina não sobe; dissolve no lugar enquanto as folhas, do mesmo marrom, já abrem. */
@media (prefers-reduced-motion:no-preference){
html[data-intro="exiting"]:has(.m-leaves) .page-loader{transform:none;opacity:0;transition:opacity 700ms cubic-bezier(.45,0,.55,1) 200ms}
html[data-intro="exiting"]:has(.m-leaves) .pl-mark{transform:none;transition:opacity 500ms cubic-bezier(.45,0,.55,1)}
}
html[data-intro="leaving"] .page-loader{animation:pl-cover 560ms ${EASE_IN_OUT} both}
html[data-intro="leaving"] .pl-mark{display:none}
html:not([data-intro]) body *{animation-play-state:paused!important}
@keyframes pl-stroke{to{stroke-dashoffset:0}}
@keyframes pl-draw{to{clip-path:inset(0)}}
@keyframes pl-bloom{from{opacity:0;transform:scale(.15) rotate(-28deg)}to{opacity:1;transform:none}}
@keyframes pl-pop{from{opacity:0;transform:scale(0)}60%{opacity:1;transform:scale(1.35)}to{opacity:1;transform:scale(1)}}
@keyframes pl-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes pl-cover{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes pl-fade-in{from{opacity:0}to{opacity:1}}
@keyframes pl-failsafe{to{visibility:hidden;opacity:0}}
@media (prefers-reduced-motion:reduce){
.pl-line,.pl-petal,.pl-heart,.pl-wordmark,.pl-rule::after{animation:none!important;stroke-dashoffset:0;clip-path:none}
html[data-intro="exiting"] .page-loader{transform:none;opacity:0;transition:opacity 300ms ease-out}
html[data-intro="exiting"] .pl-mark{transform:none}
html[data-intro="leaving"] .page-loader{animation:pl-fade-in 200ms ease-out both}
}`;
  }

  const api = {
    TIMING, REDUCED, DONE_EVENT, PETALS,
    timingFor, destinationFor, shouldSkipIntro, samePage, markup, css,
  };

  if (!root || !root.document) return api;

  const doc = root.document;
  const html = doc.documentElement;
  const reduce = () => Boolean(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  let navigationType = 'navigate';
  try { navigationType = root.performance.getEntriesByType('navigation')[0].type || 'navigate'; } catch (_) {}
  let searchPending = false;
  try { searchPending = Boolean(root.sessionStorage.getItem(SEARCH_LOADING_KEY)); } catch (_) {}

  const style = doc.createElement('style');
  style.id = 'page-loader-style';
  style.textContent = css();
  (doc.head || html).appendChild(style);

  const loader = doc.createElement('div');
  loader.className = 'page-loader';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML = markup();
  // Filho direto do <html>, ainda no <head>: está na tela antes do <body> existir.
  html.appendChild(loader);

  const timers = [];
  let finished = false;

  function setStage(stage) {
    if (stage) html.dataset.intro = stage;
    else delete html.dataset.intro;
  }

  function done() {
    setStage('done');
    root.dispatchEvent(new Event(DONE_EVENT));
  }

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach((timer) => root.clearTimeout(timer));
    setStage('exiting');
    root.setTimeout(done, timingFor(reduce()).exit);
  }

  function heroImage() {
    return doc.querySelector('[data-site-hero] img') || doc.querySelector('main img:not([loading="lazy"])');
  }

  function startIntro() {
    const timing = timingFor(reduce());
    const elapsed = () => root.performance.now();
    const hero = heroImage();
    const heroReady = hero && hero.decode ? hero.decode().catch(() => undefined) : Promise.resolve();
    const minElapsed = new Promise((resolve) => {
      timers.push(root.setTimeout(resolve, Math.max(0, timing.min - elapsed())));
    });
    Promise.all([heroReady, minElapsed]).then(finish);
    timers.push(root.setTimeout(finish, Math.max(0, timing.max - elapsed())));
  }

  if (shouldSkipIntro(navigationType, searchPending)) {
    finished = true;
    setStage('done');
  } else if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', startIntro, { once: true });
  } else {
    startIntro();
  }

  // Enquanto a cortina cobre a tela, a rolagem não acontece por baixo dela.
  const blockWhileCovered = (event) => { if (html.dataset.intro !== 'done') event.preventDefault(); };
  loader.addEventListener('wheel', blockWhileCovered, { passive: false });
  loader.addEventListener('touchmove', blockWhileCovered, { passive: false });
  root.addEventListener('keydown', (event) => {
    if (html.dataset.intro === 'done' || html.dataset.intro === 'exiting') return;
    if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) event.preventDefault();
  });

  // Saída para outra página: a cortina sobe de baixo, cobre tudo e então navega.
  let leaving = false;
  let stuckTimer = 0;
  doc.addEventListener('click', (event) => {
    if (leaving) return;
    const anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    const url = destinationFor(anchor, event, root.location);
    if (!url) return;
    event.preventDefault();
    leaving = true;
    finished = true;
    timers.forEach((timer) => root.clearTimeout(timer));
    setStage('leaving');
    const timing = timingFor(reduce());
    root.setTimeout(() => root.location.assign(url.href), timing.cover);
    // Se a navegação não acontecer (sem conexão, por exemplo), a página volta a ficar utilizável.
    stuckTimer = root.setTimeout(() => { leaving = false; done(); }, timing.cover + timing.stuck);
  });

  // Volta pelo cache do navegador (bfcache): a página não pode reaparecer coberta.
  root.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    leaving = false;
    finished = true;
    root.clearTimeout(stuckTimer);
    done();
  });

  // Pré-carrega a próxima página quando a intenção aparece (mouse em cima, toque ou foco).
  const prefetched = new Set();
  const prefetch = (event) => {
    const anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    const url = destinationFor(anchor, { button: 0 }, root.location);
    if (!url) return;
    const href = url.href.split('#')[0];
    if (prefetched.has(href)) return;
    prefetched.add(href);
    const link = doc.createElement('link');
    link.rel = 'prefetch';
    link.href = href;
    doc.head.appendChild(link);
  };
  doc.addEventListener('pointerover', prefetch, { passive: true });
  doc.addEventListener('touchstart', prefetch, { passive: true });
  doc.addEventListener('focusin', prefetch);

  return api;
});
