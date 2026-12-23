# AGENTS.md — Quinta dos Laranjais

## Antes de qualquer alteração

1. Leia integralmente `docs/PROJECT_CONTEXT.md`, `docs/DECISIONS.md`, `docs/TODO.md` e, antes de qualquer trabalho visual, `docs/DESIGN.md`.
2. Rode `git status --short` antes de editar. O estado recebido em 2026-10-05 contém muitas mudanças ainda não commitadas; **não use `git reset --hard`, `git checkout .`, `git restore .`, `git clean -fd` ou qualquer comando que descarte alterações sem autorização explícita**.
3. Considere o código atual do working tree como a implementação vigente. O `HEAD` do Git está atrás do estado real do projeto.
4. Faça mudanças incrementais e localizadas. Não reescreva a arquitetura nem troque stack/framework sem solicitação explícita.
5. Ao terminar uma mudança de código, rode a suíte de testes pertinente e, quando possível, a suíte completa.

## Natureza do projeto

- Site estático/multipágina em **HTML + CSS + JavaScript vanilla**.
- Não há React, Vite nem bundler. O `package.json` só guarda `@vercel/blob` (cache das funções) e os scripts `npm test` / `npm run dev`.
- Não há etapa de build obrigatória.
- Páginas principais:
  - `index.html` — landing page principal.
  - `busca.html` — resultados da busca por datas/hóspedes.
  - `experiencias.html` — página editorial de experiências.
- Servidor local incluído: `node serve-lan.cjs` (porta `8765`).
- Testes: Node Test Runner, arquivos `tests/*.test.js`.

### Estrutura de pastas (desde 2026-12-18, D036)

- Raiz: só as páginas (`index.html`, `busca.html`, `experiencias.html`, `gastronomia.html`, `contato.html`, `404.html` e as geradas `chales.html`, `como-chegar.html`, `o-que-fazer-em-vicosa-do-ceara.html`, `perguntas-frequentes.html`, `guia.html`, `politica-de-privacidade.html`, `termos-de-uso.html`), as pastas geradas `chales/` e `guia/`, `favicon.ico`, `site.webmanifest`, a chave do IndexNow (`<chave>.txt`), `robots.txt`, `sitemap.xml` e configuração (`vercel.json`, `.vercelignore`, `package.json`, `serve-lan.cjs`).
- `css/` — todas as folhas de estilo (inclusive `reviews.css`, `search-loading.css`, `footer.css`).
- `js/` — todos os scripts do navegador.
- `server/` — código só de servidor (Hospedin, disponibilidade). Vai no deploy porque as funções o importam, mas o `vercel.json` redireciona `/server/*` para a 404 e o servidor local não o entrega.
- `api/` — funções da Vercel; importam de `server/` e `js/`.
- `assets/` — só mídia, fontes, `vendor/` e `og/` (banners de compartilhamento 1200×630, gerados).
- `compartilhar/` — páginas geradas de compartilhamento (chalés e seções da home); a Vercel as entrega nos endereços curtos `/chales/<slug>`, `/sobre`, `/avaliacoes`… (D037). Não edite à mão.
- `tests/`, `docs/`, `scripts/` — desenvolvimento; ficam fora do deploy (`.vercelignore`).
- `serve-lan.cjs` entrega só as páginas da raiz e as pastas `css/`, `js/`, `assets/` e `compartilhar/` (`isPublicPath`), além dos endereços curtos de compartilhamento.

### Comandos úteis

```bash
node serve-lan.cjs
npm test                      # = node --test "tests/*.test.js"
node --test tests/location-section.test.js
```

Depois de iniciar o servidor, abrir `http://localhost:8765/`.

## Estado dos testes

Em 2026-12-23: 534 testes, 529 passando, 5 ignorados (dependem de navegador/credenciais), 0 falhando. Uma falha nova é regressão: investigue antes de ajustar o teste.

## Identidade visual — preservar

`DESIGN.md` é a referência normativa para qualquer nova interface ou refinamento visual. Direção: pousada rural boutique, sofisticada, editorial, acolhedora, natureza e “luxo silencioso”, com inspiração de ritmo no Carmel Icaraizinho e apresentação própria da Quinta.

Tokens principais atuais em `styles.css`:

- Marrom principal: `#4D3528` (`--color-primary`).
- Marrom profundo: `#2E160F` (`--color-primary-dark`).
- Terracota: `#A64C30` (`--color-accent`).
- Texto secundário: `#6C6260` (`--color-text-muted`).
- Off-white/papel: `#F9F8F6` (`--color-surface`).
- `--color-surface` é o fundo padrão de páginas e seções; branco separa cards, campos, modais e controles.
- Linha neutra: `#E5E2DC` (`--color-line`).
- Títulos: **Cormorant**.
- Corpo/controles: **Montserrat**.

Diretrizes recorrentes do projeto:

- títulos em superfícies claras usam Cormorant 200, sem negrito ou itálico por padrão; títulos no header e sobre fotografia mantêm o peso contextual aprovado;
- Montserrat 400 para leitura e 500 para labels, navegação e ações;
- CTAs marrons em 12px, caixa alta, tracking amplo e cantos retos;
- muito respiro e ritmo editorial;
- fotografia grande e natural, preservando os degradês aprovados sobre imagens;
- sombras suaves e bordas discretas;
- componentes refinados, sem excesso de saturação;
- marrom + creme/off-white + terracota como paleta estrutural;
- responsividade real, não apenas “encolher desktop”.

## Arquitetura de JavaScript

A ordem dos scripts em cada HTML importa porque vários módulos expõem APIs globais.

### Reserva e busca

- `booking-shell.js` — injeta markup compartilhado do formulário e dos modais; funciona também em `file://`.
- `booking-dates.js` — utilitários de calendário/range.
- `booking-guests.js` — contadores e resumo de hóspedes/pets.
- `chalet-data.js` — catálogo dos cinco chalés, capacidades, comodidades, textos, URLs Airbnb (usadas por avaliações), preço de referência (`referenceNightly`) e link do motor de reservas (`buildBookingEngineUrl`).
- `booking-search.js` — validação, parse/serialize da query e compatibilidade por capacidade/pets.
- `booking-controller.js` — comportamento da barra de reserva, calendário e seletor de hóspedes.
- `booking-morph.js` + `script.js` — transformação/encaixe da barra entre hero e seção de destaques; preservar a física e os estados mobile.
- `search-results-model.js` + `busca.js` — composição e renderização dos resultados.
- `js/search-loading.js` — transição de loading entre busca e resultados.

### Chalés e galeria

- `chalet-details.js` — modal de detalhes e reserva do chalé.
- `chalet-gallery-data.js` — fonte das fotos por chalé/ambiente.
- `chalet-gallery.js` — tour/mosaico/lightbox e navegação.
- `chalet-details.css`, `chalet-gallery.css` — estilos correspondentes.

A arquitetura visual aprovada é:

1. card do chalé;
2. modal de visão rápida com foto, informações, comodidades e reserva;
3. “Ver todas as fotos”/exploração por ambiente;
4. galeria editorial/fullscreen;
5. lightbox com navegação.

No mobile, preservar interações por toque, foco e retorno correto entre camadas.

### Navegação e movimento

- `site-nav.js` — header, menu móvel, active section e navegação por âncoras.
- `anchor-navigation.js` — cálculo de âncoras estáveis considerando elementos sticky/dock.
- `section-navigation.js` — helper da página de experiências.
- `home-motion.js` + `home-motion.css` — entradas de todas as páginas: home, Experiências, Gastronomia e Contato (uma vez só, coreografia por seção; ver D032, D033 e DESIGN.md > Motion). Marcação: `data-motion`, `data-motion-delay`, `data-motion-scope`, `data-motion-group`.
- Banner de página interna: `<span class="m-leaves" data-motion="leaves" aria-hidden="true"></span>` como último filho da `[data-site-hero]`, com a foto sem `data-motion` (D041). A home e a busca não usam.
- Respeitar `prefers-reduced-motion` onde já implementado.
- `js/smooth-scroll.js` — rolagem suave (Lenis) só com mouse/trackpad; janela nova deve travar o `body` (`overflow: hidden`) para a roda não rolar a página (D042).

### Avaliações

Arquivos carregados pela home:

- `js/reviews-data.js`
- `js/reviews-carousel-model.js`
- `js/reviews-carousel.js`
- `css/reviews.css`

As antigas duplicatas da raiz foram removidas em 2026-12-18 (D021 resolvida); existe uma cópia só.

A ordem editorial atual das 12 avaliações é intencional e intercala Laranja da Terra e Laranja Lima:

1. Daniel — Laranja da Terra
2. Giu — Laranja Lima
3. Tayná — Laranja da Terra
4. Nivya — Laranja Lima
5. Diego — Laranja da Terra
6. Dyana — Laranja Lima
7. Lucilene — Laranja da Terra
8. David — Laranja Lima
9. Joan — Laranja da Terra
10. Lucas — Laranja Lima
11. Atelier D. — Laranja da Terra
12. Glau — Laranja Lima

Não misturar autoria/origem das avaliações e não reescrever depoimentos sem solicitação.

### Localização

Stack atual:

- **MapLibre GL 5.24.0** (há fallback local em `assets/vendor/`).
- estilo base: OpenFreeMap Liberty.
- autocomplete + rota: Geoapify.
- temperatura atual: Open-Meteo.
- links externos: Google Maps e Waze.
- `js/location.js` concentra configuração visual/geográfica e UI do mapa.
- `js/location-route-model.js` concentra helpers de URLs, parsing e geometria da rota.
- `js/location-config.js` contém a chave pública do Geoapify (restringir por domínio no painel do Geoapify).

Não substituir por Google Maps, Leaflet ou outro stack apenas por preferência técnica. A implementação atual já migrou para MapLibre/OpenFreeMap e possui bastante comportamento testado.

## Reserva: regra de negócio atual

Fluxo atual (desde 2026-12-18; ver D026 e D027 em `DECISIONS.md`):

1. usuário escolhe check-in, check-out e hóspedes;
2. `/api/availability` consulta a disponibilidade no Hospedin (API v3) e `availability-core.js` monta as opções: chalés que acomodam o grupo e combinações mínimas de 2–3 chalés;
3. as opções são ordenadas pelo menor valor de referência (`referenceNightly`, diária para 2 adultos lida no motor); uma combinação só aparece junto de chalé único se sair comprovadamente mais barata;
4. `busca.html` mostra a lista ordenada com “a partir de R$ X / noite” e o selo “Recomendado para você” na primeira opção; a frase de recomendação saiu da página em 2026-12-18 (D028), embora `SearchResultsModel.recommendationText` continue no modelo;
5. o pop-up de reserva oferece WhatsApp (com desconto) ou “Reservar online”, que abre o motor próprio (HotelLink, via Hospedin) com datas, adultos, crianças e nº de chalés;
6. valor final e disponibilidade são confirmados no motor de reservas. O Airbnb não faz mais parte do fluxo de reserva (continua em avaliações e rodapé).

O preço de referência não é o valor final: não afirmar no site valor exato enquanto a API de preços do Hospedin (`/api/v3/prices`, hoje 403 por falta do “Tarifário novo”) não estiver ligada.

## Dados atuais dos chalés — fonte: `chalet-data.js`

- **Laranja Lima**: capacidade `5`, pets `2`, Airbnb room `819817143471556212`.
- **Laranja da Terra**: capacidade `3`, pets `2`, Airbnb room `883176059632724325`.
- **Chalé Tangerina**: capacidade `5`, pets `2`, Airbnb room `1058823188884866940`.
- **Chalé Beija-flor**: capacidade `3`, pets `2`, Airbnb room `1706240776584966660`.
- **Chalé Bromélia**: capacidade `3`, pets `2`, Airbnb room `1706122426531594159`.

Há notas históricas antigas com números diferentes. **Não altere as capacidades atuais com base nessas notas; valide com o usuário/anfitrião antes.**

## Acessibilidade — não regredir

O projeto já investe em:

- `aria-*` nos diálogos e controles;
- foco devolvido ao elemento correto;
- contenção de Tab em diálogos;
- Escape para fechar;
- estados `hidden`/`aria-expanded`;
- `aria-live` para resumos;
- suporte a teclado no calendário;
- `prefers-reduced-motion`;
- `focus-visible`.

Toda alteração em modal, galeria, calendário, menu, carrossel ou mapa deve preservar esses comportamentos.

## Assets e performance

- Preferir os assets otimizados `.webp`/`.avif` já existentes.
- Preservar `width`/`height`, `loading="lazy"` e `decoding="async"` quando aplicável para reduzir layout shift.
- A hero usa `assets/laranja-da-terra/exterior/fachada-principal.webp` como imagem principal.
- Há versões responsivas de algumas imagens em `srcset`.
- Evitar reintroduzir PNGs grandes quando já há WebP/AVIF equivalentes.

## Cache busting

Os HTMLs usam query strings como `?v=20261219-seo`. Ao alterar CSS/JS carregado diretamente, **sempre** atualize a versão: o `vercel.json` guarda CSS/JS com `?v=` por 7 dias no navegador, então sem trocar a versão o visitante continua com o arquivo antigo. Imagens ficam 7 dias em cache; se trocar o conteúdo de uma imagem mantendo o nome, gere um nome novo.

## SEO

- `js/site-config.js` → `publicOrigin` é o endereço público. Canônicas, `og:url`, `og:image`, `sitemap.xml` e `robots.txt` usam essa origem; `tests/site-seo.test.js` aponta o que precisa mudar junto se vier domínio próprio.
- Endereços limpos (desde 2026-12-19): `vercel.json` tem `cleanUrls`, então o visitante vê `/experiencias`, `/busca?…` e `/` (nunca `.html` nem `index.html`). Links internos, canônicas e sitemap usam esses caminhos absolutos; `SiteConfig.routes` guarda os endereços e `SiteConfig.pages` continua com os nomes dos arquivos. `serve-lan.cjs` imita a Vercel (serve `/contato` e redireciona `/contato.html`). Destinos de rewrite vão sem `.html`, senão dão 404.
- `busca.html` é `noindex` e sem canônica de propósito (resultado depende das datas).
- Página nova indexável: canônica + Open Graph (imagem 1200×630 em `assets/og/`) + entrada no `sitemap.xml`.
- Prévias de compartilhamento (D037): `js/share-pages.js` é a fonte única dos banners, dos endereços curtos e dos textos. Depois de mudar algo ali (ou uma foto usada por um banner), suba `imageVersion` e rode `node scripts/generate-share.cjs` (precisa do sharp e de Chrome/Edge); `tests/share-pages.test.js` confere páginas, imagens, `vercel.json` e servidor local.
- O modal do chalé tem o botão Compartilhar (link `/chales/<slug>`); `/?chale=<chave>` abre a home já com o chalé.
- Páginas de conteúdo (D038): `/chales`, `/chales/<slug>`, `/como-chegar`, `/o-que-fazer-em-vicosa-do-ceara`, `/perguntas-frequentes` e `/guia` são **geradas**: textos em `scripts/page-content.cjs`, depois `node scripts/generate-pages.cjs` (reescreve também o JSON-LD das páginas antigas e o `sitemap.xml`). Não edite esses HTML à mão. Mudou o cabeçalho/rodapé de `contato.html` ou um `?v=`? Rode o gerador de novo.
- `SiteConfig.business` é a fonte única de nome (Quinta dos Laranjais Chalés), endereço, telefone e coordenadas (NAP). Não use `aggregateRating`: as notas são do Airbnb.
- Depois do deploy: `node scripts/indexnow.cjs` (ou `--all`). Passo a passo do Search Console e do Bing em `docs/SEO-RELATORIO.md`. O Search Console e o Bing Webmaster Tools já estão ligados, verificados pelas meta tags `google-site-verification` e `msvalidate.01` do `index.html`: não remova.

## Regras de trabalho

- Não modificar o conteúdo textual, capacidades, notas, links Airbnb ou coordenadas como “correção” sem evidência.
- Não apagar arquivos marcados como removidos pelo `git status` só para “limpar” o repositório; essas remoções fazem parte do working tree recebido.
- Não mover todos os assets nem reorganizar pastas em massa durante uma tarefa pontual.
- Não duplicar estado de reserva entre componentes; a arquitetura atual compartilha o mesmo estado/barra.
- Não quebrar `file://` sem necessidade: `booking-shell.js` foi desenhado para funcionar localmente sem `fetch`.
- Arquivo novo de CSS/JS vai em `css/` ou `js/`; código que usa segredo vai em `server/`, nunca em `js/`.
- As pastas de fotos originais na raiz (`Foto dos pratos`, `Fotos do Restaurante` etc.) e `artifacts/` são locais, ignoradas pelo Git e fora do site. Não apagar sem o Victor pedir: são as cópias em resolução total.
- Manter textos e UI em português do Brasil, salvo pedido específico.
