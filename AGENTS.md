# AGENTS.md — Quinta dos Laranjais

## Antes de qualquer alteração

1. Leia integralmente `PROJECT_CONTEXT.md`, `DECISIONS.md`, `TODO.md` e, antes de qualquer trabalho visual, `DESIGN.md`.
2. Rode `git status --short` antes de editar. O estado recebido em 2026-10-05 contém muitas mudanças ainda não commitadas; **não use `git reset --hard`, `git checkout .`, `git restore .`, `git clean -fd` ou qualquer comando que descarte alterações sem autorização explícita**.
3. Considere o código atual do working tree como a implementação vigente. O `HEAD` do Git está atrás do estado real do projeto.
4. Faça mudanças incrementais e localizadas. Não reescreva a arquitetura nem troque stack/framework sem solicitação explícita.
5. Ao terminar uma mudança de código, rode a suíte de testes pertinente e, quando possível, a suíte completa.

## Natureza do projeto

- Site estático/multipágina em **HTML + CSS + JavaScript vanilla**.
- Não há React, Vite, bundler ou `package.json` neste snapshot.
- Não há etapa de build obrigatória.
- Páginas principais:
  - `index.html` — landing page principal.
  - `busca.html` — resultados da busca por datas/hóspedes.
  - `experiencias.html` — página editorial de experiências.
- Servidor local incluído: `node serve-lan.cjs` (porta `8765`).
- Testes: Node Test Runner, arquivos `*.test.js`.

### Comandos úteis

```bash
node serve-lan.cjs
node --test *.test.js
node --test location-section.test.js
```

Depois de iniciar o servidor, abrir `http://localhost:8765/`.

## Estado de testes recebido

Em 2026-10-05:

- 193 testes no total.
- 191 passando.
- 2 falhando, ambos em `location-section.test.js`.
- Não trate essas duas falhas como autorização para alterar a UI às cegas. Elas parecem refletir divergências entre expectativas antigas do teste e a implementação atual:
  1. o teste procura a URL do Waze dentro de `location.js`, mas ela atualmente está no modal de `index.html`;
  2. o teste espera `max-width: min(280px, calc(100vw - 32px))`, enquanto o planejador de rota atual usa larguras de 250px/278px em contextos diferentes.
- Antes de corrigir, decidir se a especificação desejada é a UI atual ou a expectativa antiga dos testes.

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
- `chalet-data.js` — catálogo dos três chalés, capacidades, comodidades, textos e URLs Airbnb.
- `booking-search.js` — validação, parse/serialize da query e compatibilidade por capacidade/pets.
- `booking-controller.js` — comportamento da barra de reserva, calendário e seletor de hóspedes.
- `booking-morph.js` + `script.js` — transformação/encaixe da barra entre hero e seção de destaques; preservar a física e os estados mobile.
- `search-results-model.js` + `busca.js` — composição e renderização dos resultados.
- `assets/search-loading.js` — transição de loading entre busca e resultados.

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
- `chalet-arrival.js` — animação/chegada dos cards.
- Respeitar `prefers-reduced-motion` onde já implementado.

### Avaliações

Arquivos carregados pela home estão em `assets/`:

- `assets/reviews-data.js`
- `assets/reviews-carousel-model.js`
- `assets/reviews-carousel.js`
- `assets/reviews.css`

Existem duplicatas idênticas desses arquivos também na raiz. Se editar um conjunto, mantenha os dois sincronizados até que uma consolidação seja feita de forma deliberada e coberta por testes.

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
- `location.js` concentra configuração visual/geográfica e UI do mapa.
- `location-route-model.js` concentra helpers de URLs, parsing e geometria da rota.
- `location-config.js` contém a chave pública do Geoapify.

Não substituir por Google Maps, Leaflet ou outro stack apenas por preferência técnica. A implementação atual já migrou para MapLibre/OpenFreeMap e possui bastante comportamento testado.

## Reserva: regra de negócio atual

O site **não confirma disponibilidade real do Airbnb ainda**.

Fluxo atual:

1. usuário escolhe check-in, check-out e hóspedes;
2. `booking-search.js` filtra/rankeia principalmente por capacidade e pets;
3. resultados são exibidos em `busca.html`;
4. “Reservar no Airbnb” abre o anúncio específico com os parâmetros de datas/hóspedes;
5. disponibilidade e preço final são confirmados no Airbnb.

Não afirmar no código que uma data está realmente livre enquanto a integração de calendário não existir.

Atualização (2026-12-17): a disponibilidade vem da API v3 do Hospedin (PMS que centraliza Airbnb, Booking e motor próprio). O iCal foi removido. Ver D026 em `DECISIONS.md` e `AVAILABILITY_README.md`.

## Dados atuais dos chalés — fonte: `chalet-data.js`

- **Laranja Lima**: capacidade `5`, pets `2`, Airbnb room `819817143471556212`.
- **Laranja da Terra**: capacidade `3`, pets `2`, Airbnb room `883176059632724325`.
- **Chalé Tangerina**: capacidade `5`, pets `2`, Airbnb room `1058823188884866940`.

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

Os HTMLs usam query strings como `?v=20261005-location-editorial`. Ao alterar CSS/JS carregado diretamente, atualize a versão quando isso for necessário para invalidar cache em publicação.

## Regras de trabalho

- Não modificar o conteúdo textual, capacidades, notas, links Airbnb ou coordenadas como “correção” sem evidência.
- Não apagar arquivos marcados como removidos pelo `git status` só para “limpar” o repositório; essas remoções fazem parte do working tree recebido.
- Não mover todos os assets nem reorganizar pastas em massa durante uma tarefa pontual.
- Não duplicar estado de reserva entre componentes; a arquitetura atual compartilha o mesmo estado/barra.
- Não quebrar `file://` sem necessidade: `booking-shell.js` foi desenhado para funcionar localmente sem `fetch`.
- Se alterar arquivos duplicados de reviews/search loading, manter paridade ou atualizar explicitamente a arquitetura e os testes.
- Manter textos e UI em português do Brasil, salvo pedido específico.
