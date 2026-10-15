(() => {
  const title = document.querySelector('#search-title');
  const summary = document.querySelector('#search-summary');
  const matches = document.querySelector('#search-matches');
  const form = document.querySelector('.booking-bar');
  const submitButton = form.querySelector('.button-search');
  const checkoutIcon = form.querySelector('.booking-field--checkout .booking-field-icon');
  submitButton.innerHTML = '<svg class="search-submit-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/></svg><span>Atualizar busca</span>';
  checkoutIcon.classList.add('booking-field-icon--checkout');
  checkoutIcon.innerHTML = '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17"/><path d="m8.5 15 2 2 4.5-4.5"/>';
  form.querySelector('.booking-intro').remove();
  const results = window.BookingResults = { current: null };
  let renderedQuery = location.search;
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };
  function setResultTitle(text) {
    const countMatch = /^(\d+)\s+(.+)$/.exec(text);
    if (!countMatch) {
      title.textContent = text;
      return;
    }
    const count = make('span', 'search-result-count', countMatch[1]);
    title.replaceChildren(count, document.createTextNode(` ${countMatch[2]}`));
  }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', ['snow', 'fire', 'paw', 'parking'].includes(name) ? '0 0 32 32' : '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ChaletCatalog.paths[name];
    if (['snow', 'fire', 'paw', 'parking'].includes(name)) svg.classList.add('solid-icon');
    return svg;
  }
  function uiIcon(name) {
    const paths = {
      external: '<path d="M13 5h6v6m0-6-9 9"/><path d="M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      previous: '<path d="m15 5-7 7 7 7"/>',
      next: '<path d="m9 5 7 7-7 7"/>',
      sparkle: '<path d="M12 2.5c.7 4.1 2.9 6.3 7 7-4.1.7-6.3 2.9-7 7-.7-4.1-2.9-6.3-7-7 4.1-.7 6.3-2.9 7-7Z"/><path d="M19 16.5c.3 1.7 1.3 2.7 3 3-1.7.3-2.7 1.3-3 3-.3-1.7-1.3-2.7-3-3 1.7-.3 2.7-1.3 3-3Z"/>'
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = paths[name] || '';
    return svg;
  }

  const factArtwork = {
    guest: 'assets/chalet-details/guests-watercolor.png',
    bed: 'assets/chalet-details/bed-watercolor.png',
    mountain: 'assets/chalet-details/mountains-watercolor.png',
    leaf: 'assets/chalet-details/leaf-watercolor.png'
  };

  function ratingNode(chalet) {
    const meta = ChaletCatalog.getListingMeta(chalet);
    const rating = make('p', `search-rating${meta.kind === 'status' ? ' search-rating--status' : ''}`, meta.label);
    if (meta.kind === 'status') return rating;
    const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    star.setAttribute('viewBox', '0 0 24 24'); star.setAttribute('aria-hidden', 'true');
    star.innerHTML = '<path d="m12 2 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z"/>';
    rating.prepend(star);
    return rating;
  }

  function galleryData(chalet) {
    const gallery = ChaletGalleryData.getGallery(chalet.key);
    const preview = SearchResultsModel.galleryPreview(gallery, 4);
    const cover = gallery.photos.find((photo) => photo.src === chalet.cover) || {
      src: chalet.cover, width: 1672, height: 941, alt: `Chalé ${chalet.name.replace(/^Chalé /, '')}, cercado pelos jardins da Quinta`, roomTitle: 'Exterior'
    };
    const photos = [cover, ...preview.photos.filter((photo) => photo.src !== cover.src)].slice(0, 4);
    return { gallery, total: preview.total, photos };
  }

  function openFullGallery(chalet, trigger) {
    ChaletDetails.open(chalet.key, trigger, results.current);
    ChaletGallery.openAll(trigger, { returnTo: 'search' });
  }

  function resultVisual(chalet, recommended, cardIndex) {
    const { total, photos } = galleryData(chalet);
    const visual = make('div', 'search-chalet-visual search-card-carousel');
    visual.tabIndex = 0;
    visual.setAttribute('aria-label', `Prévia de fotos de ${chalet.name}`);
    const track = make('div', 'search-carousel-track');
    const dots = make('div', 'search-carousel-dots');
    let active = 0, touchX = null;
    const slides = photos.map((photo, slideIndex) => {
      const image = make('img', 'search-carousel-image');
      image.src = photo.src;
      image.alt = photo.alt || `${photo.room || photo.roomTitle || 'Ambiente'} de ${chalet.name}`;
      image.width = photo.width || 1672; image.height = photo.height || 941;
      image.loading = cardIndex === 0 && slideIndex === 0 ? 'eager' : 'lazy'; image.decoding = 'async';
      if (cardIndex === 0 && slideIndex === 0) image.fetchPriority = 'high';
      image.hidden = slideIndex !== 0;
      track.append(image);
      const dot = make('button', 'search-carousel-dot');
      dot.type = 'button'; dot.setAttribute('aria-label', `Mostrar foto ${slideIndex + 1} de ${photos.length}`);
      dot.addEventListener('click', () => show(slideIndex));
      dots.append(dot);
      return image;
    });
    const dotButtons = Array.from(dots.children);
    function show(index) {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, item) => { slide.hidden = item !== active; });
      dotButtons.forEach((dot, item) => dot.setAttribute('aria-current', item === active ? 'true' : 'false'));
    }
    show(0);
    visual.append(track);
    if (photos.length > 1) {
      for (const [direction, step] of [['previous', -1], ['next', 1]]) {
        const button = make('button', `search-carousel-arrow search-carousel-arrow--${direction}`);
        button.type = 'button'; button.setAttribute('aria-label', direction === 'previous' ? 'Foto anterior' : 'Próxima foto');
        button.append(uiIcon(direction)); button.addEventListener('click', () => show(active + step)); visual.append(button);
      }
      visual.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault(); show(active + (event.key === 'ArrowRight' ? 1 : -1));
      });
      visual.addEventListener('touchstart', (event) => { touchX = event.touches[0]?.clientX ?? null; }, { passive: true });
      visual.addEventListener('touchend', (event) => {
        if (touchX === null) return;
        const delta = (event.changedTouches[0]?.clientX ?? touchX) - touchX;
        if (Math.abs(delta) > 44) show(active + (delta < 0 ? 1 : -1));
        touchX = null;
      }, { passive: true });
    }
    if (recommended) {
      const labels = make('div', 'search-photo-labels');
      const recommendation = make('span', 'glass search-recommendation', 'Recomendado para você');
      recommendation.prepend(uiIcon('sparkle'));
      labels.append(recommendation);
      visual.append(labels);
    }
    const viewPhotos = make('button', 'glass search-view-photos', 'Ver fotos');
    viewPhotos.type = 'button'; viewPhotos.setAttribute('aria-label', `Ver todas as ${total} fotos de ${chalet.name}`);
    viewPhotos.prepend(uiIcon('grid')); viewPhotos.addEventListener('click', () => openFullGallery(chalet, viewPhotos));
    if (photos.length > 1) visual.append(dots);
    visual.append(viewPhotos);
    return visual;
  }

  function factsNode(chalet) {
    const facts = make('div', 'search-detail-facts');
    facts.setAttribute('aria-label', 'Informações do chalé');
    SearchResultsModel.cardFacts(chalet).forEach(({ icon: name, title: factTitle }) => {
      const item = make('div', 'search-detail-fact');
      const artwork = make('img', 'search-detail-fact-artwork');
      artwork.src = factArtwork[name]; artwork.alt = ''; artwork.width = 30; artwork.height = 30;
      const copy = make('span', 'search-detail-fact-copy');
      copy.append(make('strong', '', factTitle));
      item.append(artwork, copy); facts.append(item);
    });
    return facts;
  }

  function amenitiesNode(chalet) {
    const amenities = make('ul', 'search-amenities'); amenities.setAttribute('aria-label', 'Comodidades em destaque');
    SearchResultsModel.cardAmenities(chalet, results.current, 8).forEach(({ icon: name, label }) => {
      const item = make('li'); item.append(icon(name), make('span', '', label)); amenities.append(item);
    });
    return amenities;
  }

  function actionBlock(chalet, unavailable = false) {
    const actions = make('div', 'search-actions');
    const details = make('button', 'search-details', 'Ver detalhes'); details.type = 'button';
    details.setAttribute('aria-haspopup', 'dialog'); details.setAttribute('aria-controls', 'chalet-details-modal');
    details.setAttribute('aria-label', `Ver detalhes de ${chalet.name}`);
    details.addEventListener('click', () => ChaletDetails.open(chalet.key, details, results.current));
    actions.append(details);
    if (!unavailable) {
      const reserve = make('button', 'search-reserve', 'Reservar');
      reserve.type = 'button';
      reserve.setAttribute('aria-haspopup', 'dialog');
      reserve.setAttribute('aria-controls', 'reservation-choice-modal');
      reserve.setAttribute('aria-label', `Reservar ${chalet.name}`);
      reserve.addEventListener('click', () => {
        const airbnbUrl = ChaletCatalog.buildReservationUrl(chalet.airbnb, results.current.checkin, results.current.checkout, results.current);
        window.ReservationChoice.open({ chalet, state: results.current, airbnbUrl, returnFocus: reserve });
      });
      actions.append(reserve);
    }
    return actions;
  }

  function resultContent(chalet, headingTag = 'h2') {
    const content = make('div', 'search-chalet-content');
    const top = make('div', 'search-card-heading');
    const heading = make(headingTag, '', chalet.name); heading.id = `result-${chalet.key}`;
    top.append(heading, ratingNode(chalet));
    content.append(top, factsNode(chalet), amenitiesNode(chalet));
    return content;
  }

  function resultAside(chalet, unavailable) {
    const aside = make('div', 'search-compact-aside');
    if (unavailable) aside.append(make('p', 'search-conflict', SearchResultsModel.shortConflict(chalet.reason)));
    aside.append(actionBlock(chalet, unavailable));
    return aside;
  }

  function card(chalet, { recommended = false, unavailable = false, index = 0 } = {}) {
    const article = make('article', `search-chalet${unavailable ? ' search-chalet--unavailable' : ''}${chalet.reason ? ' search-chalet--incompatible' : ''}`);
    article.dataset.chaletResult = chalet.key; article.dataset.resultKind = unavailable ? 'unavailable' : 'available';
    article.style.setProperty('--search-card-order', index);
    const content = resultContent(chalet, unavailable ? 'h3' : 'h2');
    const heading = content.querySelector('h2, h3'); article.setAttribute('aria-labelledby', heading.id);
    const aside = resultAside(chalet, unavailable);
    const detailsButton = aside.querySelector('.search-details');
    content.append(aside);
    article.append(resultVisual(chalet, recommended, index), content);
    article.addEventListener('click', (event) => {
      if (event.target.closest('button, a, input, select, textarea')) return;
      if (window.getSelection()?.toString()) return;
      ChaletDetails.open(chalet.key, detailsButton, results.current);
    });
    return article;
  }
  function render(state, error) {
    matches.replaceChildren();
    results.current = error ? null : { ...state };
    form.querySelector('.booking-message').textContent = error;
    if (error) {
      title.textContent = 'Encontre o seu lugar na Quinta.';
      summary.textContent = 'Escolha suas datas e quem vem com você para conhecer as opções.';
      return;
    }
    const { compatible, incompatible } = BookingSearch.rank(state);
    const view = SearchResultsModel.describe({ compatibleCount: compatible.length, incompatibleCount: incompatible.length });
    setResultTitle(view.title);
    const nights = ChaletCatalog.stayNights(state.checkin, state.checkout);
    summary.textContent = `${BookingGuests.summarize(state).text} · ${BookingDates.shortDate(state.checkin)} a ${BookingDates.shortDate(state.checkout)} · ${nights} ${nights === 1 ? 'noite' : 'noites'}`;
    if (!compatible.length) matches.append(make('p', 'search-empty', state.pets > 2
      ? 'A quantidade de animais excede o limite de reserva dos chalés. Consulte o anfitrião antes de reservar ou ajuste sua busca.'
      : 'Nossos chalés acomodam até 5 hóspedes, sem contar bebês. Você pode ajustar a busca acima e conhecer os detalhes abaixo.'));
    if (compatible.length) {
      const list = make('div', 'search-results-list');
      compatible.forEach((chalet, index) => list.append(card(chalet, { recommended: index === 0, index })));
      matches.append(list);
    }
    function group(label, list, unavailable = false) {
      if (!list.length) return;
      const section = make('section', 'search-unavailable-section');
      section.append(make('h2', '', label));
      const grid = make('div', 'search-results-list');
      list.forEach((chalet, index) => grid.append(card(chalet, { unavailable, index: compatible.length + index })));
      section.append(grid);
      matches.append(section);
    }
    group('Indisponíveis para esta busca', incompatible, true);
    if (compatible.length || incompatible.length) matches.append(make('p', 'search-results-note', 'Disponibilidade e valores são confirmados no Airbnb.'));
  }
  function restore() {
    BookingBar.close();
    ChaletGallery.dismiss();
    ChaletDetails.close();
    renderedQuery = location.search;
    const state = BookingSearch.parse(location.search);
    BookingBar.setState(state);
    const error = BookingSearch.validate(state, BookingDates.toISO(new Date()));
    render(state, error);
  }
  document.addEventListener('booking:submit', ({ detail }) => {
    SearchLoading.transition(() => {
      history.pushState(null, '', `busca.html?${BookingSearch.serialize(detail)}`);
      renderedQuery = location.search;
      render(detail, '');
      title.focus({ preventScroll: true });
      title.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  });
  window.addEventListener('popstate', () => {
    // Gallery navigation changes only the hash and owns its own focus handling.
    if (location.search !== renderedQuery) { restore(); title.focus({ preventScroll: true }); }
  });
  SearchLoading.reveal(restore);
})();
