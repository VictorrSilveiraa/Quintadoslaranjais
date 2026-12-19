const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(file, 'utf8');

test('resultados abrem a escolha de canal com chalé, estado e URL próprios', () => {
  const search = read('js/busca.js');
  assert.match(search, /make\('button', 'search-reserve', 'Reservar'\)/);
  assert.match(search, /ReservationChoice\.open\(\{[\s\S]*?chalet,[\s\S]*?state: results\.current,[\s\S]*?bookingUrl/);
  assert.match(search, /buildBookingEngineUrl\(\{[^}]*rooms: 1/);
  assert.match(search, /combo: true, names, covers: result\.chalets\.map/);
  assert.doesNotMatch(search, /chalet\.airbnb/);
  assert.doesNotMatch(search, /reserve\.target\s*=\s*'_blank'/);
});

test('detalhes desktop e mobile entregam a reserva ao componente compartilhado', () => {
  const details = read('js/chalet-details.js');
  const mobile = read('js/booking-mobile-experience.js');
  assert.match(details, /ReservationChoice\.open\(\{[\s\S]*?chalet: active,[\s\S]*?state,[\s\S]*?bookingUrl: url,[\s\S]*?returnFocus/);
  assert.match(details, /reservation:\s*\{\s*chalet,\s*state,[\s\S]*?bookingUrl: url/);
  assert.match(details, /buildBookingEngineUrl\(\{[^}]*rooms: 1/);
  assert.doesNotMatch(details, /airbnb/i);
  assert.doesNotMatch(details, /window\.open\(/);
  assert.match(mobile, /submitButton\.textContent = 'RESERVAR'/);
  assert.match(mobile, /closePanel\(false, true, \(\) =>[\s\S]*?ReservationChoice\.open/);
});

test('calendário indeterminado oferece somente contato no diálogo existente', () => {
  const details = read('js/chalet-details.js');
  const choice = read('js/reservation-choice.js');
  const css = read('css/reservation-choice.css');
  assert.match(details, /availability\.status === 'unknown'[\s\S]*?onlyWhatsApp: true/);
  assert.match(choice, /online\.hidden = Boolean\(onlyWhatsApp\)/);
  assert.match(choice, /!bookingUrl && !onlyWhatsApp/);
  assert.doesNotMatch(choice, /airbnb/i);
  assert.match(css, /\.reservation-choice-online\[hidden\]\s*\{\s*display:\s*none/);
});

test('ações de reserva usam o rótulo curto e a comunicação explica os dois canais', () => {
  const shell = read('js/booking-shell.js');
  assert.match(shell, /class=\\"chalet-modal-book\\"[^>]*>[\s\S]*?<span>Reservar<\/span>/);
  assert.doesNotMatch(shell, /Reservar no Airbnb/);
  const index = read('index.html');
  assert.match(index, /reserva direta pelo WhatsApp, com condição especial, ou concluir a reserva online no sistema oficial da Quinta\./);
  assert.doesNotMatch(index, /continuar pelo anúncio oficial do chalé no Airbnb/);
  for (const file of ['index.html', 'busca.html', 'contato.html', 'experiencias.html', 'gastronomia.html']) {
    assert.doesNotMatch(read(file), />Reservar no Airbnb</);
  }
});

test('links editoriais das avaliações continuam apontando aos anúncios publicados', () => {
  const reviews = read('js/reviews-data.js');
  assert.match(reviews, /819817143471556212\/reviews\?review_page_entrypoint=show_all/);
  assert.match(reviews, /883176059632724325\/reviews\?review_page_entrypoint=show_all/);
  assert.doesNotMatch(reviews, /1058823188884866940\/reviews\?review_page_entrypoint=show_all/);
});

test('páginas de reserva invalidam o cache dos controladores alterados', () => {
  for (const file of ['index.html', 'busca.html']) {
    const html = read(file);
    assert.match(html, /js\/booking-shell\.js\?v=20261218-compartilhar/);
    assert.match(html, /js\/chalet-details\.js\?v=20261218-compartilhar/);
    assert.match(html, /js\/booking-controller\.js\?v=20261219-urls-limpas/);
    assert.match(html, /js\/reservation-choice\.js\?v=20261218-escolha/);
  }
  assert.match(read('index.html'), /js\/booking-mobile-experience\.js\?v=20261218-footer-hide/);
  assert.match(read('busca.html'), /js\/busca\.js\?v=20261219-urls-limpas/);
});

