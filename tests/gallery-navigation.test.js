const test = require('node:test');
const assert = require('node:assert/strict');
const GalleryNavigation = require('../js/chalet-gallery.js');

test('normaliza a origem da galeria para detalhes quando ela não é a busca', () => {
  assert.equal(GalleryNavigation.normalizeReturnTarget('search'), 'search');
  assert.equal(GalleryNavigation.normalizeReturnTarget('details'), 'details');
  assert.equal(GalleryNavigation.normalizeReturnTarget('qualquer'), 'details');
});

test('fecha a camada de detalhes somente ao voltar de uma galeria aberta pela busca', () => {
  assert.equal(GalleryNavigation.shouldCloseDetails('search', false), true);
  assert.equal(GalleryNavigation.shouldCloseDetails('search', true), false);
  assert.equal(GalleryNavigation.shouldCloseDetails('details', false), false);
});

test('detecta cedo o próximo item da galeria em um arraste horizontal', () => {
  assert.equal(GalleryNavigation.mainGallerySwipeStep({ x: 260, y: 150 }, { x: 220, y: 152 }), 1);
  assert.equal(GalleryNavigation.mainGallerySwipeStep({ x: 120, y: 150 }, { x: 160, y: 151 }), -1);
  assert.equal(GalleryNavigation.mainGallerySwipeStep({ x: 260, y: 150 }, { x: 238, y: 152 }), 0);
  assert.equal(GalleryNavigation.mainGallerySwipeStep({ x: 260, y: 150 }, { x: 245, y: 210 }), 0);
});
test('calcula a prévia contínua da próxima foto durante o arraste', () => {
  assert.deepEqual(
    GalleryNavigation.mainGalleryDragState(-96, 320),
    { step: 1, currentX: -96, previewX: 224 }
  );
  assert.deepEqual(
    GalleryNavigation.mainGalleryDragState(80, 320),
    { step: -1, currentX: 80, previewX: -240 }
  );
  assert.equal(GalleryNavigation.mainGalleryShouldCommit(-70, 320), true);
  assert.equal(GalleryNavigation.mainGalleryShouldCommit(-55, 320), false);
});

test('move uma trilha de três fotos sem saltar a imagem central durante o gesto', () => {
  assert.equal(GalleryNavigation.mainGalleryTrackOffset(0, 320), -320);
  assert.equal(GalleryNavigation.mainGalleryTrackOffset(-96, 320), -416);
  assert.equal(GalleryNavigation.mainGalleryTrackOffset(80, 320), -240);
  assert.equal(GalleryNavigation.mainGalleryTrackOffset(-500, 320), -640);
  assert.equal(GalleryNavigation.mainGalleryTrackOffset(500, 320), 0);
});

test('encaixa a trilha no quadro anterior, atual ou seguinte ao terminar o gesto', () => {
  assert.equal(GalleryNavigation.mainGallerySettleOffset(-1, 320), 0);
  assert.equal(GalleryNavigation.mainGallerySettleOffset(0, 320), -320);
  assert.equal(GalleryNavigation.mainGallerySettleOffset(1, 320), -640);
});

test('trava a direção do gesto assim que o movimento fica intencional', () => {
  assert.equal(GalleryNavigation.mainGalleryGestureAxis(null, 3, 2), null);
  assert.equal(GalleryNavigation.mainGalleryGestureAxis(null, 9, 3), 'horizontal');
  assert.equal(GalleryNavigation.mainGalleryGestureAxis(null, 4, 10), 'vertical');
  assert.equal(GalleryNavigation.mainGalleryGestureAxis('vertical', 80, 12), 'vertical');
  assert.equal(GalleryNavigation.mainGalleryGestureAxis('horizontal', 5, 60), 'horizontal');
});

test('bloqueia apenas o clique sintético imediatamente após o arraste', () => {
  assert.equal(GalleryNavigation.mainGalleryShouldSuppressClick(1_100, 1_250), true);
  assert.equal(GalleryNavigation.mainGalleryShouldSuppressClick(1_300, 1_250), false);
});

test('confirma o gesto por distância ou velocidade mesmo quando o navegador cancela o ponteiro', () => {
  assert.equal(GalleryNavigation.mainGalleryShouldCommitGesture(-55, 320, -.1), true);
  assert.equal(GalleryNavigation.mainGalleryShouldCommitGesture(-28, 320, -.45), true);
  assert.equal(GalleryNavigation.mainGalleryShouldCommitGesture(-18, 320, -.2), false);
});
