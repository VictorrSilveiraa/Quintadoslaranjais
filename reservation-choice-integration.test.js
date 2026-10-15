const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = (file) => fs.readFileSync(file, 'utf8');

test('resultados abrem a escolha de canal com chalé, estado e URL próprios', () => {
  const search = read('busca.js');
  assert.match(search, /make\('button', 'search-reserve', 'Reservar'\)/);
  assert.match(search, /ReservationChoice\.open\(\{[\s\S]*?chalet,[\s\S]*?state: results\.current,[\s\S]*?airbnbUrl/);
  assert.doesNotMatch(search, /reserve\.target\s*=\s*'_blank'/);
});

test('detalhes desktop e mobile entregam a reserva ao componente compartilhado', () => {
  const details = read('chalet-details.js');
  const mobile = read('booking-mobile-experience.js');
  assert.match(details, /ReservationChoice\.open\(\{[\s\S]*?chalet: active,[\s\S]*?state,[\s\S]*?airbnbUrl: url,[\s\S]*?returnFocus/);
  assert.match(details, /reservation:\s*\{\s*chalet,\s*state,[\s\S]*?airbnbUrl: url/);
  assert.doesNotMatch(details, /window\.open\(/);
  assert.match(mobile, /submitButton\.textContent = 'RESERVAR'/);
  assert.match(mobile, /closePanel\(false, true, \(\) =>[\s\S]*?ReservationChoice\.open/);
});

test('ações de reserva usam o rótulo curto e a comunicação explica os dois canais', () => {
  const shell = read('booking-shell.js');
  assert.match(shell, /class=\\"chalet-modal-book\\"[^>]*>[\s\S]*?<span>Reservar<\/span>/);
  assert.doesNotMatch(shell, /Reservar no Airbnb/);
  const index = read('index.html');
  assert.match(index, /reserva direta pelo WhatsApp[\s\S]*?Airbnb/);
  for (const file of ['index.html', 'busca.html', 'contato.html', 'experiencias.html', 'gastronomia.html']) {
    assert.doesNotMatch(read(file), />Reservar no Airbnb</);
  }
});

test('links editoriais das avaliações continuam apontando aos anúncios publicados', () => {
  const reviews = read('assets/reviews-data.js');
  assert.match(reviews, /819817143471556212\/reviews\?review_page_entrypoint=show_all/);
  assert.match(reviews, /883176059632724325\/reviews\?review_page_entrypoint=show_all/);
  assert.doesNotMatch(reviews, /1058823188884866940\/reviews\?review_page_entrypoint=show_all/);
});

test('páginas de reserva invalidam o cache dos controladores alterados', () => {
  for (const file of ['index.html', 'busca.html']) {
    const html = read(file);
    assert.match(html, /booking-shell\.js\?v=20261015-reservation-reference/);
    assert.match(html, /chalet-details\.js\?v=20261014-reservation-choice/);
  }
  assert.match(read('index.html'), /booking-mobile-experience\.js\?v=20261014-reservation-choice/);
  assert.match(read('busca.html'), /busca\.js\?v=20261014-reservation-choice/);
});

