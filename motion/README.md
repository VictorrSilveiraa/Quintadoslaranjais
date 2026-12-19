# motion/ — vídeo de lançamento do site

- `lancamento-quinta-dos-laranjais.mp4` — vídeo final (1080 × 1920, 44 s, com som). Versão leve para web/Instagram.
- `ROTEIRO.md` — roteiro com narração, títulos e tempos.
- `index.html` — página de prévia publicada em `/motion` (noindex, fora do sitemap). **Apagar esta pasta inteira quando não precisar mais** (e as duas linhas de `motion/` no `.vercelignore` e `.gitignore`).
- `producao/` — tudo o que gera o vídeo (fica fora do deploy):
  - `capturas/` telas reais do site em 1440 × 1000 (1,5x). Refazer: `node producao/ferramentas/capturar.cjs`.
  - `roteiro-falas.json` texto da narração → `node producao/ferramentas/narrar.cjs` gera `audio/voz/`.
  - `ferramentas/trilha.cjs` gera a trilha e os efeitos; `montar-cena.cjs` gera `video/cena.js` (tempo de cada palavra).
  - `video/` a composição (HTML + GSAP, renderizada com HyperFrames). `video/media/` = cópia de `capturas/` + `gancho.webp` (foto `assets/laranja-da-terra/exterior/fachada-fogueira-noite.webp`) + `logo-claro.webp` (`assets/brand/loader-wordmark.webp`).
  - Render: `bash ~/.claude/skills/claude-video/scripts/render.sh producao/video producao/out/final-sem-som.mp4 high`, depois `node producao/ferramentas/mixar.cjs producao/out/final-sem-som.mp4 producao/out/final.mp4`.
  - Instalar ferramentas: `cd producao/ferramentas && npm install`.
