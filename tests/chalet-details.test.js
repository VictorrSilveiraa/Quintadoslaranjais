const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chaletData, validateReservationDates, buildReservationUrl, stayNights, compactMonthGrid, eventCameFrom, modalBookingState, factArtworkFor } = require('../js/chalet-details.js');
const BookingDates = require('../js/booking-dates.js');

test('Tangerina compartilha capacidade, comodidades e espaço com Laranja Lima, com localização própria', () => {
  const lima = chaletData.lima, tangerina = chaletData.tangerina;
  assert.equal(tangerina.capacity, 5);
  assert.equal(tangerina.petCapacity, lima.petCapacity);
  assert.equal(tangerina.description, lima.description);
  assert.deepEqual(tangerina.facts, lima.facts);
  assert.deepEqual(tangerina.amenities, lima.amenities);
  assert.deepEqual(tangerina.story.sections, lima.story.sections);
  assert.match(tangerina.story.intro, /Chalé Tangerina/);
  assert.match(tangerina.story.intro, /Sítio Tabatinga/);
  assert.match(tangerina.story.intro, /500 m/);
  assert.equal(tangerina.airbnb, 'https://www.airbnb.com.br/rooms/1058823188884866940');
  const reservation = new URL(buildReservationUrl(tangerina.airbnb, '2026-10-01', '2026-10-05', { adults: 2, children: 1, babies: 0, pets: 1 }));
  assert.equal(reservation.pathname, '/rooms/1058823188884866940');
  assert.equal(reservation.searchParams.get('check_in'), '2026-10-01');
  assert.equal(reservation.searchParams.get('guests'), '3');
  assert.equal(reservation.searchParams.get('pets'), '1');
});

test('exige uma estadia futura com saída posterior à entrada', () => {
  assert.match(validateReservationDates('', '', '2026-09-29'), /check-in/);
  assert.match(validateReservationDates('2026-09-28', '2026-09-30', '2026-09-29'), /check-in/);
  assert.match(validateReservationDates('2026-09-29', '2026-09-29', '2026-09-29'), /check-out/);
  assert.equal(validateReservationDates('2026-09-29', '2026-09-30', '2026-09-29'), '');
});

test('leva datas e hóspedes ao anúncio correto do Airbnb', () => {
  const url = new URL(buildReservationUrl(
    'https://www.airbnb.com.br/rooms/883176059632724325',
    '2026-10-01', '2026-10-05', { adults: 2, children: 1, babies: 1, pets: 1 }
  ));
  assert.equal(url.pathname, '/rooms/883176059632724325');
  assert.equal(url.searchParams.get('check_in'), '2026-10-01');
  assert.equal(url.searchParams.get('check_out'), '2026-10-05');
  assert.equal(url.searchParams.get('guests'), '3');
  assert.equal(url.searchParams.get('adults'), '2');
  assert.equal(url.searchParams.get('children'), '1');
  assert.equal(url.searchParams.get('infants'), '1');
  assert.equal(url.searchParams.get('pets'), '1');
});

test('conta as noites mesmo quando o intervalo muda de mês ou ano', () => {
  assert.equal(stayNights('2026-10-05', '2026-10-09'), 4);
  assert.equal(stayNights('2026-12-30', '2027-01-02'), 3);
  assert.equal(stayNights('2028-02-28', '2028-03-01'), 2);
  assert.equal(stayNights('2026-10-09', '2026-10-05'), 0);
});

test('remove semanas inteiras vazias do fim do mês no calendário', () => {
  const october = compactMonthGrid(BookingDates.monthGrid(2026, 9));
  const november = compactMonthGrid(BookingDates.monthGrid(2026, 10));
  assert.equal(october.length, 35);
  assert.equal(november.length, 35);
  assert.equal(october.at(-1).iso, '2026-10-31');
});

test('um clique em dia redesenhado continua sendo reconhecido como clique no calendário', () => {
  const detachedDay = {}, calendar = {}, backdrop = {}, trigger = {};
  const click = { target: detachedDay, composedPath: () => [detachedDay, calendar, backdrop] };
  assert.equal(eventCameFrom(click, calendar, [trigger]), true);
  assert.equal(eventCameFrom(click, trigger), false);
  assert.equal(eventCameFrom({ target: trigger, composedPath: () => [trigger, backdrop] }, calendar, [trigger]), true);
});

test('detalhes abertos diretamente começam sem datas e resultados preservam a busca explícita', () => {
  assert.deepEqual(modalBookingState(), {
    checkin: '', checkout: '', adults: 1, children: 0, babies: 0, pets: 0
  });

  const search = {
    checkin: '2026-10-08', checkout: '2026-10-12', adults: 2, children: 1, babies: 1, pets: 1
  };
  assert.deepEqual(modalBookingState(search), search);
  assert.notEqual(modalBookingState(search), search);
});

test('os destaques dos cinco chalés usam as aquarelas correspondentes', () => {
  const expected = {
    guest: 'assets/chalet-details/guests-watercolor-160.webp',
    bed: 'assets/chalet-details/bed-watercolor-160.webp',
    mountain: 'assets/chalet-details/mountains-watercolor-160.webp',
    leaf: 'assets/chalet-details/leaf-watercolor-160.webp'
  };

  for (const [glyph, source] of Object.entries(expected)) {
    assert.equal(factArtworkFor(glyph), source);
    assert.equal(fs.existsSync(path.join(path.join(__dirname, '..'), source)), true, `${source} deve existir`);
    // Exibidas com até 62px: nada de PNG de 1,5 MB a cada abertura do modal.
    assert.ok(fs.statSync(path.join(path.join(__dirname, '..'), source)).size < 20_000, `${source} deve ser leve`);
  }

  assert.deepEqual(chaletData.lima.facts.map(([glyph]) => factArtworkFor(glyph)), [expected.guest, expected.bed, expected.mountain]);
  assert.deepEqual(chaletData.terra.facts.map(([glyph]) => factArtworkFor(glyph)), [expected.guest, expected.bed, expected.leaf]);
  assert.deepEqual(chaletData.tangerina.facts.map(([glyph]) => factArtworkFor(glyph)), [expected.guest, expected.bed, expected.mountain]);
  assert.deepEqual(chaletData['beija-flor'].facts.map(([glyph]) => factArtworkFor(glyph)), [expected.guest, expected.bed, expected.leaf]);
  assert.deepEqual(chaletData.bromelia.facts.map(([glyph]) => factArtworkFor(glyph)), [expected.guest, expected.bed, expected.leaf]);
});

test('a faixa de destaques dimensiona e alinha as aquarelas de forma responsiva', () => {
  const script = fs.readFileSync(path.join(path.join(__dirname, '..'), 'js/chalet-details.js'), 'utf8');
  const css = fs.readFileSync(path.join(path.join(__dirname, '..'), 'css/chalet-details.css'), 'utf8');

  assert.match(script, /className = 'chalet-modal-fact-artwork'/);
  assert.match(script, /image\.alt = ''/);
  assert.match(script, /image\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(css, /\.chalet-modal-fact-artwork\s*\{[^}]*object-fit:\s*contain/s);
  assert.match(css, /@media\s*\(max-width:\s*700px\)[\s\S]*\.chalet-modal-fact-artwork/);
});

test('mantém o resumo de hóspedes do modal em peso regular', () => {
  const css = fs.readFileSync(path.join(path.join(__dirname, '..'), 'css/chalet-details.css'), 'utf8');
  assert.match(css, /\.chalet-modal-guest-trigger > strong\s*\{[^}]*font-weight:\s*400/);
});

test('a composição mobile dos detalhes prioriza galeria, ficha editorial e ação flutuante sem afetar o desktop', () => {
  const shell = fs.readFileSync(path.join(path.join(__dirname, '..'), 'js/booking-shell.js'), 'utf8');
  const details = fs.readFileSync(path.join(path.join(__dirname, '..'), 'js/chalet-details.js'), 'utf8');
  const detailsCss = fs.readFileSync(path.join(path.join(__dirname, '..'), 'css/chalet-details.css'), 'utf8');
  const gallery = fs.readFileSync(path.join(path.join(__dirname, '..'), 'js/chalet-gallery.js'), 'utf8');
  const galleryCss = fs.readFileSync(path.join(path.join(__dirname, '..'), 'css/chalet-gallery.css'), 'utf8');

  assert.ok(shell.includes('chalet-gallery-count gal-mobile-counter'));
  assert.ok(shell.includes('chalet-modal-mobile-availability'));
  assert.ok(gallery.includes("mainCount.addEventListener('click', () => openTour(null, mainCount))"));
  assert.ok(details.includes("mobileAvailability.addEventListener('click'"));
  assert.ok(details.includes("openCalendar('checkin', true)"));
  assert.ok(details.includes('[...dateTriggers, mobileAvailability]'));
  assert.ok(detailsCss.includes('.chalet-modal-top, .chalet-modal-left, .chalet-modal-right { display: contents; }'));
  assert.ok(detailsCss.includes('position: fixed;'));
  assert.ok(detailsCss.includes('.chalet-modal-availability { display: none; }'));
  assert.match(detailsCss, /\.chalet-modal-mobile-availability\s*\{[^}]*border-radius:\s*0;/);
  assert.ok(galleryCss.includes('.gal-mobile-counter {'));
  assert.ok(galleryCss.includes('.gal-view-all { display: none; }'));
});

test('o CTA móvel do detalhe é uma camada irmã do modal rolável', () => {
  const shell = fs.readFileSync('./js/booking-shell.js', 'utf8');
  const detailsCss = fs.readFileSync('./css/chalet-details.css', 'utf8');

  assert.ok(shell.includes('</section>\\n      <button class=\\"chalet-modal-mobile-availability\\"'));
  assert.ok(detailsCss.includes('.chalet-modal.has-chalet-picker + .chalet-modal-mobile-availability,'));
});

test('o cabeçalho móvel dos detalhes agrupa nome e metadados, e move ambientes após a descrição', () => {
  const shell = fs.readFileSync('./js/booking-shell.js', 'utf8');
  const details = fs.readFileSync('./js/chalet-details.js', 'utf8');
  const detailsCss = fs.readFileSync('./css/chalet-details.css', 'utf8');
  const galleryCss = fs.readFileSync('./css/chalet-gallery.css', 'utf8');

  assert.ok(shell.includes('chalet-modal-title-row'));
  assert.ok(shell.includes('chalet-modal-review-count'));
  assert.match(details, /getListingMeta\(active\)/);
  assert.match(details, /is-status/);
  assert.match(detailsCss, /\.chalet-modal-title-row\s*\{ order: 2;/);
  assert.match(detailsCss, /\.gal-room-grid\s*\{[\s\S]*?order: 4;/);
  assert.match(galleryCss, /\.chalet-modal \.gal-room-grid\s*\{[\s\S]*?height: auto !important;/);
});

test('a galeria móvel usa fotografia de 350px e preserva a transição arredondada', () => {
  const detailsCss = fs.readFileSync('./css/chalet-details.css', 'utf8');
  const galleryCss = fs.readFileSync('./css/chalet-gallery.css', 'utf8');

  assert.match(detailsCss, /\.chalet-gallery-stage\s*\{[\s\S]*?height:\s*350px;[\s\S]*?aspect-ratio:\s*auto;/);
  assert.match(detailsCss, /\.chalet-modal::before\s*\{[\s\S]*?border-radius:\s*24px 24px 0 0;/);
  assert.match(detailsCss, /\.chalet-modal::before\s*\{[\s\S]*?top:\s*326px;/);
  assert.match(galleryCss, /\.gal-mobile-counter\s*\{[\s\S]*?min-width:\s*0;[\s\S]*?font:\s*600 11px\/1/);
  assert.match(galleryCss, /\.chalet-gallery-nav,[\s\S]*?\.chalet-modal-close\s*\{[\s\S]*?width:\s*40px;[\s\S]*?height:\s*40px;/);
});

test('o cabeçalho móvel restaura o rótulo do chalé e a foto principal responde ao gesto horizontal', () => {
  const detailsCss = fs.readFileSync('./css/chalet-details.css', 'utf8');
  const galleryCss = fs.readFileSync('./css/chalet-gallery.css', 'utf8');
  const gallery = fs.readFileSync('./js/chalet-gallery.js', 'utf8');

  assert.match(detailsCss, /\.chalet-modal-kicker\s*\{[\s\S]*?display:\s*block;[\s\S]*?order:\s*2;/);
  assert.match(detailsCss, /\.chalet-modal-meta\s*\{[\s\S]*?border-radius:\s*2px;[\s\S]*?box-shadow:\s*none;/);
  assert.match(galleryCss, /\.gal-main-open\s*\{[^}]*touch-action:\s*pan-y pinch-zoom;/);
  assert.match(gallery, /mainOpen\.addEventListener\('pointerdown'/);
  assert.match(gallery, /mainOpen\.addEventListener\('pointerup'/);
  assert.match(gallery, /function renderMainDrag\(state\)/);
});
test('a galeria móvel pré-carrega as fotos vizinhas e conclui a troca após o gesto', () => {
  const gallery = fs.readFileSync('./js/chalet-gallery.js', 'utf8');

  assert.match(gallery, /function prefetchMainNeighbors\(index = mainIndex\)/);
  assert.match(gallery, /mainOpen\.addEventListener\('pointermove'/);
  assert.match(gallery, /function settleMainDrag\(state, drag, commit\)/);
  assert.match(gallery, /requestAnimationFrame/);
});

test('a foto móvel usa uma trilha contínua de três quadros e só recicla após a transição', () => {
  const galleryCss = fs.readFileSync('./css/chalet-gallery.css', 'utf8');
  const gallery = fs.readFileSync('./js/chalet-gallery.js', 'utf8');

  assert.match(gallery, /mainTrack\.append\(mainPreview, mainImage, mainNextImage\)/);
  assert.match(galleryCss, /\.chalet-gallery-track\s*\{[\s\S]*?display:\s*flex;[\s\S]*?width:\s*300%;/);
  assert.match(galleryCss, /\.gal-main-open\.is-dragging\s+\.chalet-gallery-track\s*\{[\s\S]*?transition:\s*none;/);
  assert.match(gallery, /navigation\.mainGalleryDragState\(dx, mainOpen\.clientWidth\)/);
  assert.match(gallery, /navigation\.mainGalleryShouldCommitGesture\(drag\.currentX, mainOpen\.clientWidth, state\.velocityX\)/);
  assert.match(gallery, /requestAnimationFrame\(applyTarget\)/);
  assert.match(galleryCss, /\.gal-main-open:hover img\s*\{\s*transform:\s*none;/);
  assert.match(gallery, /mainTrack\.addEventListener\('transitionend', complete\)/);
  assert.match(gallery, /function renderMainSlides\(\)/);
  assert.match(gallery, /image\.decode\?\.\(\)\.catch/);
  assert.match(gallery, /warmAt\(\[-1, 1\]\)/);
  assert.match(gallery, /idle\(\(\) => \{ if \(key\) warmAt\(isPhone\(\) \? \[-2, 2\] : \[-3, -2, 2, 3\]\)/);
});

test('no desktop a trilha mantém somente a foto atual visível ao abrir os detalhes', () => {
  const galleryCss = fs.readFileSync('./css/chalet-gallery.css', 'utf8');

  assert.match(
    galleryCss,
    /\.gal-main-open \.chalet-gallery-slide--previous,\s*\.gal-main-open \.chalet-gallery-slide--next\s*\{\s*display:\s*none;/
  );
});
