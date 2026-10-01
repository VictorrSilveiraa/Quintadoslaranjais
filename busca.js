(() => {
  const title = document.querySelector('#search-title');
  const summary = document.querySelector('#search-summary');
  const matches = document.querySelector('#search-matches');
  const form = document.querySelector('.booking-bar');
  form.querySelector('.button-search').textContent = 'Atualizar busca';
  form.querySelector('.booking-intro').remove();
  const results = window.BookingResults = { current: null };
  let renderedQuery = location.search;
  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', ['snow', 'fire', 'paw', 'parking'].includes(name) ? '0 0 32 32' : '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ChaletCatalog.paths[name];
    if (['snow', 'fire', 'paw', 'parking'].includes(name)) svg.classList.add('solid-icon');
    return svg;
  }
  function card(chalet, featured = false) {
    const article = make('article', `search-chalet${featured ? ' search-chalet--featured' : ''}${chalet.reason ? ' search-chalet--incompatible' : ''}`);
    article.dataset.chaletResult = chalet.key;
    const visual = make('div', 'search-chalet-visual');
    const photo = make('img');
    photo.src = chalet.cover; photo.alt = `Chalé ${chalet.name.replace(/^Chalé /, '')}, cercado pelos jardins da Quinta`;
    photo.width = 1672; photo.height = 941; photo.decoding = 'async';
    photo.loading = featured ? 'eager' : 'lazy';
    if (featured) photo.fetchPriority = 'high';
    visual.append(photo);
    if (chalet.key === 'terra') {
      const badge = make('span', 'search-favorite', 'Preferido dos hóspedes');
      const trophy = make('img'); trophy.src = 'assets/guest-favorite-trophy.png'; trophy.alt = ''; trophy.width = 24; trophy.height = 24;
      badge.prepend(trophy); visual.append(badge);
    }
    const content = make('div', 'search-chalet-content');
    const heading = make(featured ? 'h2' : 'h3', '', chalet.name);
    heading.id = `result-${chalet.key}`; article.setAttribute('aria-labelledby', heading.id);
    const rating = make('p', 'search-rating', `${chalet.rating} · ${chalet.reviews} avaliações`);
    const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    star.setAttribute('viewBox', '0 0 24 24'); star.setAttribute('aria-hidden', 'true');
    star.innerHTML = '<path d="m12 2 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z"/>';
    rating.prepend(star); content.append(heading, rating);
    if (featured) {
      content.append(make('p', 'search-description', chalet.description));
      const amenities = make('ul', 'search-amenities'); amenities.setAttribute('aria-label', 'Comodidades em destaque');
      for (const [name, label] of [['coffee', 'Café da manhã'], ['bath', 'Jacuzzi externa'], ['snow', 'Ar-condicionado'], ['wifi', 'Wi-Fi']]) {
        const item = make('li'); item.append(icon(name), make('span', '', label)); amenities.append(item);
      }
      content.append(amenities);
    }
    const fit = make('p', chalet.reason ? 'search-conflict' : 'search-fit', chalet.reason || (featured ? `Cabe todo mundo do seu grupo · Até ${chalet.capacity} hóspedes` : `Acomoda seu grupo · Até ${chalet.capacity} hóspedes`));
    content.append(fit);
    if (featured && (results.current.babies || results.current.pets)) {
      const details = BookingGuests.summarize(results.current).text.split(', ').slice(1).join(' · ');
      content.append(make('p', 'search-group-details', details));
    }
    const actions = make('div', 'search-actions');
    if (!chalet.reason) {
      const reserve = make('a', 'search-reserve', 'Reservar no Airbnb');
      reserve.href = ChaletCatalog.buildReservationUrl(chalet.airbnb, results.current.checkin, results.current.checkout, results.current);
      reserve.target = '_blank'; reserve.rel = 'noopener noreferrer';
      reserve.setAttribute('aria-label', `Reservar ${chalet.name} no Airbnb (abre em nova aba)`);
      actions.append(reserve);
    }
    const details = make('button', 'search-details', 'Ver detalhes'); details.type = 'button';
    details.setAttribute('aria-haspopup', 'dialog'); details.setAttribute('aria-controls', 'chalet-details-modal');
    details.setAttribute('aria-label', `Ver detalhes de ${chalet.name}`);
    details.addEventListener('click', () => ChaletDetails.open(chalet.key, details, results.current));
    actions.append(details); content.append(actions);
    if (!chalet.reason) content.append(make('p', 'search-confirmation', 'Disponibilidade e valores confirmados no Airbnb.'));
    article.append(visual, content);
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
    title.textContent = compatible.length ? 'Encontramos uma ótima opção para você' : state.adults + state.children > 5
      ? 'Nenhum chalé acomoda todo este grupo em uma única unidade'
      : 'Vamos conferir os animais com o anfitrião';
    const nights = ChaletCatalog.stayNights(state.checkin, state.checkout);
    summary.textContent = `${BookingGuests.summarize(state).text} · ${BookingDates.shortDate(state.checkin)} a ${BookingDates.shortDate(state.checkout)} · ${nights} ${nights === 1 ? 'noite' : 'noites'}`;
    if (!compatible.length) matches.append(make('p', 'search-empty', state.pets > 2
      ? 'A quantidade de animais excede o limite de reserva dos chalés. Consulte o anfitrião antes de reservar ou ajuste sua busca.'
      : 'Nossos chalés acomodam até 5 hóspedes, sem contar bebês. Você pode ajustar a busca acima e conhecer os detalhes abaixo.'));
    if (compatible.length) matches.append(card(compatible[0], true));
    function group(label, list) {
      if (!list.length) return;
      const section = make('section', 'search-other');
      section.append(make('h2', '', label));
      list.forEach(chalet => section.append(card(chalet)));
      matches.append(section);
    }
    group('Outras opções para você', compatible.slice(1));
    group('Não acomodam este grupo', incompatible);
  }
  function restore() {
    BookingBar.close();
    ChaletGallery.dismiss();
    ChaletDetails.close();
    renderedQuery = location.search;
    const state = BookingSearch.parse(location.search);
    BookingBar.setState(state);
    render(state, BookingSearch.validate(state, BookingDates.toISO(new Date())));
  }
  document.addEventListener('booking:submit', ({ detail }) => {
    history.pushState(null, '', `busca.html?${BookingSearch.serialize(detail)}`);
    renderedQuery = location.search;
    render(detail, '');
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  window.addEventListener('popstate', () => {
    // Gallery navigation changes only the hash and owns its own focus handling.
    if (location.search !== renderedQuery) { restore(); title.focus({ preventScroll: true }); }
  });
  restore();
})();
