const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const rootModel = require('./reviews-carousel-model.js');
const assetModel = require('./assets/reviews-carousel-model.js');
const rootController = fs.readFileSync('./reviews-carousel.js', 'utf8');
const assetController = fs.readFileSync('./assets/reviews-carousel.js', 'utf8');
const rootCss = fs.readFileSync('./reviews.css', 'utf8');
const assetCss = fs.readFileSync('./assets/reviews.css', 'utf8');

test('o carrossel de avaliações revela o próximo card e reduz a altura apenas no mobile', () => {
  for (const model of [rootModel, assetModel]) {
    const geometry = model.layout(390);
    assert.ok(geometry.cardWidth < 330, 'o próximo card precisa aparecer no celular');
    assert.equal(geometry.cardsPerView, 1);
  }

  for (const css of [rootCss, assetCss]) {
    const mobile = css.slice(css.lastIndexOf('@media (max-width: 600px)'));
    assert.match(mobile, /\.rv-stage\s*\{[^}]*--rv-card-height:\s*216px/);
    assert.match(mobile, /\.rv-card\s*\{[^}]*padding:\s*18px/);
  }

  for (const controller of [rootController, assetController]) {
    assert.match(controller, /MOBILE_SPEED\s*=\s*1\.12/);
    assert.match(controller, /mobileViewport\.matches\s*\?\s*MOBILE_SPEED\s*:\s*SPEED/);
  }
});
