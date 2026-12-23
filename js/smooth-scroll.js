/*
 * Rolagem suave (D042) — Lenis com os ajustes do site de referência (ankrahebergement.ca: padrão, lerp 0.1),
 * como na Casa PraiaMar: cada passo da roda desliza até parar, em vez de saltar.
 *
 *   - só com mouse ou trackpad: celular e tablet já têm a inércia do sistema e nem baixam a biblioteca;
 *   - movimento reduzido: rolagem normal do navegador;
 *   - a página continua rolando de verdade por baixo: sticky, entradas, barra de reserva, teclado e âncoras não mudam;
 *   - com algo na frente da página (abertura, menu, modal, galeria, mapa ampliado) a roda volta ao comportamento nativo;
 *   - um clique encerra o deslize, para não brigar com o salto a uma seção nem fechar o calendário recém-aberto.
 */
(function attachSmoothScroll(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis, (root) => {
  'use strict';

  const QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
  const LIBRARY = '../assets/vendor/lenis-1.3.32.min.js';

  /** A página em si não deve rolar: há algo na frente dela. */
  function pageLocked(doc, getStyle) {
    if (doc.documentElement.dataset.intro !== 'done') return true;
    if (doc.fullscreenElement || doc.querySelector('dialog[open], main[inert]')) return true;
    const style = getStyle(doc.body);
    return style.overflowY === 'hidden' || style.position === 'fixed';
  }

  const api = { QUERY, LIBRARY, pageLocked };
  if (!root || !root.document || !root.matchMedia) return api;

  const doc = root.document;
  const source = doc.currentScript && doc.currentScript.src;
  if (!source || !root.matchMedia(QUERY).matches) return api;

  function start() {
    if (!root.Lenis) return;
    const lenis = new root.Lenis({
      autoRaf: true,
      // Painéis com rolagem própria (sugestões de endereço, janelas) continuam com ela.
      allowNestedScroll: true,
      // O zoom do mapa já tratou a roda: não rolar a página junto.
      virtualScroll: ({ event }) => !event.defaultPrevented && !pageLocked(doc, root.getComputedStyle.bind(root)),
    });
    // Já ao pressionar: o último evento de rolagem passa antes do clique, e o alvo não foge do ponteiro.
    // O "click" cobre teclado e leitores de tela.
    const halt = () => { lenis.stop(); lenis.start(); };
    doc.addEventListener('pointerdown', halt, true);
    doc.addEventListener('click', halt, true);
  }

  const script = doc.createElement('script');
  script.src = new URL(LIBRARY, source).href;
  script.async = true;
  script.addEventListener('load', start, { once: true });
  doc.head.appendChild(script);
  return api;
});
