const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chaletData, getListingMeta } = require('../js/chalet-data.js');
const { getGallery } = require('../js/chalet-gallery-data.js');

const root = path.join(__dirname, '..');
const homeHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const homeCss = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
const searchHtml = fs.readFileSync(path.join(root, 'busca.html'), 'utf8');
const experiencesHtml = fs.readFileSync(path.join(root, 'experiencias.html'), 'utf8');
const contactHtml = fs.readFileSync(path.join(root, 'contato.html'), 'utf8');

test('páginas versionam os assets alterados dos refinamentos dos chalés intimistas', () => {
  const stylesheetRelease = '20261218-home-motion';
  const chaletDataRelease = '20261218-motor';
  const chaletGalleryRelease = '20261218-modal-motion';
  const reservationRelease = '20261014-reservation-choice';

  for (const html of [homeHtml, searchHtml, experiencesHtml, contactHtml]) {
    assert.match(html, new RegExp(`styles\\.css\\?v=${stylesheetRelease}`));
  }

  for (const html of [homeHtml, searchHtml]) {
    assert.match(html, new RegExp(`chalet-data\\.js\\?v=${chaletDataRelease}`));
    assert.match(html, new RegExp(`chalet-gallery-data\\.js\\?v=${chaletGalleryRelease}`));
  }

  assert.match(searchHtml, /css\/busca\.css\?v=20261218-site-menu/);
  assert.match(searchHtml, /js\/busca\.js\?v=20261218-fotos-leves/);
});

test('assets dos novos chalés usam caminhos normalizados e capas válidas', () => {
  [
    'assets/chale-beija-flor/exterior/capa.webp',
    'assets/chale-bromelia/exterior/capa.webp'
  ].forEach((relativePath) => {
    const assetPath = path.join(root, relativePath);
    assert.equal(fs.existsSync(assetPath), true, `${relativePath} deve existir`);
    assert.ok(fs.statSync(assetPath).size > 0, `${relativePath} deve ter conteúdo`);
  });
});

test('metadados de apresentação distinguem avaliações reais do estado Novo', () => {
  assert.deepEqual(getListingMeta(chaletData.terra), {
    kind: 'rating', rating: '5,0', reviews: 21, label: '5,0 · 21 avaliações'
  });
  assert.deepEqual(getListingMeta(chaletData.lima), {
    kind: 'rating', rating: '5,0', reviews: 14, label: '5,0 · 14 avaliações'
  });
  for (const key of ['tangerina', 'beija-flor', 'bromelia']) {
    assert.deepEqual(getListingMeta(chaletData[key]), {
      kind: 'status', label: 'Novo'
    });
  }
});

test('home apresenta cinco chalés em ordem e identifica os novos sem avaliações fictícias', () => {
  const homeCards = Array.from(homeHtml.matchAll(/<article class="chalet-card(?:[^\"]*)"[\s\S]*?<\/article>/g), ([card]) => card);
  assert.equal(homeCards.length, 5);
  assert.deepEqual(
    homeCards.map((card) => card.match(/data-chalet="([^"]+)"/)?.[1]),
    ['lima', 'terra', 'tangerina', 'beija-flor', 'bromelia']
  );
  for (const key of ['tangerina', 'beija-flor', 'bromelia']) {
    const card = homeCards.find((item) => item.includes(`data-chalet="${key}"`));
    assert.match(card, /class="chalet-status"[^>]*>Novo</);
    assert.doesNotMatch(card, /icon-star|avaliações/);
    assert.match(card, /loading="lazy"/);
    assert.match(card, /decoding="async"/);
    assert.match(card, /width="960" height="\d+"/);
  }
});

test('os novos chalés resumem a estadia em duas linhas e informam duas camas', () => {
  for (const key of ['beija-flor', 'bromelia']) {
    const card = Array.from(homeHtml.matchAll(/<article class="chalet-card(?:[^\"]*)"[\s\S]*?<\/article>/g), ([item]) => item)
      .find((item) => item.includes(`data-chalet="${key}"`));
    assert.match(card, /chalet-card--intimate/);
    assert.match(card, /<li>[\s\S]*?>2 camas<\/li>/);
    assert.doesNotMatch(card, /1 quarto\s*·\s*1 cama/);
    assert.equal(chaletData[key].facts.find(([icon]) => icon === 'bed')[1], '2 camas');
    assert.equal(chaletData[key].amenities.some(([icon, label]) => icon === 'bed' && label === 'Cama queen e de solteiro'), true);
    assert.match(chaletData[key].story.sections[0].paragraphs[0], /2 camas/);
    assert.doesNotMatch(chaletData[key].story.sections[0].paragraphs[0], /1 quarto, 1 cama/);
    assert.equal(getGallery(key).rooms.find(({ id }) => id === 'quarto').descricao, '2 camas · Ar-condicionado');
  }
  assert.match(homeCss, /\.chalet-card--intimate \.chalet-card-body > p\s*\{[\s\S]*?-webkit-line-clamp:\s*2/);
});

test('cópia institucional da home comunica o catálogo atual de cinco chalés', () => {
  assert.doesNotMatch(homeHtml, /Três chalés|3 chalés/);
  assert.match(homeHtml, /Cinco chalés cercados de verde/);
  assert.match(homeHtml, /<dt>5<\/dt><dd>chalés<\/dd>/);
  assert.doesNotMatch(homeHtml, /Cada chalé tem sua própria jacuzzi/);
});

test('catálogo de cinco chalés usa uma faixa única no desktop e preserva a grade em telas menores', () => {
  assert.match(homeCss, /\.chalets-grid\s*\{[^}]*display:\s*flex[^}]*overflow-x:\s*auto[^}]*scroll-snap-type:\s*x mandatory/s);
  assert.match(homeCss, /\.chalets-grid\s*\{[^}]*scroll-padding-inline:\s*32px/s, 'o snap deve respeitar a área lateral reservada para as sombras');
  assert.match(homeCss, /\.chalets-grid\s*\{[^}]*scrollbar-width:\s*none/s);
  assert.match(homeCss, /\.chalets-grid::\-webkit-scrollbar\s*\{[^}]*display:\s*none/s);
  assert.match(homeCss, /\.chalets-grid\s*\{[^}]*margin:\s*-36px -32px -64px[^}]*padding:\s*36px 32px 64px/s);
  assert.match(homeCss, /\.chalets-grid\s*\{[^}]*gap:\s*32px[^}]*margin:\s*-36px -32px -64px[^}]*padding:\s*36px 32px 64px/s);
  assert.match(homeCss, /\.chalet-card\s*\{[^}]*flex:\s*0 0 calc\(\(100% - 64px\) \/ 3\)[^}]*scroll-snap-align:\s*start/s);
  assert.match(homeHtml, /data-chalet-rail/);
  assert.match(homeHtml, /data-chalet-rail-prev/);
  assert.match(homeHtml, /data-chalet-rail-next/);
  assert.match(homeCss, /@media \(max-width: 1050px\)[\s\S]*?\.chalets-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,[^}]*margin:\s*0[^}]*padding:\s*0/s);
  assert.match(homeCss, /@media \(max-width: 650px\)[\s\S]*?\.chalets-grid\s*\{[^}]*grid-template-columns:\s*1fr/s);
});

test('sombras dos três cards visíveis permanecem dentro da área de respiro do trilho', () => {
  const railRule = homeCss.match(/\.chalets-grid\s*\{([^}]*)\}/)?.[1] || '';
  const cardRule = homeCss.match(/\.chalet-card\s*\{([^}]*)\}/)?.[1] || '';
  const hoverRule = homeCss.match(/\.chalet-card:hover\s*\{([^}]*)\}/)?.[1] || '';
  const railGutter = Number(railRule.match(/padding:\s*\d+px\s+(\d+)px\s+\d+px/)?.[1]);
  const railBottom = Number(railRule.match(/padding:\s*\d+px\s+\d+px\s+(\d+)px/)?.[1]);
  const shadowLayers = (rule) => {
    const declaration = rule.match(/box-shadow:\s*([^;]+)/)?.[1] || '';
    return Array.from(declaration.matchAll(/(-?\d+)(?:px)?\s+(-?\d+)(?:px)?\s+(\d+)px(?:\s+(-?\d+)px)?\s+rgba\([^)]+\)/g), (match) => ({
      x: Number(match[1]),
      y: Number(match[2]),
      blur: Number(match[3]),
      spread: Number(match[4] || 0)
    }));
  };

  assert.equal(railGutter, 32);
  assert.equal(railBottom, 64);
  for (const rule of [cardRule, hoverRule]) {
    const layers = shadowLayers(rule);
    assert.ok(layers.length > 0, 'cada estado do card deve declarar sua sombra');
    for (const layer of layers) {
      const visibleBlurRadius = layer.blur * 1.5;
      assert.ok(Math.abs(layer.x) + visibleBlurRadius + layer.spread <= railGutter, 'a sombra lateral não pode alcançar o recorte do trilho');
      assert.ok(layer.y + visibleBlurRadius + layer.spread <= railBottom, 'a sombra inferior não pode alcançar o recorte do trilho');
    }
  }
});

test('trilho desktop dissolve as sombras nas duas extremidades sem alterar a largura dos cards', () => {
  const desktopRule = homeCss.match(/@media \(min-width: 1051px\)\s*\{([\s\S]*?)\n\}/)?.[1] || '';

  assert.match(desktopRule, /\.chalets-grid\s*\{[^}]*-webkit-mask-image:\s*linear-gradient\(to right, transparent 0, #000 32px, #000 calc\(100% - 32px\), transparent 100%\)[^}]*mask-image:\s*linear-gradient\(to right, transparent 0, #000 32px, #000 calc\(100% - 32px\), transparent 100%\)/s);
  assert.match(homeCss, /\.chalet-card\s*\{[^}]*flex:\s*0 0 calc\(\(100% - 64px\) \/ 3\)/s);
});

test('animação desktop não desloca cards para dentro ou para fora do recorte da faixa', () => {
  const motionCss = fs.readFileSync(path.join(root, 'css/home-motion.css'), 'utf8');
  const motionJs = fs.readFileSync(path.join(root, 'js/home-motion.js'), 'utf8');
  // Os cards sobem na vertical (nunca na horizontal) e, no trilho, entram juntos como um grupo.
  assert.match(motionCss, /\[data-motion="rise"\]:not\(\[data-motion-state\]\)\s*\{[^}]*transform:\s*translateY\(/);
  assert.doesNotMatch(motionCss, /\[data-motion="rise"\][^{]*\{[^}]*translateX/);
  assert.match(homeHtml, /<div class="chalets-grid" data-chalet-rail data-motion-group>/);
  assert.match(motionJs, /group\.scrollWidth > group\.clientWidth \+ 1/);
});

test('galerias dos novos chalés incluem ambientes próprios e compartilhados sem placeholders', () => {
  for (const key of ['beija-flor', 'bromelia']) {
    const gallery = getGallery(key);
    assert.deepEqual(
      gallery.rooms.map(({ id }) => id),
      key === 'beija-flor'
        ? ['exterior', 'quarto', 'banheiro', 'sala', 'area-de-jantar', 'jardim-compartilhado']
        : ['exterior', 'quarto', 'banheiro', 'area-de-jantar', 'jardim-compartilhado']
    );
    assert.ok(gallery.photos.length > 0);
    assert.ok(gallery.photos.every((photo, index) => {
      assert.equal(photo.index, index);
      assert.equal(photo.placeholder, undefined);
      assert.ok(photo.alt);
      assert.ok(photo.width > 0 && photo.height > 0);
      assert.equal(fs.existsSync(path.join(root, photo.src)), true, photo.src);
      return true;
    }));
    for (const roomId of ['area-de-jantar', 'jardim-compartilhado']) {
      const room = gallery.rooms.find(({ id }) => id === roomId);
      assert.ok(room.fotos.length > 0);
      assert.ok(room.fotos.every(({ src }) => src.startsWith('assets/laranja-da-terra/')));
    }
  }
});

test('catálogo descreve os dois novos chalés sem avaliações inventadas', () => {
  const expected = {
    'beija-flor': {
      name: 'Chalé Beija-flor',
      airbnb: 'https://www.airbnb.com.br/rooms/1706240776584966660',
      description: 'O Chalé Beija-flor é ideal para casal que busca uma proposta mais intimista e exclusiva. Você não vai querer sair desse lugar charmoso e único.',
      cover: 'assets/chale-beija-flor/exterior/capa.webp'
    },
    bromelia: {
      name: 'Chalé Bromélia',
      airbnb: 'https://www.airbnb.com.br/rooms/1706122426531594159',
      description: 'O Chalé Bromélia é ideal para casal que busca uma proposta mais intimista e exclusiva. Reúne bom gosto e conforto para dias inesquecíveis. Você não vai querer sair desse lugar charmoso e único.',
      cover: 'assets/chale-bromelia/exterior/capa.webp'
    }
  };

  for (const [key, values] of Object.entries(expected)) {
    const chalet = chaletData[key];
    assert.ok(chalet, `${key} deve existir no catálogo`);
    assert.equal(chalet.name, values.name);
    assert.equal(chalet.capacity, 3);
    assert.equal(chalet.petCapacity, 2);
    assert.equal(chalet.airbnb, values.airbnb);
    assert.equal(chalet.description, values.description);
    assert.equal(chalet.cover, values.cover);
    assert.equal(chalet.statusLabel, 'Novo');
    assert.equal(chalet.rating, undefined);
    assert.equal(chalet.reviews, undefined);
    assert.equal(chalet.amenities.some(([icon, label]) => icon === 'minibar' && label === 'Frigobar'), true);
    assert.equal(chalet.amenities.some(([, label]) => /jacuzzi/i.test(label)), false);
  }
});
