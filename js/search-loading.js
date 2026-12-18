(() => {
  const FULL_DURATION = 1000;
  const EXIT_DURATION = 280;
  const REDUCED_DURATION = 180;
  const NAVIGATION_DELAY = 180;
  const STORAGE_KEY = 'quinta-search-loading-start';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;

  function template() {
    const overlay = document.createElement('div');
    overlay.className = 'search-loading';
    overlay.dataset.searchLoading = '';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.setAttribute('aria-atomic', 'true');
    overlay.innerHTML = `
      <div class="search-loading-inner">
        <img class="search-loading-artwork" src="assets/performance/search-loading-botanical-640.webp" alt="" width="640" height="640">
        <p class="search-loading-copy">Preparando as melhores opções para você</p>
        <p class="search-loading-detail">Só um instante</p>
        <span class="search-loading-progress" aria-hidden="true"></span>
      </div>`;
    document.body.append(overlay);
    return overlay;
  }

  function element() {
    return document.querySelector('[data-search-loading]') || template();
  }

  function markBusy(busy) {
    const main = document.querySelector('main');
    if (main) {
      if (busy) main.setAttribute('aria-busy', 'true');
      else main.removeAttribute('aria-busy');
    }
  }

  function show() {
    clearTimeout(timer);
    const overlay = element();
    overlay.hidden = false;
    overlay.classList.remove('is-leaving');
    document.body.classList.add('is-search-loading');
    markBusy(true);
    requestAnimationFrame(() => overlay.classList.add('is-visible'));
    return overlay;
  }

  function hide(immediate = false) {
    clearTimeout(timer);
    const overlay = document.querySelector('[data-search-loading]');
    if (!overlay) return;
    const finish = () => {
      overlay.hidden = true;
      overlay.classList.remove('is-visible', 'is-leaving');
      document.body.classList.remove('is-search-loading');
      markBusy(false);
    };
    if (immediate || reducedMotion.matches) return finish();
    overlay.classList.add('is-leaving');
    overlay.classList.remove('is-visible');
    timer = setTimeout(finish, EXIT_DURATION);
  }

  function navigate(url) {
    try { sessionStorage.setItem(STORAGE_KEY, String(Date.now())); } catch (_) {}
    show();
    timer = setTimeout(() => location.assign(url), reducedMotion.matches ? 0 : NAVIGATION_DELAY);
  }

  function transition(callback) {
    show();
    requestAnimationFrame(() => {
      callback();
      timer = setTimeout(hide, reducedMotion.matches ? REDUCED_DURATION : FULL_DURATION);
    });
  }

  function reveal(callback) {
    let started = Date.now();
    let rawStart = '';
    try {
      rawStart = sessionStorage.getItem(STORAGE_KEY) || '';
      started = Number(rawStart) || started;
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    const hadTransition = Boolean(rawStart);
    if (!hadTransition) {
      callback();
      hide(true);
      return;
    }
    show();
    callback();
    const elapsed = Date.now() - started;
    const duration = reducedMotion.matches ? REDUCED_DURATION : Math.max(0, FULL_DURATION - elapsed);
    timer = setTimeout(hide, duration);
  }

  addEventListener('pageshow', (event) => {
    if (event.persisted) hide(true);
  });

  window.SearchLoading = { show, hide, navigate, transition, reveal };
})();
