// Mixa voz + trilha (abaixando sob a fala) + toques + sopros e junta ao vídeo.
// uso: node mixar.cjs <video.mp4> <saida.mp4>
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const P = (...a) => path.resolve(__dirname, '..', ...a);
const [vin, vout] = process.argv.slice(2);
const cena = fs.readFileSync(P('video', 'cena.js'), 'utf8');
const C = JSON.parse(cena.slice(cena.indexOf('=') + 1).trim().replace(/;$/, ''));
const html = fs.readFileSync(P('video', 'index.html'), 'utf8');
const taps = [...html.matchAll(/\{ t: ([\d.]+), x: \d+, y: \d+ \}/g)].map((m) => +m[1]);
const sopros = [4.95, 9.45, 16.7, 18.3, 23.15, 30.55, 31.95, 33.35, 35.25, 39.4];

const inputs = [], filters = [];
let n = 0;
const add = (file) => { inputs.push('-i', file); return n++; };
const vozes = C.linhas.map((l) => ({ i: add(P('audio', 'voz', l.id, 'audio.mp3')), t: l.ini }));
const tri = add(P('audio', 'trilha.wav'));
const toq = add(P('audio', 'toque.wav'));
const sop = add(P('audio', 'sopro.wav'));

vozes.forEach((v, k) => filters.push(`[${v.i}]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round(v.t * 1000)}|${Math.round(v.t * 1000)},apad=whole_dur=44,volume=1.0[v${k}]`));
filters.push(`${vozes.map((_, k) => `[v${k}]`).join('')}amix=inputs=${vozes.length}:normalize=0:duration=longest,highpass=f=80,acompressor=threshold=0.12:ratio=2.5:attack=5:release=120,asplit=2[voz][vozsc]`);
filters.push(`[${toq}]asplit=${taps.length}${taps.map((_, k) => `[tq${k}]`).join('')}`);
taps.forEach((t, k) => filters.push(`[tq${k}]adelay=${Math.round(t * 1000)}|${Math.round(t * 1000)},volume=0.32[tp${k}]`));
filters.push(`[${sop}]asplit=${sopros.length}${sopros.map((_, k) => `[sq${k}]`).join('')}`);
sopros.forEach((t, k) => filters.push(`[sq${k}]adelay=${Math.round((t - 0.2) * 1000)}|${Math.round((t - 0.2) * 1000)},volume=0.22[so${k}]`));
filters.push(`[${tri}]volume=0.26[tri0]`);
filters.push(`[tri0][vozsc]sidechaincompress=threshold=0.04:ratio=5:attack=40:release=450:makeup=1[tri]`);
filters.push(`[voz][tri]${taps.map((_, k) => `[tp${k}]`).join('')}${sopros.map((_, k) => `[so${k}]`).join('')}amix=inputs=${2 + taps.length + sopros.length}:normalize=0:duration=longest,atrim=0:44,loudnorm=I=-14:TP=-1.5:LRA=11[a]`);

const wav = P('audio', 'mix.wav');
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filters.join(';'), '-map', '[a]', '-ar', '48000', wav], { stdio: 'inherit' });
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', vin, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', vout], { stdio: 'inherit' });
console.log('ok', vout, (fs.statSync(vout).size / 1e6).toFixed(1) + ' MB', 'toques:', taps.length);
