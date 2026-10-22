(() => {
  const section = document.querySelector('[data-reviews-carousel]');
  const data = window.QuintaReviewsData;
  const model = window.ReviewsCarouselModel;
  if (!section || !data || !model) return;

  const SPEED = 0.9;
  const MOBILE_SPEED = 1.12;
  const mobileViewport = matchMedia('(max-width: 600px)');
  const DRAG_THRESHOLD = 6;
  const FRICTION = 0.94;
  const RESUME_DELAY = 1500;
  const HOVER_RESUME_DELAY = 400;
  const SLIDE_DURATION = 450;

  const stage = section.querySelector('[data-rv-stage]');
  const thumb = section.querySelector('[data-rv-progress]');
  const previous = section.querySelector('[data-rv-previous]');
  const next = section.querySelector('[data-rv-next]');
  const allReviews = section.querySelector('[data-rv-all]');
  const listingsModal = document.querySelector('[data-rv-listings-modal]');
  const reviewModal = document.querySelector('[data-rv-review-modal]');
  const reviewDialog = reviewModal.querySelector('.rv-review-dialog');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let cards = [];
  let geometry = model.layout(1);
  let total = 1;
  let offset = 0;
  let velocity = 0;
  let pressed = false;
  let dragging = false;
  let suppressClick = false;
  let startX = 0;
  let lastX = 0;
  let lastMove = 0;
  let resumeAt = 0;
  let slideAnimation = null;
  let frameId = 0;
  let lastFrame = 0;
  let resizeTimer = 0;
  let closeTimer = 0;
  let activeModal = null;
  let modalTrigger = null;
  let inertState = [];
  let keyboardFocus = false;
  const pauseReasons = new Set(['offscreen']);
  if (document.hidden) pauseReasons.add('hidden');

  function createSvg(path, viewBox = '0 0 24 24') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('aria-hidden', 'true');
    const shape = document.createElementNS('http://www.w3.org/2000/svg', path.startsWith('#') ? 'use' : 'path');
    if (path.startsWith('#')) shape.setAttribute('href', path);
    else shape.setAttribute('d', path);
    svg.append(shape);
    return svg;
  }

  function appendStars(parent, rating, className = '') {
    parent.className = className;
    parent.setAttribute('role', 'img');
    parent.setAttribute('aria-label', `Nota ${rating} de 5`);
    for (let index = 0; index < 5; index += 1) {
      const star = createSvg('#icon-star');
      if (index >= rating) star.style.opacity = '.22';
      parent.append(star);
    }
  }

  function createAvatar(review, className = 'rv-avatar') {
    const avatar = document.createElement('span');
    avatar.className = className;
    avatar.textContent = model.avatarInitial(review.name);
    avatar.setAttribute('aria-hidden', 'true');
    if (review.photo) {
      const image = document.createElement('img');
      image.src = review.photo;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => image.remove(), { once: true });
      avatar.append(image);
    }
    return avatar;
  }

  function createCard(review, index) {
    const duplicate = index >= data.reviews.length;
    const card = document.createElement('article');
    card.className = 'rv-card';
    card.style.width = `${geometry.cardWidth}px`;
    card._review = review;
    if (duplicate) card.setAttribute('aria-hidden', 'true');

    const chalet = document.createElement('p');
    chalet.className = 'rv-card-chalet';
    chalet.textContent = review.chalet;

    const text = document.createElement('p');
    text.className = 'rv-card-text';
    text.textContent = review.text;

    const more = document.createElement('button');
    more.className = 'rv-read-more';
    more.type = 'button';
    more.textContent = 'Ver mais';
    more.setAttribute('aria-label', `Ler avaliação completa de ${review.name}`);
    if (duplicate) more.tabIndex = -1;

    const author = document.createElement('div');
    author.className = 'rv-author';
    author.append(createAvatar(review));

    const authorCopy = document.createElement('div');
    authorCopy.className = 'rv-author-copy';
    const name = document.createElement('strong');
    name.className = 'rv-author-name';
    name.textContent = review.name;
    const stars = document.createElement('span');
    appendStars(stars, review.rating, 'rv-card-stars');
    authorCopy.append(name, stars);

    const quote = document.createElement('span');
    quote.className = 'rv-quote';
    quote.textContent = '”';
    quote.setAttribute('aria-hidden', 'true');
    author.append(authorCopy, quote);
    card.append(chalet, text, more, author);
    return card;
  }

  function checkClamp() {
    cards.forEach((card) => {
      const text = card.querySelector('.rv-card-text');
      card.classList.toggle('rv-has-more', text.scrollHeight > text.clientHeight + 1);
    });
  }

  function build() {
    geometry = model.layout(stage.clientWidth);
    const reviews = model.fillLoop(data.reviews, geometry.step, geometry.width);
    total = reviews.length * geometry.step;
    offset = model.mod(offset, total);
    cards = reviews.map(createCard);
    stage.replaceChildren(...cards);
    render();
    requestAnimationFrame(checkClamp);
  }

  function render() {
    cards.forEach((card, index) => {
      const position = model.cardPosition(index, offset, geometry, total, reducedMotion.matches);
      const visible = model.isCardInViewport(position, geometry);
      if (card.style.visibility !== (visible ? 'visible' : 'hidden')) card.style.visibility = visible ? 'visible' : 'hidden';
      if (!visible) return;
      card.classList.toggle('rv-is-pinned', position.natural <= 0);
      card.style.zIndex = String(position.zIndex);
      card.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) rotate(${position.rotation}deg)`;
    });
    const progress = model.mod(offset, total) / total;
    thumb.style.transform = `translateX(calc((92px - 34px) * ${progress}))`;
  }

  function framesAllowed() {
    return model.shouldRunFrames(pauseReasons, reducedMotion.matches, slideAnimation);
  }

  function stopFrames() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrame = 0;
  }

  function startFrames() {
    if (frameId || !framesAllowed()) return;
    lastFrame = 0;
    frameId = requestAnimationFrame(tick);
  }

  function syncFrames() {
    if (framesAllowed()) startFrames();
    else stopFrames();
  }

  function tick(time) {
    frameId = 0;
    const delta = lastFrame ? Math.min(32, time - lastFrame) / 16.67 : 1;
    lastFrame = time;

    if (slideAnimation) {
      const fraction = Math.min(1, (time - slideAnimation.started) / SLIDE_DURATION);
      const eased = 1 - Math.pow(1 - fraction, 3);
      offset = slideAnimation.from + (slideAnimation.to - slideAnimation.from) * eased;
      if (fraction >= 1) {
        slideAnimation = null;
        pauseReasons.delete('arrow');
        resumeAt = performance.now() + RESUME_DELAY;
      }
    } else if (!dragging && pauseReasons.size === 0) {
      offset += velocity * delta;
      velocity *= Math.pow(FRICTION, delta);
      if (Math.abs(velocity) < .02) velocity = 0;
      if (performance.now() > resumeAt) offset += (mobileViewport.matches ? MOBILE_SPEED : SPEED) * delta;
    }

    render();
    if (framesAllowed() && !frameId) frameId = requestAnimationFrame(tick);
  }

  function pause(reason) {
    pauseReasons.add(reason);
    syncFrames();
  }

  function resume(reason, delay = 0) {
    pauseReasons.delete(reason);
    if (delay) resumeAt = Math.max(resumeAt, performance.now() + delay);
    syncFrames();
  }

  function go(direction) {
    velocity = 0;
    const target = Math.round(offset / geometry.step) * geometry.step + direction * geometry.step;
    if (reducedMotion.matches) {
      offset = target;
      resumeAt = performance.now() + RESUME_DELAY;
      render();
      return;
    }
    pause('arrow');
    slideAnimation = { from: offset, to: target, started: performance.now() };
    startFrames();
  }

  function releasePointer(event) {
    if (!pressed) return;
    pressed = false;
    if (dragging) {
      dragging = false;
      suppressClick = true;
      stage.classList.remove('rv-is-dragging');
      resume('drag', event.pointerType === 'mouse' ? 0 : RESUME_DELAY);
      if (performance.now() - lastMove > 80) velocity = 0;
    }
  }

  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pressed = true;
    dragging = false;
    suppressClick = false;
    velocity = 0;
    startX = lastX = event.clientX;
    lastMove = performance.now();
  });

  stage.addEventListener('pointermove', (event) => {
    if (!pressed) return;
    if (!dragging) {
      if (Math.abs(event.clientX - startX) < DRAG_THRESHOLD) return;
      dragging = true;
      lastX = event.clientX;
      pause('drag');
      stage.classList.add('rv-is-dragging');
      stage.setPointerCapture(event.pointerId);
      return;
    }
    const movement = lastX - event.clientX;
    lastX = event.clientX;
    offset += movement;
    velocity = reducedMotion.matches ? 0 : movement;
    lastMove = performance.now();
    render();
  });

  stage.addEventListener('pointerup', releasePointer);
  stage.addEventListener('pointercancel', releasePointer);
  stage.addEventListener('click', (event) => {
    if (suppressClick) {
      event.stopPropagation();
      event.preventDefault();
      suppressClick = false;
    }
  }, true);

  stage.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') pause('hover');
  });
  stage.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') resume('hover', HOVER_RESUME_DELAY);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') keyboardFocus = true;
  }, true);
  document.addEventListener('pointerdown', () => {
    keyboardFocus = false;
  }, true);

  section.addEventListener('focusin', () => {
    if (keyboardFocus) pause('focus');
    else resume('focus');
  });
  section.addEventListener('focusout', (event) => {
    const nextFocus = event.relatedTarget;
    queueMicrotask(() => {
      if (!section.contains(nextFocus || document.activeElement)) {
        resume('focus', keyboardFocus ? RESUME_DELAY : 0);
      }
    });
  });

  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  function setBackgroundInert(inert) {
    const surfaces = [document.querySelector('.site-header'), document.querySelector('main')].filter(Boolean);
    if (inert) {
      inertState = surfaces.map((element) => ({
        element,
        inert: element.inert,
        ariaHidden: element.getAttribute('aria-hidden')
      }));
      inertState.forEach(({ element }) => {
        element.inert = true;
        element.setAttribute('aria-hidden', 'true');
      });
    } else {
      inertState.forEach(({ element, inert: previousInert, ariaHidden }) => {
        element.inert = previousInert;
        if (ariaHidden === null) element.removeAttribute('aria-hidden');
        else element.setAttribute('aria-hidden', ariaHidden);
      });
      inertState = [];
    }
  }

  function trapFocus(event) {
    if (event.key !== 'Tab' || !activeModal) return;
    const focusable = [...activeModal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.hidden && element.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openModal(modal, trigger, preferredFocus) {
    clearTimeout(closeTimer);
    activeModal = modal;
    modalTrigger = trigger;
    pause('modal');
    modal.hidden = false;
    document.documentElement.classList.add('rv-modal-open');
    setBackgroundInert(true);
    requestAnimationFrame(() => {
      modal.classList.add('rv-is-open');
      (preferredFocus || modal.querySelector('.rv-modal-close')).focus({ preventScroll: true });
    });
  }

  function closeActiveModal() {
    if (!activeModal) return;
    const modal = activeModal;
    const trigger = modalTrigger;
    activeModal = null;
    modalTrigger = null;
    modal.classList.remove('rv-is-open');
    document.documentElement.classList.remove('rv-modal-open');
    setBackgroundInert(false);
    resume('modal');
    closeTimer = setTimeout(() => { modal.hidden = true; }, reducedMotion.matches ? 0 : 450);
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  }

  function populateReview(review, card) {
    const starContainer = reviewModal.querySelector('[data-rv-review-stars]');
    starContainer.replaceChildren();
    for (let index = 0; index < 5; index += 1) {
      const wrapper = document.createElement('span');
      wrapper.className = 'rv-review-star';
      wrapper.style.setProperty('--rv-star-index', index);
      const star = createSvg('#icon-star');
      if (index >= review.rating) star.style.opacity = '.22';
      wrapper.append(star);
      starContainer.append(wrapper);
    }
    reviewModal.querySelector('[data-rv-review-text]').textContent = review.text;
    reviewModal.querySelector('[data-rv-review-name]').textContent = review.name;
    reviewModal.querySelector('[data-rv-review-chalet]').textContent = review.chalet;
    const avatarSlot = reviewModal.querySelector('[data-rv-review-avatar]');
    avatarSlot.replaceWith(createAvatar(review, 'rv-avatar'));
    reviewModal.querySelector('.rv-review-author .rv-avatar').dataset.rvReviewAvatar = '';

    const bounds = card.getBoundingClientRect();
    reviewDialog.style.setProperty('--rv-origin-x', `${bounds.left + bounds.width / 2 - innerWidth / 2}px`);
    reviewDialog.style.setProperty('--rv-origin-y', `${bounds.top + bounds.height / 2 - innerHeight / 2}px`);
  }

  stage.addEventListener('click', (event) => {
    const button = event.target.closest('.rv-read-more');
    if (!button) return;
    const card = button.closest('.rv-card');
    populateReview(card._review, card);
    openModal(reviewModal, button, reviewModal.querySelector('.rv-modal-close'));
  });

  function populateListings() {
    const list = listingsModal.querySelector('[data-rv-listings]');
    const links = data.listings.map((listing) => {
      const link = document.createElement('a');
      link.className = 'rv-listing';
      link.href = listing.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const name = document.createElement('strong');
      name.textContent = listing.name;
      const action = document.createElement('span');
      action.textContent = 'Ver avaliações';
      action.append(createSvg('M14 5h5v5M10 14 19 5M19 13v6H5V5h6'));
      link.append(name, action);
      return link;
    });
    list.replaceChildren(...links);
  }

  allReviews.addEventListener('click', () => {
    const first = listingsModal.querySelector('.rv-listing');
    openModal(listingsModal, allReviews, first);
  });

  [listingsModal, reviewModal].forEach((modal) => {
    modal.addEventListener('keydown', trapFocus);
    modal.querySelector('.rv-modal-close').addEventListener('click', closeActiveModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeActiveModal();
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && activeModal) closeActiveModal();
  });

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) resume('offscreen');
      else pause('offscreen');
      syncFrames();
    }, { threshold: .01 })
    : null;

  if (observer) observer.observe(section);
  else pauseReasons.delete('offscreen');

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause('hidden');
    else resume('hidden');
    syncFrames();
  });

  reducedMotion.addEventListener?.('change', () => {
    velocity = 0;
    slideAnimation = null;
    pauseReasons.delete('arrow');
    render();
    syncFrames();
  });

  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 120);
  });

  const countElement = section.querySelector('[data-rv-count-value]');
  countElement.textContent = data.summary.countLabel.match(/\d+/)?.[0] || data.summary.countLabel;
  section.querySelector('[data-rv-score]').textContent = data.summary.score;
  section.querySelector('[data-rv-max-score]').textContent = data.summary.maxScore;
  populateListings();
  build();
  syncFrames();
  if (document.fonts) document.fonts.ready.then(checkClamp);
})();
