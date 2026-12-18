(function attachChaletGallery(global) {
  const navigation = {
    normalizeReturnTarget(value) {
      return value === 'search' ? 'search' : 'details';
    },
    shouldCloseDetails(returnTarget, hasGalleryLayer) {
      return navigation.normalizeReturnTarget(returnTarget) === 'search' && !hasGalleryLayer;
    },
    mainGallerySwipeStep(start, end, threshold = 32) {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.2) return 0;
      return dx < 0 ? 1 : -1;
    },
    mainGalleryDragState(dx, width, activation = 8) {
      const safeWidth = Math.max(1, width || 1);
      const currentX = Math.max(-safeWidth, Math.min(safeWidth, dx));
      if (Math.abs(currentX) < activation) return { step: 0, currentX: 0, previewX: 0 };
      const step = currentX < 0 ? 1 : -1;
      return { step, currentX, previewX: currentX + step * safeWidth };
    },
    mainGalleryShouldCommit(dx, width, ratio = .2) {
      return Math.abs(dx) >= Math.max(1, width || 1) * ratio;
    },
    mainGalleryShouldCommitGesture(dx, width, velocityX = 0, ratio = .16) {
      const distance = Math.abs(dx);
      const distanceCommit = distance >= Math.max(1, width || 1) * ratio;
      const velocityCommit = distance >= 24 && Math.abs(velocityX) >= .35;
      return distanceCommit || velocityCommit;
    },
    mainGalleryTrackOffset(dx, width) {
      const safeWidth = Math.max(1, width || 1);
      const boundedDx = Math.max(-safeWidth, Math.min(safeWidth, dx || 0));
      return -safeWidth + boundedDx;
    },
    mainGallerySettleOffset(step, width) {
      const safeWidth = Math.max(1, width || 1);
      const boundedStep = Math.max(-1, Math.min(1, step || 0));
      const offset = -(1 + boundedStep) * safeWidth;
      return offset === 0 ? 0 : offset;
    },
    mainGalleryGestureAxis(currentAxis, dx, dy, activation = 6) {
      if (currentAxis) return currentAxis;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < activation) return null;
      return Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
    },
    mainGalleryShouldSuppressClick(now, suppressUntil) {
      return suppressUntil > now;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = navigation;
  if (typeof document === 'undefined') return;
  const source = global.ChaletGalleryData;
  const details = document.querySelector('.chalet-modal-backdrop');
  const tour = document.querySelector('.gal-tour');
  const lightbox = document.querySelector('.gal-lightbox');
  if (!source || !details || !tour || !lightbox) return;

  const mainImage = details.querySelector('.chalet-gallery-image:not(.chalet-gallery-preview)');
  const mainPreview = details.querySelector('.chalet-gallery-preview');
  const mainPlaceholder = details.querySelector('.gal-main-placeholder');
  const mainOpen = details.querySelector('.gal-main-open');
  const mainTrack = document.createElement('span');
  const mainNextImage = mainImage.cloneNode(false);
  mainTrack.className = 'chalet-gallery-track';
  mainPreview.className = 'chalet-gallery-image chalet-gallery-slide chalet-gallery-slide--previous';
  mainImage.className = 'chalet-gallery-image chalet-gallery-slide chalet-gallery-slide--current';
  mainNextImage.className = 'chalet-gallery-image chalet-gallery-slide chalet-gallery-slide--next';
  mainPreview.removeAttribute('hidden');
  mainPreview.alt = '';
  mainPreview.setAttribute('aria-hidden', 'true');
  mainNextImage.alt = '';
  mainNextImage.setAttribute('aria-hidden', 'true');
  mainOpen.insertBefore(mainTrack, mainImage);
  mainTrack.append(mainPreview, mainImage, mainNextImage);
  const mainCount = details.querySelector('.chalet-gallery-count');
  const mainPrev = details.querySelector('.chalet-gallery-prev');
  const mainNext = details.querySelector('.chalet-gallery-next');
  const viewAll = details.querySelector('.gal-view-all');
  const roomCards = details.querySelector('.gal-room-grid');
  const tourShell = tour.querySelector('.gal-tour-shell');
  const tourHeader = tour.querySelector('.gal-tour-header');
  const tourBack = tour.querySelector('.gal-tour-back');
  const tourTitle = tour.querySelector('#gal-tour-title');
  const tourNav = tour.querySelector('.gal-tour-nav');
  const tourNavList = tour.querySelector('.gal-tour-nav-list');
  const tourContent = tour.querySelector('.gal-tour-content');
  const lightboxClose = lightbox.querySelector('.gal-lightbox-close');
  const lightboxPrev = lightbox.querySelector('.gal-lightbox-prev');
  const lightboxNext = lightbox.querySelector('.gal-lightbox-next');
  const lightboxImage = lightbox.querySelector('.gal-lightbox-image');
  const lightboxPlaceholder = lightbox.querySelector('.gal-lightbox-placeholder');
  const lightboxCounter = lightbox.querySelector('.gal-lightbox-counter');
  const lightboxRoom = lightbox.querySelector('.gal-lightbox-room');
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => matchMedia('(max-width: 600px)').matches;
  const session = `quinta-gallery-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  // Movimento das camadas (tour e lightbox): só transform/opacity via Web Animations,
  // interrompível a qualquer momento. Curvas do DESIGN.md: entrada suave e folha nativa no celular.
  const ease = 'cubic-bezier(.23, 1, .32, 1)';
  const sheetEase = 'cubic-bezier(.32, .72, 0, 1)';
  const layerMotion = new WeakMap();
  const canAnimate = (element) => Boolean(element && typeof element.animate === 'function');
  function cancelLayerAnimations(element) {
    const running = layerMotion.get(element);
    if (!running) return;
    layerMotion.delete(element);
    running.forEach((animation) => animation.cancel());
  }
  // Interrompe qualquer entrada/saída e devolve a camada ao estado aberto.
  function stopLayer(element) {
    cancelLayerAnimations(element);
    delete element.dataset.leaving;
  }
  // parts: [[elemento, keyframes, opções]]; `done` só roda se a sequência não foi interrompida.
  function animateLayer(layer, parts, done) {
    cancelLayerAnimations(layer);
    const animations = parts
      .filter(([element]) => canAnimate(element) && element.getClientRects().length)
      .map(([element, frames, options]) => element.animate(frames, { easing: ease, fill: 'both', ...options }));
    if (!animations.length) { done?.(); return; }
    layerMotion.set(layer, animations);
    const longest = Math.max(...parts.map(([, , options]) => (options.duration || 0) + (options.delay || 0)));
    let finished = false;
    const finish = () => {
      if (finished || layerMotion.get(layer) !== animations) return;
      finished = true;
      clearTimeout(timer);
      layerMotion.delete(layer);
      done?.();
      animations.forEach((animation) => animation.cancel());
    };
    const timer = setTimeout(finish, longest + 120);
    Promise.all(animations.map((animation) => animation.finished)).then(finish, () => {});
  }
  // Camada saindo conta como fechada: Escape e foco não a reabrem no meio da saída.
  const isShown = (layer) => !layer.hidden && !layer.dataset.leaving;

  // Fotos aquecidas (baixadas e decodificadas) antes de entrarem em cena.
  const warmed = new Map();
  const recentImages = [];
  function warm(src) {
    if (!src) return Promise.resolve();
    if (!warmed.has(src)) {
      const image = new Image();
      image.decoding = 'async';
      image.src = src;
      const entry = { done: false };
      // Só as últimas fotos ficam referenciadas, para o navegador poder liberar as decodificações antigas.
      recentImages.push(image);
      if (recentImages.length > 16) recentImages.shift();
      entry.promise = (image.decode ? image.decode() : new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; }))
        .then(() => { entry.done = true; }, () => { warmed.delete(src); });
      warmed.set(src, entry);
    }
    return warmed.get(src).promise;
  }
  const isWarm = (src) => Boolean(warmed.get(src)?.done);
  const within = (promise, ms) => Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);
  const idle = (callback) => (global.requestIdleCallback ? global.requestIdleCallback(callback, { timeout: 900 }) : setTimeout(callback, 320));
  // No celular a foto principal tem ~400px: a versão de 960px basta e pesa um terço.
  const mainSrc = (photo) => (photo && !photo.placeholder ? (isPhone() && photo.medium ? photo.medium : photo.src) : null);

  // Mídia surge com um fade curto quando termina de carregar, em vez de "pipocar".
  function fadeInWhenLoaded(image, photo) {
    image.classList.add('gal-fade-media');
    const reveal = () => image.classList.add('is-loaded');
    image.addEventListener('error', () => {
      // Variante leve ausente: cai para o original sem quebrar a galeria.
      if (photo?.src && image.getAttribute('src') !== photo.src) {
        image.removeAttribute('srcset');
        image.src = photo.src;
      } else reveal();
    });
    if (image.complete && image.naturalWidth) reveal();
    else image.addEventListener('load', reveal, { once: true });
  }
  let key = null, name = '', gallery = { rooms: [], photos: [] }, mainIndex = 0, mainStartIndex = 0, lightboxIndex = 0;
  let tourOpener = null, lightboxOpener = null, activeRoomId = null, historyBusy = false, activeRoomFrame = 0;
  let tourReturnTarget = 'details', mainSwipeStart = null, mainTouchStart = null, suppressMainOpenClickUntil = 0, mainDragFrame = 0, mainSettleToken = 0, mainSettleTimer = 0;
  let roomSections = [];
  const pendingMosaics = new Set();
  const prefetchedMainSources = new Set();
  let mosaicLayoutFrame = 0, mainRevealToken = 0, mainSwapToken = 0, lightboxToken = 0, lightboxStepToken = 0, lightboxPendingIndex = null;
  let navLockRoom = null, navLockTimer = 0, lightboxNavAnimations = [], lightboxDrag = null;
  // Camada de baixo da troca de fotos no desktop: guarda a foto anterior enquanto a nova surge.
  const mainUnderlay = document.createElement('img');
  mainUnderlay.className = 'chalet-gallery-underlay';
  mainUnderlay.alt = '';
  mainUnderlay.setAttribute('aria-hidden', 'true');
  mainUnderlay.hidden = true;
  mainOpen.insertBefore(mainUnderlay, mainTrack);
  // Fundo próprio do lightbox (aparece em fade) e a foto que sai durante a troca.
  const lightboxShade = document.createElement('div');
  lightboxShade.className = 'gal-lightbox-shade';
  lightbox.prepend(lightboxShade);
  const lightboxMedia = lightbox.querySelector('.gal-lightbox-media');
  const lightboxGhost = lightboxImage.cloneNode(false);
  lightboxGhost.className = 'gal-lightbox-image gal-lightbox-ghost';
  lightboxGhost.alt = '';
  lightboxGhost.setAttribute('aria-hidden', 'true');
  lightboxGhost.hidden = true;
  lightboxMedia.prepend(lightboxGhost);
  const lightboxChrome = [lightbox.querySelector('.gal-lightbox-header'), lightboxPrev, lightboxNext].filter(Boolean);

  function makePlaceholder(photo, className = '') {
    const block = document.createElement('div');
    block.className = `gal-placeholder gal-placeholder--${photo.roomId} ${className}`;
    block.setAttribute('role', 'img');
    block.setAttribute('aria-label', photo.alt);
    const label = document.createElement('span');
    label.textContent = `Fotos de ${photo.roomTitle} em breve`;
    block.append(label);
    return block;
  }

  // size: 'thumb' (capas de cômodo, 480px) ou 'responsive' (mosaico: 480/960/original via srcset).
  function makeMedia(photo, className, lazy = true, size = 'responsive') {
    if (photo.placeholder) return makePlaceholder(photo, className);
    const image = document.createElement('img');
    image.className = className;
    if (lazy) image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = photo.alt;
    if (photo.width && photo.height) { image.width = photo.width; image.height = photo.height; }
    if (size === 'thumb' && photo.thumb) image.src = photo.thumb;
    else if (photo.thumb && photo.medium) {
      image.sizes = '(max-width: 900px) 100vw, 60vw';
      image.srcset = `${photo.thumb} 480w, ${photo.medium} 960w, ${photo.src} ${photo.width || 1600}w`;
      image.src = photo.medium;
    } else image.src = photo.src;
    fadeInWhenLoaded(image, photo);
    return image;
  }

  // Vizinhas imediatas já; as demais quando o navegador estiver ocioso, para não
  // disputar banda com a foto em cena.
  function prefetchMainNeighbors(index = mainIndex) {
    if (gallery.photos.length < 2) return;
    const warmAt = (offsets) => offsets.forEach((offset) => {
      const photo = photoAt(index + offset);
      const src = mainSrc(photo);
      if (!src || prefetchedMainSources.has(src)) return;
      prefetchedMainSources.add(src);
      warm(src).catch(() => {});
    });
    warmAt([-1, 1]);
    idle(() => { if (key) warmAt(isPhone() ? [-2, 2] : [-3, -2, 2, 3]); });
  }

  function setMainSlide(image, photo, current = false) {
    const unavailable = !photo || photo.placeholder;
    image.hidden = unavailable;
    if (unavailable) return;
    const src = mainSrc(photo);
    if (image.getAttribute('src') !== src) image.src = src;
    image.alt = current ? photo.alt : '';
    image.toggleAttribute('aria-hidden', !current);
    image.decode?.().catch(() => {});
  }

  // A foto principal só aparece decodificada: troca de chalé nunca mostra a foto anterior
  // nem um quadro meio carregado. Resolve quando a foto está pronta para entrar em cena.
  function revealMainWhenReady() {
    const photo = gallery.photos[mainIndex];
    if (!photo || photo.placeholder) { mainOpen.classList.remove('is-pending'); return Promise.resolve(); }
    const src = mainSrc(photo);
    if (isWarm(src) || (mainImage.complete && mainImage.naturalWidth && mainImage.currentSrc.endsWith(src))) {
      mainOpen.classList.remove('is-pending');
      return Promise.resolve();
    }
    mainOpen.classList.add('is-pending');
    const token = ++mainRevealToken;
    return warm(src).catch(() => {}).then(() => {
      if (token === mainRevealToken) mainOpen.classList.remove('is-pending');
    });
  }

  function placeMainTrackAtCenter() {
    const width = Math.max(1, mainOpen.clientWidth);
    mainTrack.style.transform = matchMedia('(max-width: 600px)').matches
      ? `translate3d(${navigation.mainGalleryTrackOffset(0, width)}px, 0, 0)`
      : '';
  }

  function renderMainSlides() {
    setMainSlide(mainPreview, photoAt(mainIndex - 1));
    setMainSlide(mainImage, photoAt(mainIndex), true);
    setMainSlide(mainNextImage, photoAt(mainIndex + 1));
    placeMainTrackAtCenter();
  }

  function showMain(index, animate = false, { prefetch = true } = {}) {
    if (!gallery.photos.length) return;
    const step = Math.sign(index - mainIndex) || 1;
    mainIndex = (index + gallery.photos.length) % gallery.photos.length;
    const photo = gallery.photos[mainIndex];
    const displayIndex = (mainIndex - mainStartIndex + gallery.photos.length) % gallery.photos.length + 1;
    mainOpen.setAttribute('aria-label', `Abrir tour por fotos do chalé. Foto ${displayIndex} de ${gallery.photos.length}: ${photo.roomTitle}`);
    mainCount.textContent = `${displayIndex} / ${gallery.photos.length}`;
    mainPrev.hidden = mainNext.hidden = gallery.photos.length < 2;
    const token = ++mainSwapToken;
    const swap = () => {
      if (token !== mainSwapToken) return;
      // Setas no desktop: a foto anterior fica embaixo e a nova surge por cima,
      // deslizando do lado para onde se navegou. Cliques rápidos sempre mostram a última.
      const crossfade = animate && !isPhone() && !reduceMotion() && canAnimate(mainImage)
        && !photo.placeholder && !mainImage.hidden && mainImage.currentSrc;
      if (crossfade) {
        mainUnderlay.src = mainImage.currentSrc;
        mainUnderlay.hidden = false;
      }
      mainOpen.classList.remove('is-dragging', 'is-settling');
      renderMainSlides();
      mainPlaceholder.hidden = !photo.placeholder;
      if (photo.placeholder) {
        mainPlaceholder.className = `gal-main-placeholder gal-placeholder gal-placeholder--${photo.roomId}`;
        mainPlaceholder.setAttribute('aria-label', photo.alt);
        mainPlaceholder.textContent = `Fotos de ${photo.roomTitle} em breve`;
      }
      mainImage.getAnimations().forEach((animation) => animation.cancel());
      if (crossfade) {
        mainImage.animate([
          { opacity: 0, transform: `translateX(${step * 18}px) scale(1.02)` },
          { opacity: 1, transform: 'none' }
        ], { duration: 420, easing: ease }).finished.then(() => {
          if (token === mainSwapToken) mainUnderlay.hidden = true;
        }, () => {});
      } else mainUnderlay.hidden = true;
      if (prefetch) prefetchMainNeighbors();
    };
    // Espera a próxima foto decodificar (normalmente já está aquecida), no máximo 160ms.
    const src = mainSrc(photo);
    if (animate && src && !isWarm(src)) within(warm(src).catch(() => {}), 160).then(swap);
    else swap();
  }

  function makeCover(photo, className) {
    const cover = document.createElement('span');
    cover.className = className;
    cover.append(makeMedia(photo, 'gal-cover-media', false, 'thumb'));
    return cover;
  }

  function renderRoomCards() {
    roomCards.replaceChildren();
    roomCards.hidden = gallery.rooms.length === 0;
    roomCards.style.setProperty('--gal-room-count', gallery.rooms.length);
    gallery.rooms.forEach((room) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gal-room-card';
      card.setAttribute('aria-label', `Abrir fotos de ${room.titulo}`);
      const cover = makeCover(room.fotos[0], 'gal-room-card-cover');
      const copy = document.createElement('span');
      copy.className = 'gal-room-card-copy';
      const title = document.createElement('strong');
      title.textContent = room.titulo;
      title.title = room.titulo;
      copy.append(title);
      card.append(cover, copy);
      card.addEventListener('click', () => openTour(room.id, card));
      roomCards.append(card);
    });
  }

  function photoButton(photo) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gal-mosaic-photo';
    button.dataset.index = String(photo.index);
    button.dataset.ratio = photo.width && photo.height ? String(photo.width / photo.height) : String(4 / 3);
    button.setAttribute('aria-label', `Ampliar imagem ${photo.index + 1}: ${photo.alt}`);
    button.append(makeMedia(photo, 'gal-mosaic-media'));
    button.addEventListener('click', () => openLightbox(photo.index, button));
    return button;
  }

  function layoutMosaic(mosaic) {
    const width = mosaic.clientWidth;
    if (!width) return;
    const buttons = Array.from(mosaic.querySelectorAll('.gal-mosaic-photo'));
    const gap = parseFloat(getComputedStyle(mosaic).getPropertyValue('--gal-gap')) || 10;
    const blocks = source.layoutMosaicBlocks(buttons.map((button) => Number(button.dataset.ratio)), width, gap);
    const fragment = document.createDocumentFragment();
    const focused = mosaic.contains(document.activeElement) ? document.activeElement : null;
    blocks.forEach((block) => {
      const line = document.createElement('div');
      line.className = `gal-mosaic-row gal-mosaic-row--${block.kind}`;
      for (let index = 0; index < block.count; index += 1) {
        const button = buttons[block.start + index];
        button.style.width = `${block.widths[index]}px`;
        button.style.height = `${block.heights[index]}px`;
        sizeMosaicImage(button, block.widths[index]);
        if (block.kind === 'feature' && index === 1) {
          const side = document.createElement('div');
          side.className = 'gal-mosaic-side';
          side.style.width = `${block.widths[index]}px`;
          side.append(button, buttons[block.start + index + 1]);
          const lower = buttons[block.start + index + 1];
          lower.style.width = `${block.widths[index + 1]}px`;
          lower.style.height = `${block.heights[index + 1]}px`;
          sizeMosaicImage(lower, block.widths[index + 1]);
          line.append(side);
          break;
        }
        line.append(button);
      }
      fragment.append(line);
    });
    mosaic.replaceChildren(fragment);
    if (focused) focused.focus({ preventScroll: true });
  }

  // O srcset escolhe a variante pela largura real do bloco: miniaturas leves no celular,
  // original só onde a foto ocupa a largura toda numa tela densa.
  function sizeMosaicImage(button, width) {
    const image = button.querySelector('img[srcset]');
    if (image) image.sizes = `${Math.ceil(width)}px`;
  }

  function scheduleMosaicLayout(mosaic) {
    pendingMosaics.add(mosaic);
    if (mosaicLayoutFrame) return;
    mosaicLayoutFrame = requestAnimationFrame(() => {
      mosaicLayoutFrame = 0;
      pendingMosaics.forEach((item) => { if (item.isConnected) layoutMosaic(item); });
      pendingMosaics.clear();
      scheduleActiveRoomUpdate();
    });
  }

  function layoutAllMosaics() {
    tourContent.querySelectorAll('.gal-mosaic').forEach(scheduleMosaicLayout);
  }

  function renderMosaic(room) {
    const mosaic = document.createElement('div');
    mosaic.className = 'gal-mosaic';
    room.fotos.forEach((photo) => {
      const button = photoButton(photo);
      const image = button.querySelector('img');
      if (image) {
        const updateRatio = () => {
          if (!image.naturalWidth || !image.naturalHeight) return;
          const ratio = image.naturalWidth / image.naturalHeight;
          if (Math.abs(Number(button.dataset.ratio) - ratio) < .01) return;
          button.dataset.ratio = String(ratio);
          scheduleMosaicLayout(mosaic);
        };
        image.addEventListener('load', updateRatio, { once: true });
        if (image.complete) queueMicrotask(updateRatio);
      }
      mosaic.append(button);
    });
    return mosaic;
  }

  function setActiveRoom(id, smoothNav = false) {
    if (!id || id === activeRoomId) return;
    activeRoomId = id;
    tourNavList.querySelectorAll('.gal-tour-nav-item').forEach((item) => {
      const active = item.dataset.roomId === id;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
      if (active && tourNavList.scrollWidth > tourNavList.clientWidth) {
        tourNavList.scrollTo({
          left: tourNavList.scrollLeft + item.getBoundingClientRect().left - tourNavList.getBoundingClientRect().left - tourNavList.clientWidth / 2 + item.clientWidth / 2,
          behavior: smoothNav && !reduceMotion() ? 'smooth' : 'auto'
        });
      }
    });
  }

  function updateActiveRoomFromViewport() {
    if (navLockRoom) return;
    const threshold = tourShell.getBoundingClientRect().top + tourHeader.offsetHeight + tourNav.offsetHeight + 24;
    let current = roomSections[0];
    for (const section of roomSections) {
      if (section.getBoundingClientRect().top > threshold) break;
      current = section;
    }
    setActiveRoom(current?.dataset.roomId);
  }

  function scheduleActiveRoomUpdate() {
    if (activeRoomFrame) return;
    activeRoomFrame = requestAnimationFrame(() => {
      activeRoomFrame = 0;
      if (!tour.hidden) updateActiveRoomFromViewport();
    });
  }

  function updateHeadingOffset() {
    if (tour.hidden) return;
    tourShell.style.setProperty('--gal-heading-top', `${tourHeader.offsetHeight + tourNav.offsetHeight}px`);
    scheduleActiveRoomUpdate();
  }

  function renderTour() {
    tourTitle.textContent = name;
    activeRoomId = null;
    roomSections = [];
    tourNavList.replaceChildren();
    tourNavList.style.setProperty('--gal-room-count', gallery.rooms.length);
    tourContent.replaceChildren();
    gallery.rooms.forEach((room) => {
      const navButton = document.createElement('button');
      navButton.type = 'button';
      navButton.className = 'gal-tour-nav-item';
      navButton.dataset.roomId = room.id;
      navButton.append(makeCover(room.fotos[0], 'gal-tour-nav-cover'));
      const navLabel = document.createElement('span');
      navLabel.textContent = room.titulo;
      navButton.append(navLabel);
      navButton.addEventListener('click', () => scrollToRoom(room.id, true));
      tourNavList.append(navButton);

      const section = document.createElement('section');
      section.className = 'gal-room-section';
      section.id = `gal-room-${room.id}`;
      section.dataset.roomId = room.id;
      roomSections.push(section);
      const heading = document.createElement('div');
      heading.className = 'gal-room-heading';
      const title = document.createElement('h3');
      title.textContent = room.titulo;
      heading.append(title);
      if (room.descricao) {
        const description = document.createElement('p');
        description.textContent = room.descricao;
        heading.append(description);
      }
      if (room.isPlaceholder) {
        const note = document.createElement('p');
        note.className = 'gal-room-preview-note';
        note.textContent = 'Prévia de layout · fotos em breve';
        heading.append(note);
      }
      section.append(heading, renderMosaic(room));
      tourContent.append(section);
    });
    setActiveRoom(gallery.rooms[0]?.id);
  }

  // Clique no índice de cômodos: o destaque vai direto ao cômodo escolhido e não
  // "passeia" pelos intermediários enquanto a rolagem suave acontece.
  function lockActiveRoom(id) {
    navLockRoom = id;
    clearTimeout(navLockTimer);
    navLockTimer = setTimeout(releaseActiveRoom, 1400);
  }

  function releaseActiveRoom() {
    if (!navLockRoom) return;
    navLockRoom = null;
    clearTimeout(navLockTimer);
    scheduleActiveRoomUpdate();
  }

  function scrollToRoom(id, smooth) {
    const section = tourContent.querySelector(`#gal-room-${id}`);
    if (!section) return;
    const stickyHeight = tourHeader.offsetHeight + tourNav.offsetHeight + 14;
    const y = Math.max(0, section.getBoundingClientRect().top - tourShell.getBoundingClientRect().top + tourShell.scrollTop - stickyHeight);
    const animated = smooth && !reduceMotion() && Math.abs(y - tourShell.scrollTop) > 2;
    if (animated) lockActiveRoom(id);
    tourShell.scrollTo({ top: y, behavior: animated ? 'smooth' : 'auto' });
    setActiveRoom(id, smooth);
  }

  function prefetchNeighbors() {
    if (gallery.photos.length < 2) return;
    const warmAt = (offsets) => offsets.forEach((offset) => {
      const photo = photoAt(lightboxIndex + offset);
      if (photo?.src && !photo.placeholder) warm(photo.src).catch(() => {});
    });
    warmAt([-1, 1]);
    idle(() => { if (isShown(lightbox)) warmAt([-2, 2]); });
  }

  // A foto ampliada tem caixa fixa calculada pela proporção: trocar a prévia leve pelo
  // original nunca muda o tamanho, e o zoom a partir da miniatura sabe onde vai pousar.
  function sizeLightboxImage(photo = gallery.photos[lightboxIndex]) {
    if (!photo || photo.placeholder) return;
    const box = lightboxMedia.getBoundingClientRect();
    const natural = lightboxImage.naturalWidth && lightboxImage.naturalHeight ? lightboxImage.naturalWidth / lightboxImage.naturalHeight : 1.5;
    const ratio = photo.width && photo.height ? photo.width / photo.height : natural;
    const maxHeight = Math.max(1, Math.min(box.height || innerHeight, innerHeight - (isPhone() ? 120 : 135)));
    const width = Math.max(1, Math.min(box.width || innerWidth, maxHeight * ratio));
    lightboxImage.style.width = `${Math.round(width)}px`;
    lightboxImage.style.height = `${Math.round(width / ratio)}px`;
  }

  function showLightbox(index, updateHistory = false, previewSrc = '') {
    if (!gallery.photos.length) return;
    lightboxIndex = (index + gallery.photos.length) % gallery.photos.length;
    const photo = gallery.photos[lightboxIndex];
    const token = ++lightboxToken;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${gallery.photos.length}`;
    lightboxRoom.textContent = photo.roomTitle;
    lightboxImage.hidden = Boolean(photo.placeholder);
    lightboxPlaceholder.hidden = !photo.placeholder;
    lightboxImage.style.transform = '';
    if (photo.placeholder) {
      lightboxPlaceholder.className = `gal-lightbox-placeholder gal-placeholder gal-placeholder--${photo.roomId}`;
      lightboxPlaceholder.setAttribute('aria-label', photo.alt);
      lightboxPlaceholder.textContent = `Fotos de ${photo.roomTitle} em breve`;
    } else {
      sizeLightboxImage(photo);
      lightboxImage.alt = photo.alt;
      // A miniatura clicada (já carregada) entra na hora; o original assume, na mesma caixa,
      // assim que decodificar.
      if (previewSrc && !isWarm(photo.src)) {
        lightboxImage.src = previewSrc;
        warm(photo.src).then(() => { if (token === lightboxToken) lightboxImage.src = photo.src; }, () => {});
      } else lightboxImage.src = photo.src;
      lightboxImage.classList.toggle('is-pending', !(lightboxImage.complete && lightboxImage.naturalWidth));
    }
    lightboxPrev.hidden = lightboxNext.hidden = gallery.photos.length < 2;
    prefetchNeighbors();
    if (updateHistory && history.state?.__gal?.session === session) {
      const state = { ...history.state, __gal: { ...history.state.__gal, index: lightboxIndex } };
      history.replaceState(state, '', `#foto-${lightboxIndex + 1}`);
    }
  }

  // Próxima/anterior: a foto atual sai para um lado enquanto a nova chega do outro,
  // juntas. Cliques e gestos rápidos sempre terminam na última foto pedida.
  function stepLightbox(step, dragOffset = 0) {
    if (gallery.photos.length < 2 || !isShown(lightbox)) return;
    // Cliques seguidos somam a partir da foto já pedida, não da que ainda está em cena.
    const from = lightboxPendingIndex ?? lightboxIndex;
    const targetIndex = (from + step + gallery.photos.length) % gallery.photos.length;
    lightboxPendingIndex = targetIndex;
    const target = gallery.photos[targetIndex];
    const token = ++lightboxStepToken;
    const ready = target.placeholder ? Promise.resolve() : within(warm(target.src).catch(() => {}), 160);
    ready.then(() => {
      if (token !== lightboxStepToken || !isShown(lightbox)) return;
      lightboxPendingIndex = null;
      lightboxNavAnimations.forEach((animation) => animation.cancel());
      lightboxNavAnimations = [];
      lightboxGhost.hidden = true;
      const motion = canAnimate(lightboxImage) && !lightboxImage.hidden;
      const slide = motion && !reduceMotion();
      if (slide) {
        lightboxGhost.src = lightboxImage.currentSrc || lightboxImage.src;
        lightboxGhost.style.width = lightboxImage.style.width;
        lightboxGhost.style.height = lightboxImage.style.height;
        lightboxGhost.hidden = false;
      }
      showLightbox(targetIndex, true);
      if (!motion || lightboxImage.hidden) { lightboxGhost.hidden = true; return; }
      if (!slide) {
        lightboxNavAnimations = [lightboxImage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease' })];
        return;
      }
      const distance = Math.min(96, innerWidth * .16);
      const leave = lightboxGhost.animate([
        { transform: `translate3d(${dragOffset}px, 0, 0)`, opacity: 1 },
        { transform: `translate3d(${dragOffset - step * distance}px, 0, 0)`, opacity: 0 }
      ], { duration: 260, easing: ease, fill: 'forwards' });
      const enter = lightboxImage.animate([
        { transform: `translate3d(${step * distance}px, 0, 0)`, opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 380, easing: ease });
      lightboxNavAnimations = [leave, enter];
      leave.finished.then(() => { lightboxGhost.hidden = true; leave.cancel(); }, () => {});
    });
  }

  function setDetailsInert(hidden) {
    details.inert = hidden;
    if (hidden) details.setAttribute('aria-hidden', 'true');
    else details.removeAttribute('aria-hidden');
  }

  function setTourInert(hidden) {
    tour.inert = hidden;
    if (hidden) tour.setAttribute('aria-hidden', 'true');
    else tour.removeAttribute('aria-hidden');
  }

  function historyMarker(layer, index = null, fromTour = false) {
    return { session, key, layer, index, fromTour };
  }

  function pushLayer(layer, index = null, fromTour = false) {
    const state = history.state && typeof history.state === 'object' ? history.state : {};
    history.pushState({ ...state, __gal: historyMarker(layer, index, fromTour) }, '', layer === 'tour' ? '#galeria' : `#foto-${index + 1}`);
  }

  // Tour: no desktop sobe 18px enquanto aparece; no celular entra pela direita como
  // uma tela nativa, por cima dos detalhes.
  function playTourEnter() {
    const phone = isPhone();
    animateLayer(tour, [[tour, reduceMotion()
      ? [{ opacity: 0 }, { opacity: 1 }]
      : phone
        ? [{ transform: 'translate3d(100%, 0, 0)' }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'translate3d(0, 18px, 0)' }, { opacity: 1, transform: 'none' }],
    { duration: reduceMotion() ? 160 : phone ? 460 : 380, easing: phone ? sheetEase : ease }]]);
  }

  // Saída espelha a entrada, mais curta; o tour só some da página quando termina.
  function hideTourLayer() {
    if (tour.hidden || tour.dataset.leaving) return;
    const phone = isPhone();
    cancelLayerAnimations(tour);
    tour.dataset.leaving = 'true';
    tour.inert = true;
    animateLayer(tour, [[tour, reduceMotion()
      ? [{ opacity: 1 }, { opacity: 0 }]
      : phone
        ? [{ transform: 'none' }, { transform: 'translate3d(100%, 0, 0)' }]
        : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0, 14px, 0)' }],
    { duration: reduceMotion() ? 140 : phone ? 320 : 240, easing: phone ? sheetEase : 'ease' }]], () => {
      tour.hidden = true;
      delete tour.dataset.leaving;
      setTourInert(false);
      document.body.classList.remove('has-gal-tour');
    });
  }

  function openTour(roomId = null, trigger = viewAll, options = {}) {
    if (!gallery.rooms.length) return;
    if (isShown(tour)) {
      if (roomId) scrollToRoom(roomId, true);
      return;
    }
    const resuming = !tour.hidden && tourContent.childElementCount;
    stopLayer(tour);
    tourReturnTarget = navigation.normalizeReturnTarget(options.returnTo);
    tourOpener = trigger;
    if (!resuming) renderTour();
    tour.hidden = false;
    setDetailsInert(true);
    setTourInert(false);
    document.body.classList.add('has-gal-tour');
    // Layout completo antes do primeiro quadro: o tour entra pronto, sem blocos se
    // rearranjando nem salto de rolagem depois de visível.
    updateHeadingOffset();
    tourContent.querySelectorAll('.gal-mosaic').forEach(layoutMosaic);
    if (roomId) scrollToRoom(roomId, false);
    else { tourShell.scrollTop = 0; setActiveRoom(gallery.rooms[0]?.id); }
    pushLayer('tour');
    tourBack.focus({ preventScroll: true });
    playTourEnter();
  }

  // Zoom da miniatura para a foto ampliada: escala uniforme + recorte, para a foto
  // "crescer" do quadro recortado do mosaico sem distorcer.
  function zoomFrames(fromRect, toRect) {
    const scale = Math.max(fromRect.width / toRect.width, fromRect.height / toRect.height);
    const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
    const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
    const insetX = Math.max(0, (toRect.width - fromRect.width / scale) / 2);
    const insetY = Math.max(0, (toRect.height - fromRect.height / scale) / 2);
    return [
      { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`, clipPath: `inset(${insetY}px ${insetX}px)` },
      { transform: 'none', clipPath: 'inset(0px 0px)' }
    ];
  }

  function visibleRect(element) {
    if (!element?.isConnected) return null;
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight ? rect : null;
  }

  function playLightboxEnter(trigger) {
    if (reduceMotion()) {
      animateLayer(lightbox, [[lightbox, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease' }]]);
      return;
    }
    const from = !lightboxImage.hidden && visibleRect(trigger);
    animateLayer(lightbox, [
      [lightboxShade, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' }],
      ...lightboxChrome.map((element) => [element, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 140, easing: 'ease-out' }]),
      from
        ? [lightboxImage, zoomFrames(from, lightboxImage.getBoundingClientRect()), { duration: 440 }]
        : [lightboxMedia, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 320 }]
    ]);
  }

  function openLightbox(index, trigger) {
    if (!gallery.photos.length) return;
    lightboxPendingIndex = null;
    lightboxOpener = trigger;
    const fromTour = !tour.hidden;
    stopLayer(lightbox);
    lightbox.hidden = false;
    lightbox.inert = false;
    showLightbox(index, false, trigger?.querySelector?.('img')?.currentSrc || '');
    setDetailsInert(true);
    if (fromTour) setTourInert(true);
    document.body.classList.add('has-gal-lightbox');
    pushLayer('lightbox', lightboxIndex, fromTour);
    lightboxClose.focus({ preventScroll: true });
    playLightboxEnter(trigger);
  }

  // Ao fechar, a foto volta para a miniatura correspondente no mosaico — a da foto
  // vista por último, não necessariamente a clicada —, rolando o tour até ela se preciso.
  function hideLightboxLayer() {
    if (lightbox.hidden || lightbox.dataset.leaving) return null;
    lightboxPendingIndex = null;
    lightboxNavAnimations.forEach((animation) => animation.cancel());
    lightboxNavAnimations = [];
    lightboxGhost.hidden = true;
    const target = !tour.hidden ? tourContent.querySelector(`.gal-mosaic-photo[data-index="${lightboxIndex}"]`) : null;
    if (target) {
      const shell = tourShell.getBoundingClientRect();
      const top = shell.top + tourHeader.offsetHeight + tourNav.offsetHeight;
      const rect = target.getBoundingClientRect();
      if (rect.top < top || rect.bottom > shell.bottom) {
        tourShell.scrollTop += rect.top + rect.height / 2 - (top + (shell.bottom - top) / 2);
      }
    }
    // Começa de onde o gesto deixou a foto e o fundo (arrastar para baixo para fechar).
    const dragTransform = lightboxImage.style.transform;
    const shadeFrom = lightboxShade.style.opacity === '' ? 1 : Number(lightboxShade.style.opacity);
    lightboxImage.style.transform = '';
    lightboxShade.style.opacity = '';
    lightboxChrome.forEach((element) => { element.style.opacity = ''; });
    const from = lightboxImage.getBoundingClientRect();
    const to = !lightboxImage.hidden && visibleRect(target);
    cancelLayerAnimations(lightbox);
    lightbox.dataset.leaving = 'true';
    lightbox.inert = true;
    const finish = () => {
      lightbox.hidden = true;
      lightbox.inert = false;
      delete lightbox.dataset.leaving;
      document.body.classList.remove('has-gal-lightbox');
    };
    if (reduceMotion()) {
      animateLayer(lightbox, [[lightbox, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease' }]], finish);
      return target;
    }
    let imageFrames;
    if (to) {
      const [thumb, full] = zoomFrames(to, from);
      imageFrames = [{ ...full, transform: dragTransform || 'none' }, thumb];
    } else {
      imageFrames = [{ opacity: 1, transform: dragTransform || 'none' }, { opacity: 0, transform: `${dragTransform || ''} scale(.96)`.trim() }];
    }
    animateLayer(lightbox, [
      [lightboxShade, [{ opacity: shadeFrom }, { opacity: 0 }], { duration: 280, easing: 'ease' }],
      ...lightboxChrome.map((element) => [element, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease' }]),
      [lightboxImage, imageFrames, { duration: to ? 340 : 220, easing: to ? ease : 'ease' }]
    ], finish);
    return target;
  }

  function restoreFocus(target, fallback) {
    if (target?.isConnected) target.focus({ preventScroll: true });
    else fallback?.focus({ preventScroll: true });
  }

  function applyHistoryState(state) {
    const marker = state?.__gal;
    const valid = marker?.session === session && marker.key === key;
    const wasLightboxOpen = isShown(lightbox);
    const wasTourOpen = isShown(tour);
    if (valid && marker.layer === 'lightbox') {
      stopLayer(lightbox);
      lightbox.hidden = false;
      lightbox.inert = false;
      if (marker.fromTour) {
        stopLayer(tour);
        if (!tourContent.childElementCount) renderTour();
        tour.hidden = false;
        updateHeadingOffset();
        layoutAllMosaics();
        setTourInert(true);
        document.body.classList.add('has-gal-tour');
      } else {
        stopLayer(tour);
        tour.hidden = true;
        document.body.classList.remove('has-gal-tour');
      }
      setDetailsInert(true);
      document.body.classList.add('has-gal-lightbox');
      showLightbox(marker.index);
      lightboxClose.focus({ preventScroll: true });
      return;
    }
    let lightboxReturn = null;
    if (wasLightboxOpen) lightboxReturn = hideLightboxLayer();
    else if (!lightbox.dataset.leaving) {
      lightbox.hidden = true;
      document.body.classList.remove('has-gal-lightbox');
    }
    if (valid && marker.layer === 'tour') {
      if (!isShown(tour)) {
        stopLayer(tour);
        if (!tourContent.childElementCount) renderTour();
        tour.hidden = false;
        updateHeadingOffset();
        layoutAllMosaics();
      }
      setTourInert(false);
      setDetailsInert(true);
      document.body.classList.add('has-gal-tour');
      if (wasLightboxOpen) restoreFocus(lightboxReturn || lightboxOpener, tourBack);
      else tourBack.focus({ preventScroll: true });
      return;
    }
    if (wasTourOpen) hideTourLayer();
    else if (!tour.dataset.leaving) {
      tour.hidden = true;
      setTourInert(false);
      document.body.classList.remove('has-gal-tour');
    }
    setDetailsInert(false);
    if (wasLightboxOpen && !wasTourOpen) restoreFocus(lightboxOpener, mainOpen);
    else if (wasTourOpen) restoreFocus(tourOpener, viewAll);
    if (navigation.shouldCloseDetails(tourReturnTarget, false)) {
      tourReturnTarget = 'details';
      global.ChaletDetails?.close();
    }
  }

  function closeTop() {
    if (historyBusy) return;
    const marker = history.state?.__gal;
    if (marker?.session === session && marker.key === key) {
      historyBusy = true;
      history.back();
    } else {
      applyHistoryState(null);
    }
  }

  // Monta o chalé e devolve uma promessa que resolve quando a foto principal está
  // decodificada — o modal de detalhes usa isso para entrar já com a foto em cena.
  function mount(chaletKey, chaletName) {
    key = chaletKey;
    name = chaletName;
    gallery = source.getGallery(chaletKey);
    mainStartIndex = gallery.rooms.find((room) => room.id === 'exterior')?.startIndex ?? 0;
    mainIndex = mainStartIndex;
    tourContent.replaceChildren();
    stopLayer(tour);
    stopLayer(lightbox);
    tour.hidden = true;
    lightbox.hidden = true;
    tourReturnTarget = 'details';
    setTourInert(false);
    setDetailsInert(false);
    document.body.classList.remove('has-gal-tour', 'has-gal-lightbox');
    mainUnderlay.hidden = true;
    showMain(mainStartIndex, false, { prefetch: false });
    requestAnimationFrame(placeMainTrackAtCenter);
    renderRoomCards();
    const ready = revealMainWhenReady();
    ready.then(() => { if (key === chaletKey) idle(() => { if (key === chaletKey) prefetchMainNeighbors(); }); });
    return ready;
  }

  // Intenção de abrir (cursor sobre o card, foco, toque): a foto principal e as capas
  // dos cômodos começam a baixar antes do clique.
  const prefetchedChalets = new Set();
  function prefetch(chaletKey) {
    if (!chaletKey || prefetchedChalets.has(chaletKey)) return;
    prefetchedChalets.add(chaletKey);
    const data = source.getGallery(chaletKey);
    const start = data.rooms.find((room) => room.id === 'exterior')?.startIndex ?? 0;
    warm(mainSrc(data.photos[start])).catch(() => {});
    idle(() => data.rooms.forEach((room) => {
      const cover = room.fotos[0];
      if (cover?.thumb && !cover.placeholder) warm(cover.thumb).catch(() => {});
    }));
  }

  mainPrev.addEventListener('click', () => showMain(mainIndex - 1, true));
  mainNext.addEventListener('click', () => showMain(mainIndex + 1, true));

  function photoAt(index) {
    return gallery.photos[(index + gallery.photos.length) % gallery.photos.length];
  }

  function resetMainTrack() {
    if (mainDragFrame) cancelAnimationFrame(mainDragFrame);
    mainDragFrame = 0;
    mainSettleToken += 1;
    if (mainSettleTimer) window.clearTimeout(mainSettleTimer);
    mainSettleTimer = 0;
    mainOpen.classList.remove('is-dragging', 'is-settling');
    placeMainTrackAtCenter();
  }

  function renderMainDrag(state) {
    if (!state || state.axis !== 'horizontal' || mainOpen.classList.contains('is-settling')) return null;
    const { dx } = state;
    const drag = navigation.mainGalleryDragState(dx, mainOpen.clientWidth);
    state.drag = drag;
    mainOpen.classList.add('is-dragging');
    mainTrack.style.transform = `translate3d(${navigation.mainGalleryTrackOffset(drag.currentX, mainOpen.clientWidth)}px, 0, 0)`;
    return drag;
  }

  function queueMainDrag() {
    if (mainDragFrame) return;
    mainDragFrame = requestAnimationFrame(() => {
      mainDragFrame = 0;
      renderMainDrag(mainSwipeStart);
    });
  }

  function settleMainDrag(state, drag, commit) {
    if (!drag?.step) {
      resetMainTrack();
      return;
    }
    const targetIndex = state.startIndex + drag.step;
    const target = photoAt(targetIndex);
    const canCommit = commit && !target?.placeholder;
    const width = Math.max(1, mainOpen.clientWidth);
    const token = ++mainSettleToken;
    mainOpen.classList.add('is-settling');
    suppressMainOpenClickUntil = performance.now() + 180;

    let completed = false;
    const complete = (event) => {
      if (event && (event.target !== mainTrack || event.propertyName !== 'transform')) return;
      if (completed) return;
      completed = true;
      mainTrack.removeEventListener('transitionend', complete);
      if (mainSettleTimer) window.clearTimeout(mainSettleTimer);
      mainSettleTimer = 0;
      if (token !== mainSettleToken) return;
      mainOpen.classList.remove('is-settling');
      if (canCommit) showMain(targetIndex);
      else resetMainTrack();
    };
    const applyTarget = () => {
      if (token !== mainSettleToken) return;
      mainOpen.classList.remove('is-dragging');
      const settleStep = canCommit ? drag.step : 0;
      mainTrack.style.transform = `translate3d(${navigation.mainGallerySettleOffset(settleStep, width)}px, 0, 0)`;
      if (reduceMotion()) complete();
      else {
        mainTrack.addEventListener('transitionend', complete);
        mainSettleTimer = window.setTimeout(complete, 360);
      }
    };

    requestAnimationFrame(applyTarget);
  }

  function finishMainSwipe(event, cancelled = false) {
    const state = mainSwipeStart;
    if (!state || event.pointerId !== state.pointerId) return;
    mainSwipeStart = null;
    if (state.axis !== 'horizontal') {
      if (state.axis === 'vertical') suppressMainOpenClickUntil = performance.now() + 160;
      return;
    }
    if (!cancelled) state.dx = event.clientX - state.x;
    const drag = renderMainDrag(state);
    const commit = drag?.step && navigation.mainGalleryShouldCommitGesture(drag.currentX, mainOpen.clientWidth, state.velocityX);
    settleMainDrag(state, drag, commit);
  }

  mainOpen.addEventListener('pointerdown', (event) => {
    if (!matchMedia('(max-width: 600px)').matches || mainOpen.classList.contains('is-settling')) return;
    mainSwipeStart = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
      startIndex: mainIndex,
      dx: 0,
      dy: 0,
      axis: null,
      drag: null,
      lastX: event.clientX,
      lastTime: event.timeStamp || performance.now(),
      velocityX: 0
    };
    if (event.pointerType !== 'touch') mainOpen.setPointerCapture?.(event.pointerId);
  });
  mainOpen.addEventListener('pointermove', (event) => {
    const state = mainSwipeStart;
    if (!state || event.pointerId !== state.pointerId) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    state.axis = navigation.mainGalleryGestureAxis(state.axis, dx, dy);
    state.dy = dy;
    if (!state.axis || state.axis === 'vertical') return;
    if (event.cancelable) event.preventDefault();
    const now = event.timeStamp || performance.now();
    const elapsed = now - state.lastTime;
    if (elapsed > 0) state.velocityX = (event.clientX - state.lastX) / elapsed;
    state.lastX = event.clientX;
    state.lastTime = now;
    state.dx = dx;
    queueMainDrag();
  });
  mainOpen.addEventListener('pointerup', (event) => finishMainSwipe(event));
  mainOpen.addEventListener('pointercancel', (event) => finishMainSwipe(event, true));
  mainOpen.addEventListener('touchstart', (event) => {
    if (!matchMedia('(max-width: 600px)').matches || event.touches.length !== 1) return;
    mainTouchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY, axis: null };
  }, { passive: true });
  mainOpen.addEventListener('touchmove', (event) => {
    if (!mainTouchStart || event.touches.length !== 1) return;
    const dx = event.touches[0].clientX - mainTouchStart.x;
    const dy = event.touches[0].clientY - mainTouchStart.y;
    mainTouchStart.axis = navigation.mainGalleryGestureAxis(mainTouchStart.axis, dx, dy);
    if (mainTouchStart.axis === 'horizontal' && event.cancelable) event.preventDefault();
  }, { passive: false });
  mainOpen.addEventListener('touchend', () => { mainTouchStart = null; }, { passive: true });
  mainOpen.addEventListener('touchcancel', () => { mainTouchStart = null; }, { passive: true });
  mainOpen.addEventListener('click', (event) => {
    if (navigation.mainGalleryShouldSuppressClick(performance.now(), suppressMainOpenClickUntil)) {
      event.preventDefault();
      return;
    }
    openTour(null, mainOpen);
  });
  mainCount.addEventListener('click', () => openTour(null, mainCount));
  mainOpen.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showMain(mainIndex - 1, true); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showMain(mainIndex + 1, true); }
  });
  viewAll.addEventListener('click', () => openTour(null, viewAll));
  const tourChromeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(updateHeadingOffset) : null;
  tourChromeObserver?.observe(tourHeader);
  tourChromeObserver?.observe(tourNav);
  window.addEventListener('resize', () => {
    if (!mainSwipeStart && !mainOpen.classList.contains('is-settling')) placeMainTrackAtCenter();
    if (!tour.hidden) { updateHeadingOffset(); layoutAllMosaics(); }
    if (!lightbox.hidden) sizeLightboxImage();
  });
  tourShell.addEventListener('scroll', () => {
    if (navLockRoom) {
      clearTimeout(navLockTimer);
      navLockTimer = setTimeout(releaseActiveRoom, 160);
      return;
    }
    scheduleActiveRoomUpdate();
  }, { passive: true });
  tourShell.addEventListener('scrollend', releaseActiveRoom);
  tourBack.addEventListener('click', closeTop);
  lightboxClose.addEventListener('click', closeTop);
  lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  lightboxNext.addEventListener('click', () => stepLightbox(1));
  lightboxImage.addEventListener('load', () => lightboxImage.classList.remove('is-pending'));
  lightboxImage.addEventListener('error', () => lightboxImage.classList.remove('is-pending'));

  // Gestos no lightbox: a foto segue o dedo. Para o lado troca de foto (por distância
  // ou velocidade); para baixo fecha, com o fundo clareando junto.
  function paintLightboxDrag(drag) {
    if (drag.axis === 'horizontal') {
      lightboxImage.style.transform = `translate3d(${drag.dx}px, 0, 0)`;
      return;
    }
    const down = Math.max(0, drag.dy);
    const progress = Math.min(1, down / 360);
    lightboxImage.style.transform = `translate3d(${drag.dx * .35}px, ${down}px, 0) scale(${1 - progress * .14})`;
    lightboxShade.style.opacity = String(1 - progress * .7);
    lightboxChrome.forEach((element) => { element.style.opacity = String(1 - Math.min(1, progress * 2.4)); });
  }

  function releaseLightboxDrag(drag) {
    const frames = [{ transform: lightboxImage.style.transform || 'none' }, { transform: 'none' }];
    const shadeFrom = lightboxShade.style.opacity === '' ? 1 : Number(lightboxShade.style.opacity);
    lightboxImage.style.transform = '';
    lightboxShade.style.opacity = '';
    lightboxChrome.forEach((element) => { element.style.opacity = ''; });
    if (reduceMotion()) return;
    lightboxNavAnimations = [lightboxImage.animate(frames, { duration: 300, easing: ease })];
    if (drag.axis === 'vertical') {
      lightboxNavAnimations.push(lightboxShade.animate([{ opacity: shadeFrom }, { opacity: 1 }], { duration: 300, easing: ease }));
    }
  }

  lightbox.addEventListener('touchstart', (event) => {
    lightboxDrag = null;
    if (event.touches.length !== 1 || !isShown(lightbox) || lightboxImage.hidden || event.target.closest('button')) return;
    const touch = event.touches[0];
    lightboxDrag = { x: touch.clientX, y: touch.clientY, dx: 0, dy: 0, axis: null, started: false, frame: 0,
      lastX: touch.clientX, lastY: touch.clientY, lastTime: event.timeStamp || performance.now(), velocityX: 0, velocityY: 0 };
  }, { passive: true });
  lightbox.addEventListener('touchmove', (event) => {
    const drag = lightboxDrag;
    if (!drag) return;
    if (event.touches.length !== 1) { lightboxDrag = null; if (drag.started) releaseLightboxDrag(drag); return; }
    const touch = event.touches[0];
    const dx = touch.clientX - drag.x;
    const dy = touch.clientY - drag.y;
    drag.axis = navigation.mainGalleryGestureAxis(drag.axis, dx, dy);
    if (!drag.axis) return;
    if (drag.axis === 'vertical' && !drag.started && dy < 0) { lightboxDrag = null; return; }
    if (event.cancelable) event.preventDefault();
    if (!drag.started) {
      drag.started = true;
      lightboxNavAnimations.forEach((animation) => animation.cancel());
      lightboxNavAnimations = [];
      lightboxGhost.hidden = true;
    }
    const now = event.timeStamp || performance.now();
    const elapsed = now - drag.lastTime;
    if (elapsed > 0) {
      drag.velocityX = (touch.clientX - drag.lastX) / elapsed;
      drag.velocityY = (touch.clientY - drag.lastY) / elapsed;
    }
    drag.lastX = touch.clientX;
    drag.lastY = touch.clientY;
    drag.lastTime = now;
    drag.dx = dx;
    drag.dy = dy;
    if (!drag.frame) drag.frame = requestAnimationFrame(() => { drag.frame = 0; if (lightboxDrag === drag) paintLightboxDrag(drag); });
  }, { passive: false });
  const endLightboxDrag = () => {
    const drag = lightboxDrag;
    lightboxDrag = null;
    if (!drag?.started) return;
    if (drag.frame) cancelAnimationFrame(drag.frame);
    paintLightboxDrag(drag);
    if (drag.axis === 'horizontal') {
      const width = lightboxMedia.clientWidth || innerWidth;
      if (gallery.photos.length > 1 && navigation.mainGalleryShouldCommitGesture(drag.dx, width, drag.velocityX)) {
        stepLightbox(drag.dx < 0 ? 1 : -1, drag.dx);
      } else releaseLightboxDrag(drag);
      return;
    }
    const down = Math.max(0, drag.dy);
    if (down > 110 || (down > 40 && drag.velocityY > .5)) closeTop();
    else releaseLightboxDrag(drag);
  };
  lightbox.addEventListener('touchend', endLightboxDrag, { passive: true });
  lightbox.addEventListener('touchcancel', endLightboxDrag, { passive: true });
  window.addEventListener('popstate', (event) => {
    historyBusy = false;
    if (!key) return;
    applyHistoryState(event.state);
  });
  document.addEventListener('keydown', (event) => {
    const root = isShown(lightbox) ? lightbox : isShown(tour) ? tour : null;
    if (!root) return;
    if (event.key === 'Escape') { event.preventDefault(); closeTop(); return; }
    if (root === lightbox && event.key === 'ArrowLeft') { event.preventDefault(); stepLightbox(-1); return; }
    if (root === lightbox && event.key === 'ArrowRight') { event.preventDefault(); stepLightbox(1); return; }
    if (event.key !== 'Tab') return;
    const items = Array.from(root.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]'))
      .filter((item) => !item.closest('[hidden]'));
    const first = items[0], last = items[items.length - 1];
    if (!first) { event.preventDefault(); root.focus(); return; }
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    else if (!root.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
  });

  global.ChaletGallery = {
    mount,
    prefetch,
    openAll: (trigger = viewAll, options = {}) => openTour(null, trigger, options),
    dismiss: () => applyHistoryState(null),
    isOverlayOpen: () => isShown(tour) || isShown(lightbox)
  };
})(typeof window !== 'undefined' ? window : globalThis);
