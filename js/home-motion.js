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
 *   8. foto nenhuma anima vazia: as fotos baixam com folga antes de chegar à tela (um segundo observador,
 *      só para isso — a cortina recorta a moldura e o "lazy" do navegador não baixaria a foto escondida);
 *      a seção espera junta pela foto decodificada (PHOTO_WAIT) e, se ela demorar, o texto entra e a
 *      foto abre sozinha quando chegar.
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
  const SETTLE = Object.freeze({ photo: 2700, leaves: 1900, lines: 1900, default: 1700 });
  /**
   * Banner das páginas internas (D041): as folhas abrem primeiro e o conteúdo da hero espera LEAVES_LEAD além do
   * próprio atraso (título declarado em 400 → 1150 ms, 900 ms depois de as folhas começarem a se mover).
   * O título entra palavra por palavra; as folhas esperam a foto por até LEAVES_WAIT.
   */
  const LEAVES_LEAD = 750;
  const LEAVES_WORD_STEP = 60;
  const LEAVES_WORD_MAX = 600;
  const LEAVES_WAIT = 2000;
  const OBSERVER_OPTIONS = Object.freeze({ rootMargin: '0px 0px -10% 0px', threshold: 0 });
  /** Primitivas de foto: a entrada só começa com a foto baixada e decodificada. */
  const PHOTO_KINDS = Object.freeze(['image', 'image-x', 'window', 'photo', 'leaves']);
  /**
   * Quanto a seção inteira (título, texto e fotos) espera junto pela foto: a coreografia acontece toda de uma vez.
   * Passado esse tempo, o texto entra e a foto segue esperando sozinha (no máximo PHOTO_GIVE_UP ms):
   * a cortina nunca abre sobre a moldura vazia.
   */
  const PHOTO_WAIT = 700;
  const PHOTO_GIVE_UP = 8000;
  /**
   * As fotos começam a baixar bem antes de chegar à tela. Necessário porque a cortina recorta a moldura
   * inteira (clip-path) e o navegador não baixa uma imagem "lazy" totalmente recortada.
   */
  const WARM_MARGIN = '100% 0px 180% 0px';

  function lineDelay(index) {
    if (index < LINE_STEPS.length) return LINE_STEPS[index];
    return LINE_STEPS[LINE_STEPS.length - 1] + (index - LINE_STEPS.length + 1) * 50;
  }

  /** Atraso de cada palavra do título do banner. */
  function wordDelay(index) {
    return Math.min(LEAVES_WORD_MAX, index * LEAVES_WORD_STEP);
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

  const api = { MAX_DELAY, LINE_STEPS, SETTLE, OBSERVER_OPTIONS, PHOTO_KINDS, PHOTO_WAIT, PHOTO_GIVE_UP, LEAVES_LEAD, LEAVES_WAIT, WARM_MARGIN, lineDelay, wordDelay, groupLines, revealDelay, initialState, settleFor };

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

  function isLeaves(element) {
    return element.dataset.motion === 'leaves';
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
    // Quem entra junto com as folhas do banner espera que elas abram; quem chega depois entra na hora.
    const opening = new Set(elements.filter(isLeaves).map(scopeOf));
    batchMin.forEach((min, scope) => { if (!scopes.has(scope)) scopes.set(scope, now - min); });

    elements.forEach((element, index) => {
      const scope = scopeOf(element);
      const lead = opening.has(scope) && !isLeaves(element) ? LEAVES_LEAD : 0;
      const delay = lead + revealDelay({
        declared: declaredDelay(element),
        now,
        scopeOrigin: scopes.get(scope),
        batchMin: batchMin.get(scope),
      });
      const lines = lineIndices[index];
      if (lines) lines.words.forEach((word, wordIndex) => word.style.setProperty('--m-line', `${lead ? wordDelay(wordIndex) : lineDelay(lines.indices[wordIndex])}ms`));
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

  /** Foto principal da moldura (a primeira, visível): slides escondidos de um carrossel não seguram a cortina. */
  function framePhoto(element) {
    if (!PHOTO_KINDS.includes(element.dataset.motion)) return null;
    // As folhas ficam ao lado da foto, não em volta dela: a foto é a da hero.
    const img = (isLeaves(element) ? scopeOf(element) : element).querySelector('img');
    return img && img.offsetWidth ? img : null;
  }

  const readyPhotos = new WeakMap();
  const photoDone = new WeakSet();
  /**
   * Pede a foto agora (tira o "lazy") e resolve quando ela está baixada e decodificada, pronta para o
   * primeiro quadro da cortina. Erro também resolve: a página nunca fica refém de uma foto.
   */
  function warm(img) {
    if (readyPhotos.has(img)) return readyPhotos.get(img);
    if (img.loading === 'lazy') img.loading = 'eager';
    const loaded = img.complete && img.naturalWidth
      ? Promise.resolve()
      : new Promise((resolve) => {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
        // Safari não refaz o pedido quando "lazy" vira "eager" numa foto recortada: uma cópia fora da
        // página baixa o mesmo arquivo para o cache, e a foto da moldura lê de lá quando a cortina abre.
        // Dentro de <picture>, a cópia leva as <source> junto: assim escolhe o mesmo arquivo que a
        // foto (AVIF, versão do celular) em vez de baixar à toa o arquivo reserva do <img>.
        const picture = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : null;
        const probe = picture ? picture.cloneNode(true).querySelector('img') : new root.Image();
        probe.decoding = 'async';
        if (picture) probe.loading = 'eager';
        else {
          if (img.srcset) { probe.sizes = img.sizes; probe.srcset = img.srcset; }
          probe.src = img.currentSrc || img.src;
        }
        probe.addEventListener('load', resolve, { once: true });
        probe.addEventListener('error', resolve, { once: true });
      });
    const ready = loaded
      .then(() => (img.naturalWidth && img.decode ? img.decode() : undefined))
      .catch(() => undefined)
      .then(() => { photoDone.add(img); });
    readyPhotos.set(img, ready);
    return ready;
  }

  function photoPending(element) {
    const img = framePhoto(element);
    if (!img || photoDone.has(img)) return null;
    if (img.complete && img.naturalWidth) { warm(img); return null; }
    return warm(img);
  }

  const delay = (ms) => new Promise((resolve) => root.setTimeout(resolve, ms));
  /** Seções segurando a entrada enquanto a foto chega: quem entra na tela nesse meio-tempo junta-se a elas. */
  const holds = new Map();

  function enter(element) {
    if (!element.dataset.motionState) reveal([element]);
  }

  /**
   * A seção espera junta pela foto (até PHOTO_WAIT): foto, título e texto entram na mesma coreografia.
   * Se a foto demorar mais, o texto entra e a foto segue esperando sozinha até chegar (teto PHOTO_GIVE_UP);
   * a cortina só abre sobre a foto pronta.
   */
  function holdScope(scope, elements, pending) {
    const hold = { elements, pending };
    holds.set(scope, hold);
    // No banner as folhas e o texto nunca se separam: a hero inteira espera a foto um pouco mais e abre junta.
    Promise.race([Promise.all(pending), delay(elements.some(isLeaves) ? LEAVES_WAIT : PHOTO_WAIT)]).then(() => {
      holds.delete(scope);
      // Quem ainda não tem a foto pronta (inclusive quem se juntou à espera depois) segue esperando sozinho.
      const late = hold.elements.filter((element) => !isLeaves(element) && photoPending(element));
      reveal(hold.elements.filter((element) => !late.includes(element) && !element.dataset.motionState));
      late.forEach((element) => {
        Promise.race([photoPending(element) || Promise.resolve(), delay(PHOTO_GIVE_UP)]).then(() => enter(element));
      });
    });
  }

  function onIntersect(entries) {
    const entering = [];
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !waiting.has(entry.target)) return;
      release(entry.target);
      const children = groupChildren.get(entry.target);
      (children || [entry.target]).forEach((element) => {
        if (!element.dataset.motionState) entering.push(element);
      });
    });

    const byScope = new Map();
    entering.forEach((element) => {
      const scope = scopeOf(element);
      if (!byScope.has(scope)) byScope.set(scope, []);
      byScope.get(scope).push(element);
    });
    const now = [];
    byScope.forEach((elements, scope) => {
      const pending = elements.map(photoPending).filter(Boolean);
      const hold = holds.get(scope);
      if (hold) { hold.elements.push(...elements); hold.pending.push(...pending); return; }
      if (pending.length) holdScope(scope, elements, pending);
      else now.push(...elements);
    });
    reveal(now);
    settlePassed();
    if (!waiting.size) observer.disconnect();
  }

  /** Baixa as fotos com folga, antes de a seção chegar à tela. */
  function warmAhead() {
    const frames = Array.from(doc.querySelectorAll('[data-motion]'))
      .filter((element) => !element.dataset.motionState && element.querySelector('img[loading="lazy"]'));
    if (!frames.length) return;
    const warmFrame = (frame) => frame.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      // Só a foto que aparece: slides escondidos de carrossel e fotos da versão de outra tela ficam lazy.
      if (img.offsetWidth) warm(img);
    });
    const warmer = new root.IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        warmer.unobserve(entry.target);
        warmFrame(entry.target);
      });
    }, { rootMargin: WARM_MARGIN });
    frames.forEach((frame) => warmer.observe(frame));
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

  // Já durante a abertura: as fotos das primeiras seções baixam enquanto a cortina está na tela.
  warmAhead();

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
