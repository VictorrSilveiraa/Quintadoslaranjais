# Página de Gastronomia Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar a página independente e responsiva do restaurante Flor de Laranjeira, atualizar todos os acessos de Gastronomia e conduzir reservas ao WhatsApp oficial.

**Architecture:** A página seguirá o padrão multipágina atual, com HTML semântico, CSS próprio e um controlador JavaScript pequeno para o header, reveals e CTA móvel. Os assets derivados serão isolados em `assets/gastronomia/`, enquanto navegação, menu e rodapé continuarão reutilizando os módulos globais existentes.

**Tech Stack:** HTML5, CSS3, JavaScript vanilla, Node Test Runner, Pillow para geração dos derivados WebP/AVIF, servidor local `serve-lan.cjs`.

**Spec:** `docs/superpowers/specs/2026-10-14-gastronomia-page-design.md`

## Global Constraints

- Preservar o site estático e multipágina; não adicionar framework, bundler ou dependência de produção.
- Usar Cormorant em títulos, Montserrat em corpo e controles e os tokens visuais existentes em `styles.css`.
- Não inventar pratos, ingredientes, preços, avaliações ou categoria culinária.
- Informar reserva obrigatória para visitantes externos e exceção para hóspedes da pousada.
- Informar funcionamento de terça-feira a domingo e feriados, almoço das 12h às 15h e jantar das 18h às 22h.
- O CTA abre `https://wa.me/5588999279960` e pede data, horário e quantidade de pessoas.
- Preservar foco, Escape, `aria-*`, `focus-visible` e `prefers-reduced-motion` nos comportamentos compartilhados.
- Não modificar nem versionar as pastas originais `Foto dos pratos/` e `Fotos do Restaurante/`; versionar somente os derivados selecionados.
- Atualizar query strings dos assets alterados para invalidar cache em publicação.

## Review Focus

- Acesso por `file://` e pelo servidor local: links internos e assets devem funcionar sem caminhos absolutos.
- WhatsApp indisponível ou bloqueado: o CTA continua sendo um link comum com número e mensagem legíveis no `href`.
- Menu mobile aberto: o CTA flutuante não pode permanecer acima da navegação.
- Carregamento lento de imagens: dimensões reservadas evitam saltos e a hero mantém um fundo coerente antes da foto terminar.
- Movimento reduzido: conteúdo permanece visível sem depender de reveal ou transição.

---

### Task 1: Contrato da nova página e navegação

**Files:**
- Create: `gastronomia-page.test.js`
- Modify: `site-config.js`
- Modify: `index.html`
- Modify: `experiencias.html`
- Modify: `busca.html`
- Modify: `contato.html`
- Modify: testes existentes que ainda exigem `experiencias.html#gastronomia`

**Interfaces:**
- Consumes: catálogo `SITE_CONFIG.pages` e links relativos do site atual.
- Produces: rota oficial `gastronomia.html` e contrato de navegação usado pelas tarefas seguintes.

- [ ] **Step 1: Escrever testes de navegação que falham**

Adicionar casos que carreguem as páginas reais e confirmem:

```js
assert.match(siteConfigSource, /gastronomia\.html/);
assert.equal([...home.matchAll(/href="gastronomia\.html"/g)].length >= 2, true);
assert.doesNotMatch(home, /experiencias\.html#gastronomia/);
assert.doesNotMatch(experiencias, /href="#gastronomia"/);
```

O teste também deve pedir `http://localhost:8765/gastronomia.html` e esperar status `200` depois que a página existir.

- [ ] **Step 2: Rodar o teste e confirmar RED**

Run: `node --test gastronomia-page.test.js`

Expected: FAIL porque `gastronomia.html` ainda não existe, não está no catálogo e os links apontam para a âncora antiga.

- [ ] **Step 3: Atualizar o catálogo e todos os links de navegação**

Adicionar `gastronomia.html` a `site-config.js`. Trocar os destinos da navegação principal, menu móvel e rodapés para `gastronomia.html`, preservando classes e nomes acessíveis existentes.

- [ ] **Step 4: Criar um esqueleto semântico mínimo de `gastronomia.html`**

Criar documento com os assets globais, header, `main`, footer, título da página e os ids finais das seções. Não adicionar ainda o layout ou comportamentos.

- [ ] **Step 5: Rodar os testes da tarefa**

Run: `node --test gastronomia-page.test.js site-config.test.js site-links.test.js server-assets.test.js experiences-page.test.js footer.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add gastronomia-page.test.js gastronomia.html site-config.js index.html experiencias.html busca.html contato.html site-config.test.js site-links.test.js server-assets.test.js experiences-page.test.js footer.test.js
git commit -m "feat: add gastronomy page route"
```

### Task 2: Seleção e otimização das fotografias

**Files:**
- Create: `assets/gastronomia/hero-desktop.webp`
- Create: `assets/gastronomia/hero-desktop-1440.webp`
- Create: `assets/gastronomia/hero-mobile.webp`
- Create: `assets/gastronomia/ambiente-*.webp`
- Create: `assets/gastronomia/prato-*.webp`
- Modify: `gastronomia-page.test.js`

**Interfaces:**
- Consumes: originais em `Fotos do Restaurante/` e `Foto dos pratos/`.
- Produces: derivados WebP com nomes semânticos, dimensões conhecidas e peso adequado para `gastronomia.html`.

- [ ] **Step 1: Escrever teste de integridade e orçamento que falha**

O teste deve ler os `src` e `srcset` da página, abrir cada arquivo e verificar:

```js
assert.equal(fs.existsSync(assetPath), true);
assert.ok(width > 0 && height > 0);
assert.ok(stat.size <= 450 * 1024);
```

A hero principal deve ter variante desktop de pelo menos 1440 px, variante mobile vertical e `width`/`height` correspondentes no HTML.

- [ ] **Step 2: Rodar o teste e confirmar RED**

Run: `node --test gastronomia-page.test.js`

Expected: FAIL porque os derivados ainda não existem.

- [ ] **Step 3: Gerar e inspecionar os derivados**

Usar Pillow com `ImageOps.fit` somente nos slots que exigem recorte. Preservar a composição natural nas imagens editoriais. Seleção inicial:

- hero desktop: `IMG_0137.JPG.jpeg`;
- hero mobile: melhor recorte vertical entre `IMG_0124.JPG.jpeg`, `IMG_0126.JPG.jpeg` e `IMG_0133.JPG.jpeg`;
- ambiente: `IMG_0133`, `IMG_0138`, `IMG_6512`, `IMG_6529` ou `IMG_8422`;
- pratos: `IMG_6347`, `IMG_6352` e uma entre `IMG_6346` e `IMG_6348`.

Comparar os recortes em contact sheet antes de fixar a seleção final. Não ampliar originais.

- [ ] **Step 4: Declarar as imagens no esqueleto da página**

Usar `<picture>` na hero com fonte mobile própria. Declarar `width`, `height`, `alt`, `fetchpriority="high"` e `loading="eager"` somente na hero. Demais imagens usam `loading="lazy"` e `decoding="async"`.

- [ ] **Step 5: Rodar os testes da tarefa**

Run: `node --test gastronomia-page.test.js performance-home.test.js`

Expected: PASS e nenhum asset acima do orçamento estabelecido.

- [ ] **Step 6: Commit**

```bash
git add assets/gastronomia gastronomia.html gastronomia-page.test.js
git commit -m "perf: optimize gastronomy photography"
```

### Task 3: Conteúdo, layout e identidade do Flor de Laranjeira

**Files:**
- Modify: `gastronomia.html`
- Create: `gastronomia.css`
- Modify: `gastronomia-page.test.js`

**Interfaces:**
- Consumes: derivados da Task 2, `styles.css`, `fonts.css` e logo existente `assets/experiencias/gastronomia/flor-de-laranjeira-logo.webp`.
- Produces: página editorial completa e responsiva, sem comportamento dependente de JavaScript.

- [ ] **Step 1: Escrever testes de conteúdo e estrutura que falham**

Adicionar testes com DOM/HTML real para verificar:

- um único `h1`;
- logo com nome acessível Flor de Laranjeira;
- texto sobre ambiente intimista, romântico, luz baixa, lareira, vinhos e gastronomia artesanal;
- terça-feira a domingo e feriados;
- almoço `12h`–`15h` e jantar `18h`–`22h`;
- reserva, exceção para hóspedes, data, horário, pessoas e pagamento antecipado variável;
- três CTAs com destino WhatsApp e `rel="noopener noreferrer"`;
- CSS sem `overflow-x` visível no breakpoint mobile e regra para `prefers-reduced-motion`.

- [ ] **Step 2: Rodar o teste e confirmar RED**

Run: `node --test gastronomia-page.test.js`

Expected: FAIL pelas seções e regras ausentes.

- [ ] **Step 3: Implementar a estrutura editorial completa**

Preencher hero, apresentação, atmosfera, gastronomia artesanal, funcionamento/reservas e CTA final conforme a especificação. Usar HTML semântico (`section`, `figure`, `time`, listas quando apropriado) e ordem de títulos consistente.

- [ ] **Step 4: Implementar `gastronomia.css`**

Criar composição desktop e mobile com os tokens globais. A hero usa altura estável, o conteúdo alterna fotografia e texto, horários são escaneáveis e o mobile vira fluxo vertical sem carrossel. Incluir estados de foco e fallback de fundo para imagens lentas.

- [ ] **Step 5: Rodar os testes da tarefa**

Run: `node --test gastronomia-page.test.js visual-identity.test.js footer.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add gastronomia.html gastronomia.css gastronomia-page.test.js
git commit -m "feat: design Flor de Laranjeira page"
```

### Task 4: Comportamento do header, reveals e CTA móvel

**Files:**
- Create: `gastronomia-page.js`
- Modify: `gastronomia.html`
- Modify: `gastronomia.css`
- Modify: `gastronomia-page.test.js`

**Interfaces:**
- Consumes: `.site-header`, `.site-nav`, `[data-menu-toggle]`, `[data-reveal]`, `[data-restaurant-primary-cta]`, `[data-restaurant-final-cta]`.
- Produces: inicializador idempotente de página, estado sólido do header, reveals acessíveis e CTA móvel condicionado à visibilidade e ao menu.

- [ ] **Step 1: Escrever testes comportamentais que falham**

Extrair funções puras quando necessário e testar:

```js
assert.equal(shouldShowFloatingCta({ heroVisible: false, finalVisible: false, menuOpen: false }), true);
assert.equal(shouldShowFloatingCta({ heroVisible: false, finalVisible: false, menuOpen: true }), false);
assert.equal(shouldShowFloatingCta({ heroVisible: false, finalVisible: true, menuOpen: false }), false);
```

O teste de integração deve confirmar que, sem `IntersectionObserver`, o conteúdo permanece visível e que `prefers-reduced-motion` evita classes de entrada.

- [ ] **Step 2: Rodar o teste e confirmar RED**

Run: `node --test gastronomia-page.test.js`

Expected: FAIL porque o módulo ainda não existe.

- [ ] **Step 3: Implementar `gastronomia-page.js`**

Exportar helpers puros em CommonJS quando executado em Node e inicializar no navegador. Usar `IntersectionObserver` para header, reveals e CTAs; observar a classe do menu para ocultar o CTA flutuante. Não duplicar a lógica de abertura/fechamento do menu já pertencente ao módulo global.

- [ ] **Step 4: Completar os estados CSS**

Adicionar o CTA móvel centralizado com safe-area, bordas retas, foco visível e `pointer-events` coerente. Em movimento reduzido, remover transições sem ocultar conteúdo.

- [ ] **Step 5: Rodar os testes da tarefa**

Run: `node --test gastronomia-page.test.js header-scroll.test.js booking-mobile-cta.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add gastronomia-page.js gastronomia.html gastronomia.css gastronomia-page.test.js
git commit -m "feat: add gastronomy page interactions"
```

### Task 5: Transformar o módulo de Experiências em convite

**Files:**
- Modify: `experiencias.html`
- Modify: `experiencias-page.css`
- Modify: `experiencias-page.js`
- Modify: `experiences-page.test.js`
- Modify: `section-navigation.test.js`

**Interfaces:**
- Consumes: rota `gastronomia.html` da Task 1 e imagem/logo existentes.
- Produces: teaser editorial sem assumir estado ativo de Gastronomia na página de Experiências.

- [ ] **Step 1: Escrever testes que falham**

Testar que o módulo contém um link “Conhecer o restaurante” para `gastronomia.html`, não contém as regras detalhadas de reserva e não alterna `aria-current` para Gastronomia durante a rolagem.

- [ ] **Step 2: Rodar os testes e confirmar RED**

Run: `node --test experiences-page.test.js section-navigation.test.js`

Expected: FAIL porque o bloco e o controlador ainda tratam Gastronomia como seção ativa interna.

- [ ] **Step 3: Simplificar o módulo e a navegação ativa**

Manter uma fotografia, a logo, um parágrafo curto e o CTA para a página nova. Remover de `experiencias-page.js` a alternância interna entre Experiências e Gastronomia; Experiências permanece ativa em toda essa página.

- [ ] **Step 4: Ajustar o CSS do convite**

Preservar o ritmo editorial e a responsividade, removendo regras que só serviam ao bloco detalhado anterior.

- [ ] **Step 5: Rodar os testes da tarefa**

Run: `node --test experiences-page.test.js experiences-mobile.test.js experiences-mobile-modules.test.js section-navigation.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add experiencias.html experiencias-page.css experiencias-page.js experiences-page.test.js section-navigation.test.js
git commit -m "refactor: link experiences to gastronomy page"
```

### Task 6: Metadados, cache e validação integral

**Files:**
- Modify: `gastronomia.html`
- Modify: HTMLs afetados pelas versões de assets
- Modify: `gastronomia-page.test.js`
- Modify: `server-assets.test.js` se o inventário exigir catálogo explícito

**Interfaces:**
- Consumes: página e assets completos das Tasks 1–5.
- Produces: artefato publicável, validado em desktop e mobile.

- [ ] **Step 1: Escrever testes finais de SEO e resiliência que falham**

Testar `title`, meta description, canonical relativo/esperado conforme padrão existente e JSON-LD `Restaurant` com horários e `acceptsReservations`. Verificar também que todos os scripts e estilos referenciados retornam `200` pelo servidor local.

- [ ] **Step 2: Rodar o teste e confirmar RED**

Run: `node --test gastronomia-page.test.js server-assets.test.js`

Expected: FAIL nos metadados ou catálogo ainda ausentes.

- [ ] **Step 3: Completar metadados e cache busting**

Adicionar os dados estruturados confirmados e versionar CSS/JS alterados com uma nova chave `20261014-gastronomia-page-v1`.

- [ ] **Step 4: Rodar a suíte completa**

Run: `node --test *.test.js`

Expected: 0 falhas; registrar explicitamente testes ignorados.

- [ ] **Step 5: Inspecionar desktop e mobile em uma rodada conjunta**

Iniciar `node serve-lan.cjs` e verificar em 1440×900 e 390×844:

- hero, logo e contraste;
- ordem e recortes das imagens;
- ausência de rolagem horizontal;
- horários e regras de reserva;
- menu e CTA flutuante;
- foco, teclado e movimento reduzido;
- destino e mensagem do WhatsApp sem enviar mensagem.

- [ ] **Step 6: Corrigir em um único lote e confirmar uma vez**

Aplicar os defeitos encontrados na inspeção conjunta, repetir apenas os testes afetados e uma segunda captura desktop/mobile.

- [ ] **Step 7: Verificar diff e commit final**

```bash
git diff --check
git status --short
git add gastronomia.html gastronomia.css gastronomia-page.js gastronomia-page.test.js site-config.js index.html experiencias.html experiencias-page.css experiencias-page.js busca.html contato.html assets/gastronomia
git commit -m "feat: launch Flor de Laranjeira gastronomy page"
```

- [ ] **Step 8: Publicar e verificar a URL final**

Enviar os commits à branch autorizada, aguardar o deploy e verificar `https://quintadoslaranjais.vercel.app/gastronomia.html` em desktop e mobile.
