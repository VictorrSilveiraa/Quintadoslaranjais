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
  let activeRequest = null;
  let requestVersion = 0;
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
      unavailable: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M8 3v4M16 3v4M3.5 10h17M10 13.5l4 4M14 13.5l-4 4"/>',
      sparkle: '<path d="M12 2.5c.7 4.1 2.9 6.3 7 7-4.1.7-6.3 2.9-7 7-.7-4.1-2.9-6.3-7-7 4.1-.7 6.3-2.9 7-7Z"/><path d="M19 16.5c.3 1.7 1.3 2.7 3 3-1.7.3-2.7 1.3-3 3-.3-1.7-1.3-2.7-3-3 1.7-.3 2.7-1.3 3-3Z"/>'
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = paths[name] || '';
    return svg;
  }

  const factArtwork = {
    guest: 'assets/chalet-details/guests-watercolor-160.webp',
    bed: 'assets/chalet-details/bed-watercolor-160.webp',
    mountain: 'assets/chalet-details/mountains-watercolor-160.webp',
    leaf: 'assets/chalet-details/leaf-watercolor-160.webp'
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

  // Versões leves (480/960px) que existem ao lado de cada foto da galeria e das capas.
  function coverVariants(src) {
    if (!src || typeof ChaletGalleryData?.variantSrc !== 'function') return null;
    return { thumb: ChaletGalleryData.variantSrc(src, 480), medium: ChaletGalleryData.variantSrc(src, 960) };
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
      image.loading = cardIndex === 0 && slideIndex === 0 ? 'eager' : 'lazy'; image.decoding = 'async';
      if (cardIndex === 0 && slideIndex === 0) image.fetchPriority = 'high';
      // A foto do cartão ocupa 405px no computador e a largura da tela no celular:
      // as versões de 480/960px bastam; o original fica para a galeria.
      const variants = coverVariants(photo.src);
      if (variants) {
        image.sizes = '(max-width: 980px) 100vw, 405px';
        image.srcset = `${variants.thumb} 480w, ${variants.medium} 960w`;
      }
      image.src = variants ? variants.medium : photo.src;
      image.alt = photo.alt || `${photo.room || photo.roomTitle || 'Ambiente'} de ${chalet.name}`;
      image.width = photo.width || 1672; image.height = photo.height || 941;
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
        const { checkin, checkout, adults, children } = results.current;
        const bookingUrl = ChaletCatalog.buildBookingEngineUrl({ checkin, checkout, adults, children, rooms: 1 });
        window.ReservationChoice.open({ chalet, state: results.current, bookingUrl, returnFocus: reserve });
      });
      actions.append(reserve);
    }
    return actions;
  }

  function resultContent(chalet, headingTag = 'h2') {
    const content = make('div', 'search-chalet-content');
    const top = make('div', 'search-card-heading');
    const heading = make(headingTag); heading.id = `result-${chalet.key}`;
    const name = make('button', 'search-chalet-name', chalet.name); name.type = 'button';
    name.setAttribute('aria-haspopup', 'dialog'); name.setAttribute('aria-controls', 'chalet-details-modal');
    name.addEventListener('click', () => ChaletDetails.open(chalet.key, name, results.current));
    heading.append(name);
    top.append(heading, ratingNode(chalet));
    content.append(top, factsNode(chalet), amenitiesNode(chalet));
    return content;
  }

  // "a partir de R$ X / noite": diária de referência; o valor final vem do motor.
  function priceNode(cents, suffix = '') {
    const value = SearchResultsModel.formatNightly(cents);
    if (!value) return null;
    const price = make('p', 'search-price');
    const amount = make('span', 'search-price-value');
    amount.append(make('strong', '', value), ` / noite${suffix}`);
    price.append(make('span', 'search-price-label', 'a partir de'), ' ', amount);
    return price;
  }

  function resultAside(chalet, unavailable, nightly) {
    const aside = make('div', 'search-compact-aside');
    if (unavailable) {
      const conflict = make('p', 'search-conflict');
      conflict.append(uiIcon('unavailable'), make('span', '', SearchResultsModel.shortConflict(chalet.reason)));
      aside.append(conflict);
    }
    else { const price = priceNode(nightly); if (price) aside.append(price); }
    aside.append(actionBlock(chalet, unavailable));
    return aside;
  }

  function card(chalet, { recommended = false, unavailable = false, index = 0, nightly = null } = {}) {
    const article = make('article', `search-chalet${unavailable ? ' search-chalet--unavailable' : ''}${chalet.reason ? ' search-chalet--incompatible' : ''}`);
    article.dataset.chaletResult = chalet.key; article.dataset.resultKind = unavailable ? 'unavailable' : 'available';
    article.style.setProperty('--search-card-order', index);
    const content = resultContent(chalet, unavailable ? 'h3' : 'h2');
    const heading = content.querySelector('h2, h3'); article.setAttribute('aria-labelledby', heading.id);
    const aside = resultAside(chalet, unavailable, nightly);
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
  function comboCard(result, index, recommended) {
    const article = make('article', 'search-combo');
    article.style.setProperty('--search-card-order', index);
    const visual = make('div', 'search-combo-photos');
    visual.style.setProperty('--combo-count', result.chalets.length);
    const content = make('div', 'search-combo-content');
    content.append(make('p', 'search-combo-kicker', `${result.chalets.length} chalés para o seu grupo`));
    const names = result.chalets.map(item => item.nome).join(' + ');
    content.append(make('h2', 'search-combo-title', names));
    content.append(make('p', 'search-combo-description', recommended ? 'Chalés separados que, juntos, acomodam o seu grupo durante toda a estadia.' : 'Também acomodam todo o grupo, em chalés separados.'));
    const price = priceNode(result.nightlyFrom, ` · ${result.chalets.length} chalés`); if (price) content.append(price);
    const allocation = make('div', 'search-combo-allocation');
    result.chalets.forEach((item, position) => {
      const chalet = ChaletCatalog.chaletData[item.id];
      const photo = make('img');
      photo.loading = position ? 'lazy' : 'eager'; photo.decoding = 'async';
      const variants = coverVariants(chalet.cover);
      if (variants) {
        photo.sizes = '(max-width: 980px) 50vw, 240px';
        photo.srcset = `${variants.thumb} 480w, ${variants.medium} 960w`;
      }
      photo.src = variants ? variants.thumb : chalet.cover; photo.alt = `Exterior de ${item.nome}`;
      photo.width = 420; photo.height = 260;
      visual.append(photo);
      const line = make('p', '', `${item.nome} · ${item.hospedesSugeridos} ${item.hospedesSugeridos === 1 ? 'hóspede' : 'hóspedes'}`);
      allocation.append(line);
    });
    content.append(allocation);
    const actions = make('div', 'search-combo-actions');
    if (result.requiresAssistance) content.append(make('p', 'search-combo-note', 'Como cada chalé exige uma reserva separada com adulto, a equipe pode ajudar a organizar este grupo.'));
    else {
      content.append(make('p', 'search-combo-note', 'Os chalés são reservados juntos, em uma única reserva online, ou com a equipe pelo WhatsApp.'));
      const names = result.chalets.map(item => item.nome.replace(/^Chalé\s+/, ''));
      const reserve = make('button', 'search-combo-reserve', `Reservar os ${result.chalets.length} chalés`);
      reserve.type = 'button';
      reserve.setAttribute('aria-haspopup', 'dialog');
      reserve.setAttribute('aria-controls', 'reservation-choice-modal');
      reserve.addEventListener('click', () => window.ReservationChoice.open({
        chalet: { name: names.join(' + '), combo: true, names, covers: result.chalets.map(item => ChaletCatalog.chaletData[item.id]?.cover) },
        state: results.current,
        bookingUrl: result.bookingUrl,
        returnFocus: reserve
      }));
      actions.append(reserve);
    }
    const message = [
      'Olá! Gostaria de consultar uma combinação de chalés na Quinta dos Laranjais.',
      `Check-in: ${results.current.checkin}`, `Check-out: ${results.current.checkout}`,
      `Adultos: ${results.current.adults}; crianças: ${results.current.children}; bebês: ${results.current.babies}; animais: ${results.current.pets}.`,
      ...result.chalets.map(item => `${item.nome}: ${item.adults} adultos, ${item.children} crianças, ${item.babies} bebês e ${item.pets} animais.`)
    ].join('\n');
    const whatsapp = make('a', 'search-combo-whatsapp', 'Pedir ajuda pelo WhatsApp');
    whatsapp.href = `https://wa.me/5588999279960?text=${encodeURIComponent(message)}`;
    whatsapp.target = '_blank'; whatsapp.rel = 'noopener noreferrer'; actions.append(whatsapp);
    content.append(actions); article.append(visual, content); return article;
  }
  function helpLink(text = 'Consultar pelo WhatsApp') {
    const link = make('a', 'search-help-link', text);
    const state = results.current || {};
    const message = `Olá! Gostaria de consultar a disponibilidade da Quinta dos Laranjais de ${state.checkin || 'data a combinar'} a ${state.checkout || 'data a combinar'} para ${state.adults || 1} adultos, ${state.children || 0} crianças, ${state.babies || 0} bebês e ${state.pets || 0} animais.`;
    link.href = `https://wa.me/5588999279960?text=${encodeURIComponent(message)}`;
    link.target = '_blank'; link.rel = 'noopener noreferrer'; return link;
  }
  async function render(state, error) {
    const version = ++requestVersion;
    activeRequest?.abort(); activeRequest = null;
    matches.replaceChildren();
    results.current = error ? null : { ...state };
    form.querySelector('.booking-message').textContent = error;
    if (error) {
      title.textContent = 'Encontre o seu lugar na Quinta.';
      summary.textContent = 'Escolha suas datas e quem vem com você para conhecer as opções.';
      return;
    }
    const nights = ChaletCatalog.stayNights(state.checkin, state.checkout);
    summary.textContent = `${BookingGuests.summarize(state).text} · ${BookingDates.shortDate(state.checkin)} a ${BookingDates.shortDate(state.checkout)} · ${nights} ${nights === 1 ? 'noite' : 'noites'}`;
    title.textContent = 'Buscando sua estadia…';
    const loading = make('div', 'search-availability-loading'); loading.setAttribute('role', 'status'); loading.textContent = 'Consultando os calendários dos chalés…'; matches.append(loading);
    activeRequest = new AbortController();
    let data;
    try { data = await AvailabilityClient.findStay(state, activeRequest.signal); }
    catch (failure) {
      if (version !== requestVersion || failure.name === 'AbortError') return;
      matches.replaceChildren(make('p', 'search-empty', failure.message || 'Não foi possível consultar os calendários agora.'));
      matches.append(helpLink()); title.textContent = 'Disponibilidade a confirmar'; return;
    }
    if (version !== requestVersion) return;
    matches.replaceChildren();
    const singles = data.results.filter(item => item.type === 'single');
    const combos = data.results.filter(item => item.type === 'combo');
    const compatible = singles.map(item => ChaletCatalog.chaletData[item.chalets[0].id]);
    const unknown = new Set(data.unknownChalets || []);
    const occupied = new Set(data.occupiedChalets || []);
    const unavailable = Object.values(ChaletCatalog.chaletData).filter(chalet => !compatible.includes(chalet)).map(chalet => ({ ...chalet, reason: unknown.has(chalet.key) ? 'Calendário temporariamente indisponível. Consulte a Quinta.' : occupied.has(chalet.key) ? 'O chalé está ocupado neste período.' : BookingSearch.reason(chalet, state) || 'Não atende esta busca.' }));
    setResultTitle(data.reason === 'availability_unknown' && !data.results.length ? 'Disponibilidade a confirmar' : combos.length ? `${combos.length} ${combos.length === 1 ? 'combinação para o seu grupo' : 'combinações para o seu grupo'}` : SearchResultsModel.describe({ compatibleCount: compatible.length, incompatibleCount: unavailable.length }).title);
    if (data.results.length && data.dataFreshness === 'stale') matches.append(make('p', 'search-freshness', 'Os calendários não foram atualizados recentemente. Confirme a disponibilidade final na reserva online.'));
    if (data.results.length && data.dataFreshness === 'unknown') matches.append(make('p', 'search-freshness', 'Não foi possível confirmar a disponibilidade de todos os chalés. As opções abaixo usam apenas calendários consultados; fale com a Quinta para conferir as demais.'));
    if (!data.results.length) {
      const reasons = { availability_unknown: 'A disponibilidade não pôde ser confirmada agora.', capacity: 'O grupo excede a capacidade total dos chalés.', insufficient_capacity: 'Os chalés livres não acomodam todo o grupo nessas datas.', no_availability: 'Não há chalés livres durante todo esse período.' };
      matches.append(make('p', 'search-empty', `${reasons[data.reason] || 'Nenhuma opção encontrada.'} Tente outras datas ou fale com a Quinta.`), helpLink());
    }
    // A opção de menor valor vem primeiro, seja chalé único ou combinação.
    const comboFirst = data.results[0]?.type === 'combo';
    const singlesList = () => {
      if (!compatible.length) return;
      const list = make('div', 'search-results-list');
      compatible.forEach((chalet, index) => list.append(card(chalet, { recommended: !comboFirst && index === 0, index, nightly: singles[index].nightlyFrom })));
      matches.append(list);
    };
    const combosList = () => {
      if (!combos.length) return;
      const list = make('div', 'search-results-list');
      combos.forEach((combo, index) => list.append(comboCard(combo, index, comboFirst && index === 0)));
      matches.append(list);
    };
    if (comboFirst) { combosList(); singlesList(); } else { singlesList(); combosList(); }
    function group(label, list, unavailable = false) {
      if (!list.length) return;
      const section = make('section', 'search-unavailable-section');
      section.append(make('h2', '', label));
      const grid = make('div', 'search-results-list');
      list.forEach((chalet, index) => grid.append(card(chalet, { unavailable, index: compatible.length + index })));
      section.append(grid);
      matches.append(section);
    }
    if (data.results.length && !combos.length) group('Outros chalés', unavailable, true);
    if (data.results.length) matches.append(make('p', 'search-results-note', 'Calendários podem mudar entre atualizações. Valores de referência para 2 adultos por chalé, com café da manhã; valor final e disponibilidade são confirmados na reserva online.'));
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
