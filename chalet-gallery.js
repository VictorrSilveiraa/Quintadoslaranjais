(function attachChaletGallery(global) {
  if (typeof document === 'undefined') return;
  const source = global.ChaletGalleryData;
  const details = document.querySelector('.chalet-modal-backdrop');
  const tour = document.querySelector('.gal-tour');
  const lightbox = document.querySelector('.gal-lightbox');
  if (!source || !details || !tour || !lightbox) return;

  const mainImage = details.querySelector('.chalet-gallery-image');
  const mainPlaceholder = details.querySelector('.gal-main-placeholder');
  const mainOpen = details.querySelector('.gal-main-open');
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
  const session = `quinta-gallery-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let key = null, name = '', gallery = { rooms: [], photos: [] }, mainIndex = 0, mainStartIndex = 0, lightboxIndex = 0;
  let tourOpener = null, lightboxOpener = null, activeRoomId = null, historyBusy = false, touchStart = null, activeRoomFrame = 0;
  let roomSections = [];
  const pendingMosaics = new Set();
  let mosaicLayoutFrame = 0;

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

  function makeMedia(photo, className, lazy = true) {
    if (photo.placeholder) return makePlaceholder(photo, className);
    const image = document.createElement('img');
    image.className = className;
    if (lazy) image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = photo.alt;
    image.src = photo.src;
    return image;
  }

  function showMain(index) {
    if (!gallery.photos.length) return;
    mainIndex = (index + gallery.photos.length) % gallery.photos.length;
    const photo = gallery.photos[mainIndex];
    mainImage.hidden = Boolean(photo.placeholder);
    mainPlaceholder.hidden = !photo.placeholder;
    if (photo.placeholder) {
      mainPlaceholder.className = `gal-main-placeholder gal-placeholder gal-placeholder--${photo.roomId}`;
      mainPlaceholder.setAttribute('aria-label', photo.alt);
      mainPlaceholder.textContent = `Fotos de ${photo.roomTitle} em breve`;
    } else {
      mainImage.src = photo.src;
      mainImage.alt = photo.alt;
    }
    const displayIndex = (mainIndex - mainStartIndex + gallery.photos.length) % gallery.photos.length + 1;
    mainOpen.setAttribute('aria-label', `Abrir tour por fotos do chalé. Foto ${displayIndex} de ${gallery.photos.length}: ${photo.roomTitle}`);
    mainCount.textContent = `${displayIndex} / ${gallery.photos.length}`;
    mainPrev.hidden = mainNext.hidden = gallery.photos.length < 2;
  }

  function makeCover(photo, className) {
    const cover = document.createElement('span');
    cover.className = className;
    cover.append(makeMedia(photo, 'gal-cover-media', false));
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
        if (block.kind === 'feature' && index === 1) {
          const side = document.createElement('div');
          side.className = 'gal-mosaic-side';
          side.style.width = `${block.widths[index]}px`;
          side.append(button, buttons[block.start + index + 1]);
          const lower = buttons[block.start + index + 1];
          lower.style.width = `${block.widths[index + 1]}px`;
          lower.style.height = `${block.heights[index + 1]}px`;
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

  function scrollToRoom(id, smooth) {
    const section = tourContent.querySelector(`#gal-room-${id}`);
    if (!section) return;
    const stickyHeight = tourHeader.offsetHeight + tourNav.offsetHeight + 14;
    const y = section.getBoundingClientRect().top - tourShell.getBoundingClientRect().top + tourShell.scrollTop - stickyHeight;
    tourShell.scrollTo({ top: Math.max(0, y), behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' });
    setActiveRoom(id, smooth);
  }

  function prefetchNeighbors() {
    if (gallery.photos.length < 2) return;
    for (const offset of [-1, 1]) {
      const photo = gallery.photos[(lightboxIndex + offset + gallery.photos.length) % gallery.photos.length];
      if (photo.src) {
        const preload = new Image();
        preload.src = photo.src;
      }
    }
  }

  function showLightbox(index, updateHistory = false) {
    if (!gallery.photos.length) return;
    lightboxIndex = (index + gallery.photos.length) % gallery.photos.length;
    const photo = gallery.photos[lightboxIndex];
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${gallery.photos.length}`;
    lightboxRoom.textContent = photo.roomTitle;
    lightboxImage.hidden = Boolean(photo.placeholder);
    lightboxPlaceholder.hidden = !photo.placeholder;
    if (photo.placeholder) {
      lightboxPlaceholder.className = `gal-lightbox-placeholder gal-placeholder gal-placeholder--${photo.roomId}`;
      lightboxPlaceholder.setAttribute('aria-label', photo.alt);
      lightboxPlaceholder.textContent = `Fotos de ${photo.roomTitle} em breve`;
    } else {
      lightboxImage.src = photo.src;
      lightboxImage.alt = photo.alt;
    }
    lightboxPrev.hidden = lightboxNext.hidden = gallery.photos.length < 2;
    prefetchNeighbors();
    if (updateHistory && history.state?.__gal?.session === session) {
      const state = { ...history.state, __gal: { ...history.state.__gal, index: lightboxIndex } };
      history.replaceState(state, '', `#foto-${lightboxIndex + 1}`);
    }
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

  function openTour(roomId = null, trigger = viewAll) {
    if (!gallery.rooms.length) return;
    if (tour.hidden) {
      tourOpener = trigger;
      renderTour();
      tour.hidden = false;
      updateHeadingOffset();
      layoutAllMosaics();
      tourShell.scrollTop = 0;
      setDetailsInert(true);
      setTourInert(false);
      document.body.classList.add('has-gal-tour');
      pushLayer('tour');
      tourBack.focus({ preventScroll: true });
    }
    requestAnimationFrame(() => {
      if (roomId) scrollToRoom(roomId, false);
      else tourShell.scrollTop = 0;
    });
  }

  function openLightbox(index, trigger) {
    if (!gallery.photos.length) return;
    lightboxOpener = trigger;
    const fromTour = !tour.hidden;
    lightbox.hidden = false;
    showLightbox(index);
    setDetailsInert(true);
    if (fromTour) setTourInert(true);
    document.body.classList.add('has-gal-lightbox');
    pushLayer('lightbox', lightboxIndex, fromTour);
    lightboxClose.focus({ preventScroll: true });
  }

  function restoreFocus(target, fallback) {
    if (target?.isConnected) target.focus({ preventScroll: true });
    else fallback?.focus({ preventScroll: true });
  }

  function applyHistoryState(state) {
    const marker = state?.__gal;
    const valid = marker?.session === session && marker.key === key;
    const wasLightboxOpen = !lightbox.hidden;
    const wasTourOpen = !tour.hidden;
    if (valid && marker.layer === 'lightbox') {
      lightbox.hidden = false;
      if (marker.fromTour) {
        if (!tourContent.childElementCount) renderTour();
        tour.hidden = false;
        updateHeadingOffset();
        layoutAllMosaics();
        setTourInert(true);
        document.body.classList.add('has-gal-tour');
      } else {
        tour.hidden = true;
        document.body.classList.remove('has-gal-tour');
      }
      setDetailsInert(true);
      document.body.classList.add('has-gal-lightbox');
      showLightbox(marker.index);
      lightboxClose.focus({ preventScroll: true });
      return;
    }
    lightbox.hidden = true;
    document.body.classList.remove('has-gal-lightbox');
    if (valid && marker.layer === 'tour') {
      if (!tourContent.childElementCount) renderTour();
      tour.hidden = false;
      updateHeadingOffset();
      layoutAllMosaics();
      setTourInert(false);
      setDetailsInert(true);
      document.body.classList.add('has-gal-tour');
      if (wasLightboxOpen) restoreFocus(lightboxOpener, tourBack);
      else tourBack.focus({ preventScroll: true });
      return;
    }
    tour.hidden = true;
    setTourInert(false);
    setDetailsInert(false);
    document.body.classList.remove('has-gal-tour');
    if (wasLightboxOpen && !wasTourOpen) restoreFocus(lightboxOpener, mainOpen);
    else if (wasTourOpen) restoreFocus(tourOpener, viewAll);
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

  function mount(chaletKey, chaletName) {
    key = chaletKey;
    name = chaletName;
    gallery = source.getGallery(chaletKey);
    mainStartIndex = gallery.rooms.find((room) => room.id === 'exterior')?.startIndex ?? 0;
    mainIndex = mainStartIndex;
    tourContent.replaceChildren();
    tour.hidden = true;
    lightbox.hidden = true;
    setTourInert(false);
    setDetailsInert(false);
    document.body.classList.remove('has-gal-tour', 'has-gal-lightbox');
    showMain(mainStartIndex);
    renderRoomCards();
  }

  mainPrev.addEventListener('click', () => showMain(mainIndex - 1));
  mainNext.addEventListener('click', () => showMain(mainIndex + 1));
  mainOpen.addEventListener('click', () => openTour(null, mainOpen));
  mainOpen.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); showMain(mainIndex - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); showMain(mainIndex + 1); }
  });
  viewAll.addEventListener('click', () => openTour(null, viewAll));
  const tourChromeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(updateHeadingOffset) : null;
  tourChromeObserver?.observe(tourHeader);
  tourChromeObserver?.observe(tourNav);
  window.addEventListener('resize', () => { if (!tour.hidden) { updateHeadingOffset(); layoutAllMosaics(); } });
  tourShell.addEventListener('scroll', scheduleActiveRoomUpdate, { passive: true });
  tourBack.addEventListener('click', closeTop);
  lightboxClose.addEventListener('click', closeTop);
  lightboxPrev.addEventListener('click', () => showLightbox(lightboxIndex - 1, true));
  lightboxNext.addEventListener('click', () => showLightbox(lightboxIndex + 1, true));
  lightbox.addEventListener('touchstart', (event) => {
    if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  lightbox.addEventListener('touchend', (event) => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) showLightbox(lightboxIndex + (dx < 0 ? 1 : -1), true);
    touchStart = null;
  }, { passive: true });
  window.addEventListener('popstate', (event) => {
    historyBusy = false;
    if (!key) return;
    applyHistoryState(event.state);
  });
  document.addEventListener('keydown', (event) => {
    const root = !lightbox.hidden ? lightbox : !tour.hidden ? tour : null;
    if (!root) return;
    if (event.key === 'Escape') { event.preventDefault(); closeTop(); return; }
    if (!lightbox.hidden && event.key === 'ArrowLeft') { event.preventDefault(); showLightbox(lightboxIndex - 1, true); return; }
    if (!lightbox.hidden && event.key === 'ArrowRight') { event.preventDefault(); showLightbox(lightboxIndex + 1, true); return; }
    if (event.key !== 'Tab') return;
    const items = Array.from(root.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]'))
      .filter((item) => !item.closest('[hidden]'));
    const first = items[0], last = items[items.length - 1];
    if (!first) { event.preventDefault(); root.focus(); return; }
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    else if (!root.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
  });

  global.ChaletGallery = { mount, dismiss: () => applyHistoryState(null), isOverlayOpen: () => !tour.hidden || !lightbox.hidden };
})(typeof window !== 'undefined' ? window : globalThis);
