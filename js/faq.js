(function () {
  const section = document.querySelector('[data-faq-section]');
  if (!section) return;

  const model = window.QuintaFAQModel;
  if (!model) return;

  const items = Array.from(section.querySelectorAll('[data-faq-item]'));
  const triggers = Array.from(section.querySelectorAll('[data-faq-trigger]'));
  const answers = Array.from(section.querySelectorAll('[data-faq-answer]'));
  const slides = Array.from(section.querySelectorAll('[data-faq-slide]'));
  const indicators = Array.from(section.querySelectorAll('[data-faq-indicator] span'));
  const carousel = section.querySelector('[data-faq-carousel]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 3000;
  let activeSlide = 0;
  let timer = 0;
  let isInView = false;
  let carouselIsReady = false;
  let isHovering = false;
  let hasFocus = false;
  let isTransitioning = false;
  let readyTimer = 0;

  function setOpenItem(index) {
    const state = model.accordionState(items.length, index);
    items.forEach((item, itemIndex) => {
      const isOpen = state[itemIndex];
      item.classList.toggle('is-open', isOpen);
      triggers[itemIndex].setAttribute('aria-expanded', String(isOpen));
      answers[itemIndex].setAttribute('aria-hidden', String(!isOpen));
      answers[itemIndex].toggleAttribute('inert', !isOpen);
    });
  }

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      setOpenItem(isOpen ? undefined : index);
    });
  });
  setOpenItem(undefined);

  function setIndicators(index) {
    indicators.forEach((indicator, indicatorIndex) => {
      indicator.classList.toggle('is-active', indicatorIndex === index);
    });
  }

  function setActiveSlide(index, animate) {
    if (slides.length < 2 || index === activeSlide || isTransitioning) return;
    const current = slides[activeSlide];
    const next = slides[index];
    isTransitioning = true;

    if (!animate || reduceMotion.matches) {
      current.classList.remove('is-active', 'is-leaving');
      next.classList.add('is-active');
      activeSlide = index;
      setIndicators(index);
      isTransitioning = false;
      return;
    }

    next.classList.add('is-entering');
    window.requestAnimationFrame(() => {
      current.classList.add('is-leaving');
      next.classList.remove('is-entering');
      next.classList.add('is-active');
      activeSlide = index;
      setIndicators(index);
    });

    window.setTimeout(() => {
      current.classList.remove('is-active', 'is-leaving');
      isTransitioning = false;
    }, 650);
  }

  function clearAutoplay() {
    if (timer) window.clearInterval(timer);
    timer = 0;
  }

  function mayAutoplay() {
    return slides.length > 1 && carouselIsReady && isInView && !document.hidden && !isHovering && !hasFocus && !reduceMotion.matches;
  }

  function syncAutoplay() {
    clearAutoplay();
    if (!mayAutoplay()) return;
    timer = window.setInterval(() => {
      setActiveSlide(model.nextSlideIndex(activeSlide, slides.length), true);
    }, interval);
  }

  // A primeira troca de foto espera a cortina de entrada da seção (home-motion) terminar.
  // A entrada acontece uma vez só: sair e voltar à seção apenas pausa e retoma a troca automática.
  function prepareCarousel() {
    if (carouselIsReady || readyTimer) return;
    readyTimer = window.setTimeout(() => {
      carouselIsReady = true;
      readyTimer = 0;
      syncAutoplay();
    }, reduceMotion.matches ? 0 : 1600);
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      isInView = entries[0].isIntersecting;
      if (isInView) prepareCarousel();
      syncAutoplay();
    }, { threshold: .2 });
    observer.observe(section);
  } else {
    isInView = true;
    prepareCarousel();
  }

  carousel.addEventListener('mouseenter', () => { isHovering = true; syncAutoplay(); });
  carousel.addEventListener('mouseleave', () => { isHovering = false; syncAutoplay(); });
  carousel.addEventListener('focusin', () => { hasFocus = true; syncAutoplay(); });
  carousel.addEventListener('focusout', () => {
    window.setTimeout(() => {
      hasFocus = carousel.contains(document.activeElement);
      syncAutoplay();
    });
  });
  document.addEventListener('visibilitychange', syncAutoplay);
  reduceMotion.addEventListener?.('change', syncAutoplay);

  window.QuintaFAQ = { setOpenItem, setActiveSlide, syncAutoplay };
})();
