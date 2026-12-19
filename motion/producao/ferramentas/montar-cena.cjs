// Junta a narração com a linha do tempo: onde cada fala começa, o tempo absoluto de cada palavra.
// Gera video/cena.js (lido pela composição) e audio/mix.json (lido pelo mixar.cjs).
const fs = require('fs');
const path = require('path');
const P = (...a) => path.resolve(__dirname, '..', ...a);
const falas = JSON.parse(fs.readFileSync(P('audio', 'voz', 'falas.json'), 'utf8'));

// início de cada arquivo de voz no vídeo (s)
const inicio = {
  '01-gancho': 0.25, '02-gancho': 3.45, '03-virada': 6.05, '04-chales': 9.55, '05-fotos': 14.35,
  '06-datas': 18.65, '07-reserva': 25.15, '08-extras': 30.45, '09-palma': 35.15, '10-cta': 39.35,
};
const linhas = falas.map((f) => ({
  id: f.id, texto: f.texto, ini: inicio[f.id],
  palavras: f.palavras.map((p) => ({ w: p.w, t: +(inicio[f.id] + p.t).toFixed(3), e: +(inicio[f.id] + p.t + p.d).toFixed(3) })),
}));
const DUR = 44;
fs.writeFileSync(P('video', 'cena.js'), '// gerado por ferramentas/montar-cena.cjs\nwindow.CENA = ' + JSON.stringify({ DUR, linhas }) + ';\n');
for (const l of linhas) console.log(l.id.padEnd(11), l.palavras.map((p) => `${p.w}@${p.t.toFixed(2)}`).join(' '));
