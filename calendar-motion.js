// Movimento dos calendários de reserva (barra de busca e modal do chalé).
// Só transform e opacity, via Web Animations API, para rodar fora da thread
// principal e poder ser interrompido. Com "reduzir movimento", vira fade curto.
(function attachCalendarMotion(global) {
  const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canAnimate = (element) => Boolean(element && typeof element.animate === 'function' && element.getClientRects().length);
  const play = (element, frames, options) => {
    try { return element.animate(frames, options); } catch { return null; }
  };

  // Troca de mês pelas setas: o conteúdo entra pelo lado para onde se navegou.
  function slideMonths(calendar, direction) {
    const months = calendar.querySelector('.chalet-modal-calendar-months');
    if (!direction || !canAnimate(months)) return;
    const offset = direction > 0 ? 32 : -32;
    play(months, reduced()
      ? [{ opacity: 0.35 }, { opacity: 1 }]
      : [{ opacity: 0.15, transform: `translateX(${offset}px)` }, { opacity: 1, transform: 'translateX(0)' }],
    { duration: reduced() ? 160 : 300, easing: easeOut });
  }

  // Dia recém-escolhido: o círculo marrom cresce até o lugar.
  function popDay(calendar, iso) {
    const number = iso && calendar.querySelector(`.chalet-modal-calendar-days [data-date="${iso}"] .chalet-modal-day-number`);
    if (!canAnimate(number)) return;
    play(number, reduced()
      ? [{ opacity: 0.4 }, { opacity: 1 }]
      : [{ transform: 'scale(0.8)', opacity: 0.6 }, { transform: 'scale(1)', opacity: 1 }],
    { duration: reduced() ? 140 : 280, easing: easeOut });
  }

  // Período confirmado: a faixa se desenha do check-in até o check-out.
  function sweepRange(calendar) {
    if (reduced()) return;
    const days = [...calendar.querySelectorAll('.chalet-modal-calendar-days button.is-in-band')];
    days.forEach((day, index) => {
      if (!canAnimate(day)) return;
      const timing = { duration: 200, delay: Math.min(index * 18, 220), easing: easeOut, fill: 'backwards' };
      play(day, [{ opacity: 0 }, { opacity: 1 }], { ...timing, pseudoElement: '::before' });
      if (day.matches('.has-bridge-before, .has-bridge-after')) play(day, [{ opacity: 0 }, { opacity: 1 }], { ...timing, pseudoElement: '::after' });
    });
  }

  // Textos do topo (título, resumo, datas): trocam com um leve deslize.
  function setText(element, text) {
    if (!element || element.textContent === text) return;
    element.textContent = text;
    if (!canAnimate(element)) return;
    play(element, reduced()
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 240, easing: easeOut });
  }

  // Depois do check-out: um instante para ver o período marcado e então fechar.
  // Durante esse instante o calendário ignora novos toques.
  function settleThenClose(calendar, close, { exit = true } = {}) {
    calendar.dataset.settling = 'true';
    let done = false, animation = null;
    // Fecha no tempo previsto mesmo se o navegador atrasar os quadros
    // (aba em segundo plano, aparelho lento).
    const finish = () => {
      if (done) return;
      done = true;
      delete calendar.dataset.settling;
      close();
      animation?.cancel();
    };
    const hold = reduced() ? 120 : 260, fade = 160;
    setTimeout(() => {
      if (!exit || !canAnimate(calendar)) return finish();
      animation = play(calendar, reduced()
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: 0, transform: 'translateY(6px) scale(0.99)' }],
      { duration: fade, easing: easeOut, fill: 'forwards' });
      if (!animation) return finish();
      animation.finished.then(finish, finish);
      setTimeout(finish, fade + 40);
    }, hold);
  }

  // Saída de popups (calendário, hóspedes, modal): desce um pouco e some.
  // Se o mesmo elemento for reaberto no meio, cancelLeave interrompe a saída.
  const leaving = new WeakMap();
  // Saída com curva uniforme ("ease"): o fade fica visível do começo ao fim,
  // em vez de sumir nos primeiros quadros.
  function exitAnimation(element, { offset = 8, duration = 200, fade = false } = {}) {
    if (!canAnimate(element)) return null;
    return play(element, reduced() || fade
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: 0, transform: `translateY(${offset}px) scale(0.985)` }],
    { duration: reduced() ? 120 : duration, easing: 'ease', fill: 'forwards' });
  }
  // `together`: outros elementos que saem junto e só voltam ao normal quando este some.
  function leave(element, done, { together = [], ...options } = {}) {
    cancelLeave(element);
    if (!canAnimate(element)) { done(); return; }
    let finished = false;
    const animation = exitAnimation(element, options);
    const companions = together.map(([other, otherOptions]) => exitAnimation(other, otherOptions)).filter(Boolean);
    const stop = () => { animation?.cancel(); companions.forEach((item) => item.cancel()); };
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      leaving.delete(element);
      done();
      stop();
    };
    const timer = setTimeout(finish, (options.duration || 200) + 60);
    leaving.set(element, () => { finished = true; clearTimeout(timer); stop(); leaving.delete(element); });
    if (!animation) return finish();
    animation.finished.then(finish, () => {});
  }
  function cancelLeave(element) { leaving.get(element)?.(); }
  const isLeaving = (element) => leaving.has(element);

  const isSettling = (calendar) => calendar.dataset.settling === 'true';
  const monthDirection = (before, after) => Math.sign(after.getFullYear() * 12 + after.getMonth() - (before.getFullYear() * 12 + before.getMonth()));

  const api = { slideMonths, popDay, sweepRange, setText, settleThenClose, isSettling, monthDirection, leave, cancelLeave, isLeaving };
  global.CalendarMotion = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
