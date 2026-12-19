// Gera a narração (voz masculina pt-BR, Microsoft Antonio Neural) uma fala por arquivo,
// com o tempo de cada palavra (para as legendas).
// uso: node narrar.cjs
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const OUT = path.resolve(__dirname, '..', 'audio', 'voz');
const falas = require('../roteiro-falas.json');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const resumo = [];
  for (const f of falas) {
    const dir = path.join(OUT, f.id);
    fs.mkdirSync(dir, { recursive: true });
    const tts = new MsEdgeTTS();
    await tts.setMetadata(f.voz || 'pt-BR-AntonioNeural', OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
    const { audioFilePath, metadataFilePath } = await tts.toFile(dir, f.texto, { rate: f.rate || '-6%', pitch: f.pitch || '-2Hz' });
    tts.close();
    const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audioFilePath]).toString().trim();
    let palavras = [];
    if (metadataFilePath && fs.existsSync(metadataFilePath)) {
      const meta = JSON.parse(fs.readFileSync(metadataFilePath, 'utf8'));
      const list = Array.isArray(meta) ? meta : (meta.Metadata || []);
      palavras = list.flatMap((m) => (m.Metadata || [m])).filter((m) => m.Type === 'WordBoundary').map((m) => ({ w: m.Data.text.Text, t: m.Data.Offset / 1e7, d: m.Data.Duration / 1e7 }));
    }
    resumo.push({ id: f.id, texto: f.texto, dur: +dur.toFixed(3), palavras });
    console.log(f.id, dur.toFixed(2) + 's', palavras.length, 'palavras');
  }
  fs.writeFileSync(path.join(OUT, 'falas.json'), JSON.stringify(resumo, null, 1));
})();
