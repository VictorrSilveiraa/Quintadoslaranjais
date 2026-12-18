// Gera as versões leves das fotos da galeria dos chalés (e das aquarelas do modal).
// Miniaturas de cômodo e do tour usam -480; o mosaico usa -960; o lightbox usa o original.
// Uso: node scripts/generate-gallery-variants.cjs   (requer ffmpeg no PATH)
// Rode de novo sempre que adicionar fotos em chalet-gallery-data.js.
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const { galleries, variantSrc } = require(path.join(root, 'js', 'chalet-gallery-data.js'));

function encode(input, output, width, quality, extra = []) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', input,
    '-vf', `scale='min(${width},iw)':-2`, ...extra, '-c:v', 'libwebp', '-q:v', String(quality), output]);
}

let made = 0;
for (const rooms of Object.values(galleries)) {
  for (const room of rooms) {
    for (const photo of room.fotos) {
      if (!photo.src) continue;
      const input = path.join(root, photo.src);
      for (const [size, quality] of [[480, 70], [960, 74]]) {
        const output = path.join(root, variantSrc(photo.src, size));
        if (fs.existsSync(output) && fs.statSync(output).mtimeMs >= fs.statSync(input).mtimeMs) continue;
        encode(input, output, size, quality);
        made += 1;
      }
    }
  }
}

// Aquarelas dos fatos: exibidas com até 62px; 160px cobre telas 2x com folga.
for (const name of ['guests', 'bed', 'mountains', 'leaf']) {
  const input = path.join(root, 'assets/chalet-details', `${name}-watercolor.png`);
  const output = path.join(root, 'assets/chalet-details', `${name}-watercolor-160.webp`);
  if (fs.existsSync(output)) continue;
  encode(input, output, 160, 82, ['-pix_fmt', 'yuva420p']);
  made += 1;
}

console.log(`${made} arquivo(s) gerado(s).`);
