const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { galleries, getGallery, variantSrc } = require('../js/chalet-gallery-data.js');

const read = (file) => fs.readFileSync(path.join(path.join(__dirname, '..'), file), 'utf8');

test('toda foto da galeria tem versões leves de 480px e 960px ao lado do original', () => {
  for (const [key, rooms] of Object.entries(galleries)) {
    for (const room of rooms) {
      for (const photo of room.fotos) {
        if (!photo.src) continue;
        const original = fs.statSync(path.join(path.join(__dirname, '..'), photo.src)).size;
        for (const size of [480, 960]) {
          const file = path.join(path.join(__dirname, '..'), variantSrc(photo.src, size));
          assert.ok(fs.existsSync(file), `${key}: falta ${variantSrc(photo.src, size)} (rode node scripts/generate-gallery-variants.cjs)`);
          if (size === 480) assert.ok(fs.statSync(file).size < original, `${variantSrc(photo.src, 480)} deve ser menor que o original`);
        }
      }
    }
  }
});

test('o modelo da galeria expõe miniatura e versão média de cada foto', () => {
  const photo = getGallery('terra').photos.find((item) => item.src);
  assert.equal(photo.thumb, variantSrc(photo.src, 480));
  assert.equal(photo.medium, variantSrc(photo.src, 960));
  assert.match(photo.thumb, /-480\.webp$/);
  assert.equal(variantSrc('assets/x/foto.avif', 960), 'assets/x/foto-960.webp');
});

test('capas de cômodo usam miniaturas e o mosaico escolhe a variante pela largura do bloco', () => {
  const gallery = read('js/chalet-gallery.js');
  assert.match(gallery, /makeMedia\(photo, 'gal-cover-media', false, 'thumb'\)/);
  assert.match(gallery, /image\.srcset = `\$\{photo\.thumb\} 480w, \$\{photo\.medium\} 960w/);
  assert.match(gallery, /function sizeMosaicImage\(button, width\)/);
  assert.match(gallery, /function fadeInWhenLoaded\(image, photo\)/);
});

test('o modal entra coordenado com a foto e sai mais curto, tudo interrompível', () => {
  const details = read('js/chalet-details.js');
  const css = read('css/chalet-details.css');
  assert.doesNotMatch(css, /@keyframes chalet-modal-in/);
  assert.match(details, /function playEntrance\(photoReady\)/);
  assert.match(details, /const photoReady = window\.ChaletGallery\.mount\(key, active\.name\)/);
  assert.match(details, /setTimeout\(resolve, 140\)/);
  assert.match(details, /prefers-reduced-motion: reduce/);
  assert.match(details, /stopEntrance\(\);\s*const phone/);
  assert.match(details, /window\.ChaletGallery\?\.prefetch\?\.\(chaletKey\)/);
});

test('tour e lightbox animam entrada e saída e só somem da página no fim da saída', () => {
  const gallery = read('js/chalet-gallery.js');
  const css = read('css/chalet-gallery.css');
  assert.match(gallery, /function playTourEnter\(\)/);
  assert.match(gallery, /function hideTourLayer\(\)/);
  assert.match(gallery, /function hideLightboxLayer\(\)/);
  assert.match(gallery, /function zoomFrames\(fromRect, toRect\)/);
  assert.match(gallery, /function stepLightbox\(step, dragOffset = 0\)/);
  assert.match(gallery, /const isShown = \(layer\) => !layer\.hidden && !layer\.dataset\.leaving/);
  assert.match(gallery, /isOverlayOpen: \(\) => isShown\(tour\) \|\| isShown\(lightbox\)/);
  assert.match(css, /\.gal-lightbox-shade\s*\{[^}]*background:\s*var\(--color-primary-dark\)/);
  assert.match(css, /\.gal-main-open\.is-pending \.chalet-gallery-slide--current\s*\{\s*opacity:\s*0;/);
});
