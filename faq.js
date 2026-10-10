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
  let hasRevealed = false;
  let carouselHasRevealed = false;
  let isHovering = false;
  let hasFocus = false;
  let isTransitioning = false;
  let revealTimer = 0;

  section.classList.add('faq-is-enhanced');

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
    }, 900);
  }

  function clearAutoplay() {
    if (timer) window.clearInterval(timer);
    timer = 0;
  }

  function mayAutoplay() {
    return slides.length > 1 && carouselHasRevealed && isInView && !document.hidden && !isHovering && !hasFocus && !reduceMotion.matches;
  }

  function syncAutoplay() {
    clearAutoplay();
    if (!mayAutoplay()) return;
    timer = window.setInterval(() => {
      setActiveSlide(model.nextSlideIndex(activeSlide, slides.length), true);
    }, interval);
  }

  function reveal() {
    if (hasRevealed) return;
    hasRevealed = true;
    section.classList.add('is-revealed');
    revealTimer = window.setTimeout(() => {
      carouselHasRevealed = true;
      revealTimer = 0;
      syncAutoplay();
    }, reduceMotion.matches ? 0 : 1280);
  }

  function resetReveal() {
    if (!hasRevealed) return;
    window.clearTimeout(revealTimer);
    revealTimer = 0;
    clearAutoplay();
    hasRevealed = false;
    carouselHasRevealed = false;
    isTransitioning = false;
    activeSlide = 0;
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === 0);
      slide.classList.remove('is-entering', 'is-leaving');
    });
    setIndicators(0);
    section.classList.remove('is-revealed');
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      isInView = entry.isIntersecting;
      if (isInView) reveal();
      else resetReveal();
      syncAutoplay();
    }, { threshold: .2 });
    observer.observe(section);
  } else {
    isInView = true;
    reveal();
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

  window.QuintaFAQ = { setOpenItem, setActiveSlide, syncAutoplay, resetReveal };
})();
