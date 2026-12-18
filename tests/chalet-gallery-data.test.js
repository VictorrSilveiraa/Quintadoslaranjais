const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DEV_PLACEHOLDERS, galleries, buildGallery, getGallery, layoutMosaicBlocks } = require('../js/chalet-gallery-data');

test('mantém os cômodos na ordem definida e percorre todas as fotos em sequência', () => {
  const gallery = getGallery('terra');
  assert.deepEqual(gallery.rooms.map((room) => room.id), [
    'exterior', 'quintal', 'quarto', 'banheiro', 'area-de-jantar', 'jardim-frontal'
  ]);
  assert.equal(gallery.photos.length, gallery.rooms.reduce((total, room) => total + room.fotos.length, 0));
  gallery.photos.forEach((photo, index) => assert.equal(photo.index, index));
  gallery.rooms.forEach((room) => assert.equal(gallery.photos[room.startIndex].roomId, room.id));
  assert.equal(gallery.rooms.find((room) => room.id === 'exterior').fotos[0].src,
    'assets/laranja-da-terra/exterior/fachada-banner.webp');
  assert.equal(gallery.rooms.find((room) => room.id === 'banheiro').fotos[0].src,
    'assets/laranja-da-terra/banheiro/banheiro-principal.webp');
  assert.equal(gallery.rooms.find((room) => room.id === 'quintal').fotos[0].src,
    'assets/laranja-da-terra/quintal/banheira-principal.webp');
  assert.equal(gallery.rooms.find((room) => room.id === 'area-de-jantar').fotos[0].src,
    'assets/laranja-da-terra/area-de-jantar/mesa-principal.webp');
  assert.equal(gallery.rooms.find((room) => room.id === 'jardim-frontal').fotos[0].src,
    'assets/laranja-da-terra/jardim-frontal/jardim-principal.webp');
});

test('cômodos com fotos aparecem sem placeholders', () => {
  const gallery = buildGallery(galleries.terra, false);
  assert.deepEqual(gallery.rooms.map((room) => room.id), ['exterior', 'quintal', 'quarto', 'banheiro', 'area-de-jantar', 'jardim-frontal']);
  assert.equal(gallery.photos.length, 68);
});

test('modo de prévia gera três blocos por cômodo vazio e mantém imagens reais', () => {
  assert.equal(DEV_PLACEHOLDERS, true);
  const gallery = buildGallery(galleries.terra, true);
  assert.equal(gallery.rooms.find((room) => room.id === 'banheiro').fotos.length, 12);
  assert.ok(gallery.rooms.find((room) => room.id === 'banheiro').fotos.every((photo) => !photo.placeholder && photo.alt));
  const preview = buildGallery([{ id: 'banheiro', titulo: 'Banheiro completo', fotos: [] }], true);
  assert.equal(preview.rooms.find((room) => room.id === 'banheiro').fotos.length, 3);
  assert.ok(preview.rooms.find((room) => room.id === 'banheiro').fotos.every((photo) => photo.placeholder && photo.alt));
  const realPhotos = gallery.photos.filter((photo) => !photo.placeholder);
  assert.equal(realPhotos.length, 68);
  realPhotos.forEach((photo) => assert.ok(fs.existsSync(path.join(path.join(__dirname, '..'), photo.src))));
});

test('Laranja Lima exibe sete cômodos e todas as fotos reais na ordem cadastrada', () => {
  const gallery = getGallery('lima');
  assert.deepEqual(gallery.rooms.map((room) => room.id), [
    'exterior', 'quarto', 'quintal', 'cozinha', 'banheiro', 'area-de-jantar', 'jardim-frontal'
  ]);
  assert.equal(gallery.photos.length, 80);
  assert.ok(gallery.photos.every((photo) => !photo.placeholder && photo.alt));
  assert.equal(gallery.rooms.find((room) => room.id === 'exterior').fotos[0].src,
    'assets/laranja-lima/exterior/01.webp');
  for (const room of gallery.rooms) {
    assert.ok(room.fotos[0].width > room.fotos[0].height, room.id);
    assert.equal(gallery.photos[room.startIndex].roomId, room.id);
    assert.ok(room.fotos.every((photo) => photo.src.startsWith('assets/laranja-lima/')));
  }
  for (const roomId of ['cozinha', 'quarto', 'banheiro', 'quintal', 'exterior']) {
    const room = gallery.rooms.find((item) => item.id === roomId);
    assert.ok(room.fotos.every((photo) => photo.src.endsWith('.webp')), roomId);
  }
});

test('Tangerina exibe sete cômodos com fotos próprias e cópias dos espaços compartilhados', () => {
  const gallery = getGallery('tangerina');
  assert.deepEqual(gallery.rooms.map((room) => room.id), [
    'exterior', 'quarto', 'quintal', 'cozinha', 'banheiro', 'area-de-jantar', 'jardim-frontal'
  ]);
  assert.equal(gallery.photos.length, 65);
  assert.ok(gallery.photos.every((photo) => !photo.placeholder && photo.alt && /\.(webp|avif)$/.test(photo.src)));
  for (const room of gallery.rooms) {
    assert.ok(room.fotos[0].width > room.fotos[0].height, room.id);
    assert.equal(gallery.photos[room.startIndex].roomId, room.id);
    assert.ok(room.fotos.every((photo) => photo.src.startsWith('assets/chale-tangerina/')));
  }
  for (const id of ['area-de-jantar', 'jardim-frontal']) {
    const photos = gallery.rooms.find((room) => room.id === id).fotos;
    const limaPhotos = getGallery('lima').rooms.find((room) => room.id === id).fotos;
    assert.equal(photos.length, limaPhotos.length);
    photos.forEach((photo, index) => {
      assert.deepEqual(fs.readFileSync(path.join(path.join(__dirname, '..'), photo.src)), fs.readFileSync(path.join(path.join(__dirname, '..'), limaPhotos[index].src)));
    });
  }
});

test('novos chalés preservam índices contínuos e reutilizam os ambientes compartilhados', () => {
  for (const key of ['beija-flor', 'bromelia']) {
    const gallery = getGallery(key);
    gallery.photos.forEach((photo, index) => assert.equal(photo.index, index));
    gallery.rooms.forEach((room) => assert.equal(gallery.photos[room.startIndex].roomId, room.id));
    for (const roomId of ['area-de-jantar', 'jardim-compartilhado']) {
      const room = gallery.rooms.find((item) => item.id === roomId);
      assert.ok(room);
      assert.ok(room.fotos.every((photo) => photo.src.startsWith('assets/laranja-da-terra/')));
    }
  }
});

test('mosaico abre cada cômodo com destaque horizontal e encaixa formatos variados', () => {
  const ratios = [4 / 3, 9 / 16, 3 / 4, 1, 16 / 9, 9 / 16, 3 / 2];
  for (const width of [349, 700, 940]) {
    const gap = width < 600 ? 7 : 10;
    const blocks = layoutMosaicBlocks(ratios, width, gap);
    assert.equal(blocks[0].kind, 'hero');
    assert.equal(blocks[0].start, 0);
    assert.equal(blocks[0].widths[0], width);
    assert.ok(blocks[0].widths[0] > blocks[0].heights[0]);
    assert.equal(blocks.reduce((total, block) => total + block.count, 0), ratios.length);
    blocks.forEach((block, index) => {
      assert.equal(block.start, blocks.slice(0, index).reduce((total, item) => total + item.count, 0));
      assert.ok(block.widths.every((value) => value > 0));
      assert.ok(block.heights.every((value) => value > 0));
      if (block.kind === 'feature') {
        assert.ok(Math.abs(block.widths[0] + block.widths[1] + gap - width) < .01);
        assert.ok(Math.abs(block.heights[1] + block.heights[2] + gap - block.heights[0]) < .01);
      } else if (block.kind === 'pair') {
        assert.ok(Math.abs(block.widths[0] + block.widths[1] + gap - width) < .01);
      }
    });
  }
});

test('mosaico aceita qualquer quantidade de fotos em um cômodo', () => {
  const photos = Array.from({ length: 240 }, (_, index) => ({ src: `assets/quarto/${index}.jpg`, alt: `Foto ${index}`, width: 900, height: 1600 }));
  const gallery = buildGallery([{ id: 'quarto', titulo: 'Quarto', fotos: photos }], false);
  assert.equal(gallery.photos.length, 240);
  const blocks = layoutMosaicBlocks(gallery.photos.map((photo) => photo.width / photo.height), 860, 10);
  assert.equal(blocks.reduce((total, block) => total + block.count, 0), 240);
  assert.equal(blocks.at(-1).start + blocks.at(-1).count, 240);
});

test('mosaico cobre cômodos com uma a oito fotos sem perder posições', () => {
  for (const width of [349, 900]) {
    for (let count = 1; count <= 8; count += 1) {
      const ratios = Array.from({ length: count }, (_, index) => [1.5, .75, 1, .6][index % 4]);
      const blocks = layoutMosaicBlocks(ratios, width, width < 600 ? 7 : 10);
      assert.equal(blocks[0].kind, 'hero');
      assert.deepEqual(blocks.flatMap((block) => Array.from({ length: block.count }, (_, offset) => block.start + offset)),
        Array.from({ length: count }, (_, index) => index));
    }
  }
});

test('imagens cadastradas existem e PNGs mantêm as dimensões declaradas', () => {
  Object.values(galleries).flatMap((rooms) => rooms.flatMap((room) => room.fotos)).forEach((photo) => {
    const bytes = fs.readFileSync(path.join(path.join(__dirname, '..'), photo.src));
    assert.ok(photo.width > 0 && photo.height > 0, photo.src);
    if (photo.src.endsWith('.png')) {
      assert.equal(photo.width, bytes.readUInt32BE(16), photo.src);
      assert.equal(photo.height, bytes.readUInt32BE(20), photo.src);
    }
  });
});
