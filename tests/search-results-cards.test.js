const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const search = fs.readFileSync('js/busca.js', 'utf8');
const searchCss = fs.readFileSync('css/busca.css', 'utf8');
const gallery = fs.readFileSync('js/chalet-gallery.js', 'utf8');
const details = fs.readFileSync('js/chalet-details.js', 'utf8');
const galleryCss = fs.readFileSync('css/chalet-gallery.css', 'utf8');

test('todos os resultados usam o mesmo carrossel e a mesma hierarquia', () => {
  assert.match(search, /search-card-carousel/);
  assert.match(search, /SearchResultsModel\.galleryPreview/);
  assert.match(search, /ChaletGallery\.openAll/);
  assert.match(search, /SearchResultsModel\.cardFacts/);
  assert.match(search, /function resultVisual/);
  assert.match(search, /function resultContent/);
  assert.doesNotMatch(search, /function (?:featuredVisual|staticVisual|featuredContent|alternativeContent)/);
  assert.doesNotMatch(search, /search-chalet--(?:featured|alternative)/);
  assert.match(gallery, /openAll/);
});

test('resultados usam metadados compartilhados e não montam avaliações indefinidas', () => {
  assert.match(search, /getListingMeta\(chalet\)/);
  assert.match(search, /search-rating--status/);
  assert.doesNotMatch(search, /`\$\{chalet\.rating\} · \$\{chalet\.reviews\} avaliações`/);
});

test('a galeria retorna o foco para um controle ativo dentro do modal', () => {
  assert.match(search, /ChaletGallery\.openAll\(trigger,/);
  assert.doesNotMatch(search, /ChaletGallery\.openAll\(\);/);
});

test('cards equivalentes usam a área de 1150px e preenchem toda a moldura fotográfica', () => {
  assert.match(searchCss, /search-results\s*\{[\s\S]*?width:\s*min\(1150px,/);
  assert.match(searchCss, /search-controls\s*\{[\s\S]*?width:\s*min\(1150px,\s*calc\(100%\s*-\s*48px\)\)/);
  assert.match(searchCss, /search-chalet\s*\{[\s\S]*?grid-template-columns:\s*405px\s+minmax\(0,\s*1fr\)/);
  assert.match(searchCss, /search-carousel-image\s*\{[\s\S]*?object-fit:\s*cover/);
  assert.match(searchCss, /search-chalet-content\s*\{[\s\S]*?align-content:\s*center/);
  assert.match(search, /cardAmenities\(chalet, results\.current, 8\)/);
  assert.match(search, /search-results-list/);
  assert.doesNotMatch(search, /alternativesTitle/);
});

test('cards quadrados usam ações editoriais alinhadas à direita', () => {
  assert.match(searchCss, /search-chalet\s*\{[\s\S]*?border-radius:\s*0/);
  assert.match(searchCss, /search-compact-aside\s*\{[\s\S]*?border-left:\s*0/);
  assert.match(searchCss, /search-actions\s*\{[\s\S]*?justify-content:\s*flex-end/);
  assert.match(searchCss, /search-details\s*\{[\s\S]*?padding:\s*0\s+0\s+2px;[\s\S]*?border:\s*0;[\s\S]*?border-bottom:\s*1px\s+solid\s+currentColor/);
  assert.match(searchCss, /search-reserve\s*\{[\s\S]*?min-height:\s*48px;[\s\S]*?padding:\s*0\s+18px;[\s\S]*?background:\s*var\(--color-forest\);[\s\S]*?color:\s*#fff/);
  assert.match(searchCss, /search-reserve\s*\{[\s\S]*?font:\s*500\s+12px\/1\.2\s+var\(--font-body\);[\s\S]*?letter-spacing:\s*\.16em;[\s\S]*?text-transform:\s*uppercase/);
  assert.doesNotMatch(search, /reserve\.append\(uiIcon\('external'\)\)/);
  assert.ok(search.indexOf("make('button', 'search-details'") < search.indexOf("make('button', 'search-reserve'"));
});

test('conteúdo e ações formam um único bloco vertical sem vazio intermediário', () => {
  assert.match(search, /content\.append\(aside\);\s*article\.append\(resultVisual\(chalet, recommended, index\), content\)/);
  assert.match(searchCss, /search-chalet-content\s*\{[\s\S]*?align-content:\s*center/);
  assert.match(searchCss, /search-compact-aside\s*\{[\s\S]*?padding:\s*4px\s+0\s+0/);
  assert.doesNotMatch(searchCss, /search-chalet\s*\{[\s\S]*?grid-template-rows:\s*minmax\(0,\s*1fr\)\s+auto/);
});

test('comodidades usam 12px no desktop e preservam a escala compacta no celular', () => {
  assert.match(searchCss, /search-amenities li\s*\{[\s\S]*?font-size:\s*\.75rem/);
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?search-amenities li\s*\{[\s\S]*?font-size:\s*\.6875rem/);
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?search-amenities li:nth-child\(n \+ 5\)\s*\{\s*display:\s*none/);
});

test('no celular o preço fica ao lado do Reservar, sem "Ver detalhes" nos chalés livres', () => {
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?search-compact-aside\s*\{[\s\S]*?display:\s*flex;[\s\S]*?justify-content:\s*space-between;[\s\S]*?border-top:\s*1px solid var\(--color-line\)/);
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?search-actions\s*\{[\s\S]*?display:\s*flex;[\s\S]*?width:\s*auto;/);
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?\.search-chalet:not\(\.search-chalet--unavailable\) \.search-details\s*\{\s*display:\s*none/);
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?search-reserve\s*\{[\s\S]*?min-height:\s*48px;/);
  assert.doesNotMatch(searchCss, /search-reserve\s*\{[^}]*background:\s*transparent/);
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?\.search-conflict\s*\{[^}]*flex:\s*1 1 auto/);
});

test('o nome do chalé abre os detalhes e o aviso de ocupado tem ícone', () => {
  assert.match(search, /make\('button', 'search-chalet-name', chalet\.name\)/);
  assert.match(search, /name\.addEventListener\('click', \(\) => ChaletDetails\.open\(chalet\.key, name, results\.current\)\)/);
  assert.match(search, /conflict\.append\(uiIcon\('unavailable'\)/);
  assert.match(searchCss, /\.search-chalet-name:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--color-accent\)/);
});

test('galeria móvel oculta setas e apresenta Ver fotos como controle editorial claro', () => {
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?search-carousel-arrow\s*\{[\s\S]*?display:\s*none/);
  assert.match(searchCss, /@media \(max-width:\s*767px\)[\s\S]*?search-view-photos\s*\{[\s\S]*?min-height:\s*40px;[\s\S]*?border-radius:\s*0;[\s\S]*?background:\s*var\(--color-surface\);[\s\S]*?color:\s*var\(--color-forest\);[\s\S]*?backdrop-filter:\s*none/);
});

test('galeria usa rótulo curto e preserva a contagem no nome acessível', () => {
  assert.match(search, /make\('button', 'glass search-view-photos', 'Ver fotos'\)/);
  assert.match(search, /`Ver todas as \$\{total\} fotos de \$\{chalet\.name\}`/);
});

test('a busca usa o cabeçalho transparente sobre a hero e o Reservar do cabeçalho compartilhado', () => {
  assert.doesNotMatch(searchCss, /search-page\s+\.button-header\s*\{/);
  assert.match(searchCss, /\.search-hero\s*\{[^}]*height:\s*calc\(clamp\(260px, 26vw, 340px\) \+ var\(--header-h\)\)/);
  assert.match(searchCss, /search-unavailable-section\s*>\s*h2\s*\{[\s\S]*?var\(--font-display\)/);
});

test('a busca abre a galeria com retorno aos resultados e torna o card clicável', () => {
  assert.match(search, /openAll\(trigger,\s*\{\s*returnTo:\s*'search'\s*\}\)/);
  assert.match(search, /article\.addEventListener\('click'/);
  assert.match(search, /ChaletDetails\.open\(chalet\.key, detailsButton, results\.current\)/);
});

test('fatos usam aquarelas menores sem descrições secundárias', () => {
  assert.match(search, /copy\.append\(make\('strong', '', factTitle\)\)/);
  assert.doesNotMatch(search, /make\('small', '', detail\)/);
  assert.match(searchCss, /search-detail-fact-artwork\s*\{[\s\S]*?width:\s*30px;[\s\S]*?height:\s*30px/);
});

test('resultados exibem uma única nota de disponibilidade após as listas', () => {
  assert.match(search, /search-results-note/);
  assert.equal((search.match(/Calendários podem mudar entre atualizações\. Valores de referência para 2 adultos por chalé, com café da manhã; valor final e disponibilidade são confirmados na reserva online\./g) || []).length, 1);
  assert.doesNotMatch(search, /Airbnb/);
  assert.match(search, /Outros chalés/);
});

test('modal padroniza hóspedes e permite títulos de ambientes em duas linhas', () => {
  assert.match(details, /Até \$\{active\.capacity\} hóspedes/);
  assert.doesNotMatch(details, /Até \$\{active\.capacity\} pessoas/);
  assert.match(galleryCss, /gal-room-card-copy strong[\s\S]*?-webkit-line-clamp:\s*2/);
});

test('a busca mostra o valor de referência sem a frase de recomendação', () => {
  assert.doesNotMatch(search, /search-recommendation-note/);
  assert.doesNotMatch(search, /recommendationText/);
  assert.match(search, /search-price/);
  assert.match(search, /make\('span', 'search-price-label', 'a partir de'\)/);
  assert.match(search, /SearchResultsModel\.formatNightly\(/);
  assert.doesNotMatch(searchCss, /\.search-recommendation-note\s*\{/);
  assert.match(searchCss, /\.search-price\s*\{[^}]*flex-direction:\s*column/);
});

test('combinações reservam todos os chalés de uma vez pelo motor', () => {
  assert.doesNotMatch(search, /search-combo-airbnb|deepLinks/);
  assert.match(search, /make\('button', 'search-combo-reserve', `Reservar os \$\{result\.chalets\.length\} chalés`\)/);
  assert.match(search, /ReservationChoice\.open\(\{[\s\S]*?combo: true[\s\S]*?bookingUrl: result\.bookingUrl/);
  assert.match(search, /Também acomodam todo o grupo, em chalés separados\./);
});

test('fotos da combinação ficam dentro da própria área, sem cobrir o texto no celular', () => {
  assert.match(searchCss, /\.search-combo-photos\s*\{[^}]*grid-template-rows:\s*minmax\(0,\s*1fr\)[^}]*overflow:\s*hidden/);
});

test('preço da combinação pode quebrar linha em celulares estreitos', () => {
  assert.match(searchCss, /\.search-combo-content \.search-price\s*\{[^}]*white-space:\s*normal/);
});

test('a barra de reserva da home não manda confirmar no Airbnb', () => {
  const controller = fs.readFileSync('js/booking-controller.js', 'utf8');
  assert.doesNotMatch(controller, /Airbnb/);
  assert.match(controller, /Confirme a disponibilidade final na reserva online\./);
});
