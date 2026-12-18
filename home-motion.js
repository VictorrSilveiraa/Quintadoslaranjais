/*
 * Movimento do site (2026-12-18) — mesma lógica da Casa PraiaMar, com a coreografia de cada seção da Quinta.
 * Par com home-motion.css; usado na home, em Experiências, Gastronomia e Contato. Decisões em DECISIONS.md (D032, D033)
 * e regras em DESIGN.md > Motion.
 *
 * Regras:
 *   1. cada elemento [data-motion] entra UMA vez por visita, na primeira vez que aparece na tela;
 *      nunca some de novo e nunca reanima ao rolar para cima ou para baixo;
 *   2. o que já está acima da tela quando o movimento começa (página recarregada no meio, âncora)
 *      aparece pronto, sem animar;
 *   3. sem abertura (voltar/avançar), o que já está na tela aparece pronto; o resto anima ao ser visto;
 *   4. a entrada espera a cortina da abertura (page-loader.js) começar a subir, para acontecer junto;
 *   5. um só IntersectionObserver para a página inteira; cada elemento deixa de ser observado ao entrar,
 *      e ao terminar perde as transições (estado "done"), sem camadas presas na GPU;
 *   6. os atrasos declarados (data-motion-delay) valem para quem entra junto: o que chega depois,
 *      sozinho, entra na hora — a coreografia nunca faz o hóspede esperar;
 *   7. só transform, opacity e clip-path animam; sem JavaScript ou sem IntersectionObserver, tudo visível;
 *      movimento reduzido vira só esmaecimento (no CSS).
 */
(function attachHomeMotion(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && root.document) root.HomeMotion = api;
})(typeof window !== 'undefined' ? window : globalThis, (root) => {
  'use strict';

  /** Teto de qualquer atraso: nada espera mais que isso para começar. */
  const MAX_DELAY = 1000;
  /** Gaps decrescentes entre linhas de um título (onda, não metrônomo). */
  const LINE_STEPS = Object.freeze([0, 110, 200, 270, 330]);
  /** Quanto tempo depois do início um elemento passa a "done" (maior duração do CSS + folga). */
  const SETTLE = Object.freeze({ photo: 2700, lines: 1900, default: 1700 });
  const OBSERVER_OPTIONS = Object.freeze({ rootMargin: '0px 0px -10% 0px', threshold: 0 });
  /** Primitivas de foto em moldura: a cortina espera a foto carregar, no máximo PHOTO_WAIT ms. */
  const PHOTO_KINDS = Object.freeze(['image', 'image-x', 'window']);
  const PHOTO_WAIT = 1200;

  function lineDelay(index) {
    if (index < LINE_STEPS.length) return LINE_STEPS[index];
    return LINE_STEPS[LINE_STEPS.length - 1] + (index - LINE_STEPS.length + 1) * 50;
  }

  /** Índice de linha de cada palavra, a partir do topo medido de cada uma. */
  function groupLines(tops) {
    const indices = [];
    let line = -1;
    let current = null;
    tops.forEach((top) => {
      if (current === null || Math.abs(top - current) > 2) {
        line += 1;
        current = top;
      }
      indices.push(line);
    });
    return indices;
  }

  /**
   * Atraso real de um elemento que acabou de entrar na tela.
   * - scheduled: o horário que a coreografia da seção previa para ele (origem da seção + atraso declarado);
   * - batch: a ordem relativa entre os que entraram no mesmo quadro;
   * o que chega atrasado, sozinho, entra na hora.
   */
  function revealDelay({ declared = 0, now = 0, scopeOrigin = now, batchMin = declared }) {
    const scheduled = scopeOrigin + declared - now;
    const batch = declared - batchMin;
    return Math.round(Math.min(MAX_DELAY, Math.max(0, scheduled, batch)));
  }

  /** Estado inicial ao ligar o movimento: "done" para o que já passou (ou já está na tela, sem abertura). */
  function initialState({ top, bottom, viewportHeight, introSkipped }) {
    if (bottom <= 0) return 'done';
    if (introSkipped && top < viewportHeight) return 'done';
    return 'pending';
  }

  function settleFor(kind) {
    return SETTLE[kind] || SETTLE.default;
  }

  const api = { MAX_DELAY, LINE_STEPS, SETTLE, OBSERVER_OPTIONS, PHOTO_KINDS, PHOTO_WAIT, lineDelay, groupLines, revealDelay, initialState, settleFor };

  if (!root || !root.document) return api;

  const doc = root.document;
  const html = doc.documentElement;
  if (!('IntersectionObserver' in root) || !doc.querySelector('[data-motion]')) return api;

  // Sem abertura (voltar/avançar, chegada da busca), o page-loader já marcou "done" no <head>.
  const introWasShown = html.dataset.intro !== 'done';

  /** Envolve cada palavra em uma máscara, preservando <em>, <strong> e spans do título. */
  function splitWords(element) {
    if (element.dataset.motionSplit) return;
    const walker = doc.createTreeWalker(element, root.NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const parts = node.textContent.split(/(\s+)/);
      if (!parts.some((part) => part.trim())) return;
      const fragment = doc.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        if (!part.trim()) { fragment.append(doc.createTextNode(part)); return; }
        const mask = doc.createElement('span');
        mask.className = 'm-word';
        const inner = doc.createElement('span');
        inner.className = 'm-word-inner';
        inner.textContent = part;
        mask.append(inner);
        fragment.append(mask);
      });
      node.replaceWith(fragment);
    });
    element.dataset.motionSplit = 'true';
  }

  doc.querySelectorAll('[data-motion="lines"]').forEach(splitWords);

  const scopes = new Map();
  const groupChildren = new Map();
  let observer = null;
  /** Alvos ainda esperando a primeira aparição (elementos soltos ou trilhos inteiros). */
  const waiting = new Set();

  function scopeOf(element) {
    return element.closest('[data-motion-scope]') || doc.body;
  }

  function declaredDelay(element) {
    return Number(element.dataset.motionDelay) || 0;
  }

  function finish(element) {
    element.dataset.motionState = 'done';
    element.style.removeProperty('--motion-delay');
  }

  /** Leituras primeiro (linhas das palavras), escritas depois. */
  function reveal(elements) {
    if (!elements.length) return;
    const now = root.performance.now();
    const lineIndices = elements.map((element) => {
      if (element.dataset.motion !== 'lines') return null;
      const words = Array.from(element.querySelectorAll('.m-word'));
      return { words, indices: groupLines(words.map((word) => word.offsetTop)) };
    });

    const batchMin = new Map();
    elements.forEach((element) => {
      const scope = scopeOf(element);
      const declared = declaredDelay(element);
      batchMin.set(scope, Math.min(batchMin.has(scope) ? batchMin.get(scope) : Infinity, declared));
    });
    batchMin.forEach((min, scope) => { if (!scopes.has(scope)) scopes.set(scope, now - min); });

    elements.forEach((element, index) => {
      const scope = scopeOf(element);
      const delay = revealDelay({
        declared: declaredDelay(element),
        now,
        scopeOrigin: scopes.get(scope),
        batchMin: batchMin.get(scope),
      });
      const lines = lineIndices[index];
      if (lines) lines.words.forEach((word, wordIndex) => word.style.setProperty('--m-line', `${lineDelay(lines.indices[wordIndex])}ms`));
      element.style.setProperty('--motion-delay', `${delay}ms`);
      element.dataset.motionState = 'in';
      root.setTimeout(() => finish(element), delay + settleFor(element.dataset.motion));
    });
  }

  function release(target) {
    waiting.delete(target);
    observer.unobserve(target);
  }

  /**
   * O que ficou para trás sem ser visto (salto direto para uma âncora) aparece pronto:
   * voltar a rolagem nunca revela uma seção "nascendo" de cima.
   */
  function settlePassed() {
    const passed = Array.from(waiting).filter((target) => target.getBoundingClientRect().bottom <= 0);
    passed.forEach((target) => {
      release(target);
      (groupChildren.get(target) || [target]).forEach((element) => { if (!element.dataset.motionState) finish(element); });
    });
  }

  /** Fotos da moldura ainda não carregadas (carregamento preguiçoso, conexão lenta). */
  function unloadedImages(element) {
    if (!PHOTO_KINDS.includes(element.dataset.motion)) return [];
    // Só a foto principal da moldura (a primeira, visível): slides escondidos de um carrossel não seguram a cortina.
    const img = element.querySelector('img');
    return img && img.offsetWidth && (!img.complete || !img.naturalWidth) ? [img] : [];
  }

  /**
   * A cortina só abre sobre a foto pronta: sem isso, ela abriria sobre a moldura vazia e a foto
   * "pularia" depois. A espera tem teto (PHOTO_WAIT); a foto entra sozinha, na hora, quando chega.
   */
  function revealWhenLoaded(element, images) {
    const loaded = Promise.all(images.map((img) => new Promise((resolve) => {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    })));
    const ceiling = new Promise((resolve) => root.setTimeout(resolve, PHOTO_WAIT));
    Promise.race([loaded, ceiling]).then(() => {
      if (!element.dataset.motionState) reveal([element]);
    });
  }

  function onIntersect(entries) {
    const entering = [];
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !waiting.has(entry.target)) return;
      release(entry.target);
      const children = groupChildren.get(entry.target);
      (children || [entry.target]).forEach((element) => {
        if (element.dataset.motionState) return;
        const images = unloadedImages(element);
        if (images.length) revealWhenLoaded(element, images);
        else entering.push(element);
      });
    });
    reveal(entering);
    settlePassed();
    if (!waiting.size) observer.disconnect();
  }

  function start() {
    const introSkipped = !introWasShown;
    const targets = [];

    // Trilhos horizontais (ex.: chalés no computador): o grupo inteiro entra junto, inclusive os cards
    // ainda fora da tela no trilho; em grade ou coluna, cada card entra quando aparece.
    doc.querySelectorAll('[data-motion-group]').forEach((group) => {
      const children = Array.from(group.querySelectorAll(':scope > [data-motion]'));
      if (group.scrollWidth > group.clientWidth + 1) groupChildren.set(group, children);
    });
    const grouped = new Set();
    groupChildren.forEach((children) => children.forEach((child) => grouped.add(child)));

    const elements = Array.from(doc.querySelectorAll('[data-motion]')).filter((element) => !grouped.has(element));
    const groups = Array.from(groupChildren.keys());
    const viewportHeight = root.innerHeight;
    const rects = new Map();
    elements.concat(groups).forEach((element) => rects.set(element, element.getBoundingClientRect()));

    const decide = (element) => {
      const rect = rects.get(element);
      return initialState({ top: rect.top, bottom: rect.bottom, viewportHeight, introSkipped });
    };

    elements.forEach((element) => {
      if (decide(element) === 'done') finish(element);
      else targets.push(element);
    });
    groups.forEach((group) => {
      const children = groupChildren.get(group);
      if (decide(group) === 'done') children.forEach(finish);
      else targets.push(group);
    });

    // Sem abertura, os estados escondidos só passam a valer agora, depois de decidido o que já está pronto.
    html.classList.add('home-motion');
    if (!targets.length) return;
    observer = new root.IntersectionObserver(onIntersect, OBSERVER_OPTIONS);
    targets.forEach((target) => { waiting.add(target); observer.observe(target); });
  }

  let started = false;
  const begin = (frames) => {
    if (started) return;
    started = true;
    if (!frames) { start(); return; }
    // Dois quadros: o estado escondido já está pintado quando as transições começam.
    root.requestAnimationFrame(() => root.requestAnimationFrame(start));
  };

  if (!introWasShown) {
    // Voltar/avançar: nada é escondido antes de a rolagem ser restaurada e o que está na tela ficar pronto.
    doc.addEventListener('site:scrollrestored', () => begin(false), { once: true });
    root.setTimeout(() => begin(false), 500);
  } else {
    // A cortina cobre a página: os estados escondidos valem desde já e a entrada acontece junto com a
    // subida da cortina (html[data-intro] aparece). Sem page-loader, começa no próximo quadro.
    html.classList.add('home-motion');
    if (html.dataset.intro || !root.PageLoader) {
      begin(true);
    } else {
      const watcher = new root.MutationObserver(() => {
        if (!html.dataset.intro) return;
        watcher.disconnect();
        begin(true);
      });
      watcher.observe(html, { attributes: true, attributeFilter: ['data-intro'] });
      // Garantia: se a abertura falhar, a página não fica escondida.
      root.setTimeout(() => { watcher.disconnect(); begin(true); }, 6500);
    }
  }

  return api;
});
