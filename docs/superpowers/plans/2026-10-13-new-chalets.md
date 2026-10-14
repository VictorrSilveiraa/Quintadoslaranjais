# Chalés Beija-flor e Bromélia Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrar Chalé Beija-flor e Chalé Bromélia ao catálogo, à home, à busca, aos detalhes, às galerias e às reservas no Airbnb com apresentação responsiva e dados verificáveis.

**Architecture:** Manter `chalet-data.js` como fonte central e ampliar os consumidores existentes em vez de criar fluxos paralelos. Normalizar os assets fornecidos em diretórios próprios, reutilizar os cômodos compartilhados já aprovados e adaptar as interfaces para registros novos sem avaliações.

**Tech Stack:** HTML, CSS, JavaScript vanilla, Node Test Runner, formatos WebP/AVIF e servidor estático `serve-lan.cjs`.

**Spec:** `docs/superpowers/specs/2026-10-13-new-chalets-design.md`

## Global Constraints

- Preservar funcionamento em `file://` e não introduzir dependências de build.
- Não alterar capacidades, textos, avaliações ou URLs dos três chalés existentes.
- Usar exatamente as descrições, capacidades e identificadores Airbnb aprovados para os dois novos chalés.
- Substituir “Jacuzzi rústica externa” por “Frigobar” apenas nos novos chalés.
- Não inventar nota ou quantidade de avaliações; apresentar os dois registros como “Novo”.
- Preservar foco, Escape, contenção de Tab, `aria-*`, gestos mobile e `prefers-reduced-motion`.
- Manter `width`, `height`, `loading="lazy"` e `decoding="async"` nas imagens dos cards.
- Atualizar cache busting de todos os arquivos diretamente alterados nos HTMLs.

## Review Focus

- Uma busca de 3 hóspedes deve incluir os novos chalés; uma busca de 4 hóspedes deve excluí-los com a justificativa de capacidade.
- URLs Airbnb devem manter check-in, check-out e todos os contadores mesmo quando o anúncio base não possui parâmetros.
- Interfaces de card e modal nunca devem renderizar “undefined avaliações” para registros com estado `Novo`.
- A galeria deve abrir com uma capa válida e manter os cômodos compartilhados mesmo sem duplicar arquivos.
- A grade de cinco cards deve permanecer equilibrada em desktop, tablet e mobile sem alterar a ordem de foco do DOM.

---

### Task 1: Normalizar e otimizar as fotografias fornecidas

**Files:**
- Create: `assets/chale-beija-flor/exterior/*.{webp,avif}`
- Create: `assets/chale-beija-flor/quarto/*.{webp,avif}`
- Create: `assets/chale-beija-flor/banheiro/*.{webp,avif}`
- Create: `assets/chale-beija-flor/sala/*.{webp,avif}`
- Create: `assets/chale-bromelia/exterior/*.{webp,avif}`
- Create: `assets/chale-bromelia/quarto/*.{webp,avif}`
- Create: `assets/chale-bromelia/banheiro/*.{webp,avif}`
- Test: `new-chalets.test.js`

**Interfaces:**
- Consumes: fotografias em `Fotos Chalé Beija-flor/` e `Fotos Chalé Bromélia/`.
- Produces: caminhos estáveis `assets/chale-beija-flor/...` e `assets/chale-bromelia/...`, com `capa.webp` em cada diretório `exterior`.

- [ ] **Step 1: Escrever o teste de assets**

Adicionar `new-chalets.test.js` com o teste `assets dos novos chalés usam caminhos normalizados e capas válidas`, verificando a existência de `assets/chale-beija-flor/exterior/capa.webp` e `assets/chale-bromelia/exterior/capa.webp` e que ambas possuem tamanho maior que zero.

- [ ] **Step 2: Executar o teste para confirmar a falha**

Run: `node --test new-chalets.test.js`

Expected: FAIL porque as capas normalizadas ainda não existem.

- [ ] **Step 3: Inspecionar dimensões e orientação das imagens**

Gerar um inventário com caminho, largura, altura e tamanho; confirmar visualmente as duas imagens `Imagem principal.jpeg` antes de escolhê-las como capa.

- [ ] **Step 4: Criar os assets normalizados**

Converter as imagens JPEG para WebP com qualidade visual alta e manter AVIF de origem quando já otimizado. Nomear sequencialmente `01`, `02`, etc., usar `capa.webp` para a principal e não modificar as pastas de origem.

- [ ] **Step 5: Executar o teste de assets**

Run: `node --test new-chalets.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add new-chalets.test.js assets/chale-beija-flor assets/chale-bromelia
git commit -m "feat: add optimized assets for new chalets"
```

### Task 2: Ampliar o catálogo e as regras de reserva

**Files:**
- Modify: `chalet-data.js`
- Modify: `booking-search.js`
- Modify: `booking-search.test.js`
- Modify: `chalet-details.test.js`
- Modify: `new-chalets.test.js`

**Interfaces:**
- Consumes: caminhos produzidos pela Task 1.
- Produces: `ChaletCatalog.chaletData['beija-flor']`, `ChaletCatalog.chaletData.bromelia` e ordenação editorial dos cinco registros em `BookingSearch.search(state)`.

- [ ] **Step 1: Escrever testes de catálogo que falham**

Em `new-chalets.test.js`, verificar para cada novo registro: nome exato, `capacity === 3`, `petCapacity === 2`, URL Airbnb com o ID correto, `statusLabel === 'Novo'`, descrição exata, capa normalizada, presença de `['minibar', 'Frigobar']` e ausência de qualquer comodidade com “Jacuzzi”.

- [ ] **Step 2: Escrever testes de busca e URL que falham**

Em `booking-search.test.js`, verificar que 3 hóspedes incluem as chaves `beija-flor` e `bromelia`, 4 hóspedes as movem para incompatíveis e `buildReservationUrl` produz `check_in`, `check_out`, `guests`, `adults`, `children`, `infants` e `pets` corretos para os dois IDs.

- [ ] **Step 3: Executar os testes para confirmar as falhas**

Run: `node --test new-chalets.test.js booking-search.test.js chalet-details.test.js`

Expected: FAIL porque os registros e a nova ordenação ainda não existem.

- [ ] **Step 4: Implementar dados compartilhados dos chalés intimistas**

Adicionar ao `paths` o ícone `minibar` e criar dados compartilhados para fatos, comodidades e narrativa dos dois novos registros. Usar 1 quarto, 1 cama, banheiro privado, capacidade 3, frigobar e os textos aprovados sem inferir tipo de cama.

- [ ] **Step 5: Implementar os registros e a ordem editorial**

Adicionar `beija-flor` e `bromelia` ao objeto `data`, atribuir `key`, `statusLabel` e `cover`, e atualizar a lista ordenada de `booking-search.js` para `['terra', 'beija-flor', 'bromelia', 'lima', 'tangerina']` antes do ranqueamento por capacidade.

- [ ] **Step 6: Executar os testes de catálogo e busca**

Run: `node --test new-chalets.test.js booking-search.test.js chalet-details.test.js`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add chalet-data.js booking-search.js booking-search.test.js chalet-details.test.js new-chalets.test.js
git commit -m "feat: add new chalets to booking catalog"
```

### Task 3: Integrar galerias próprias e áreas compartilhadas

**Files:**
- Modify: `chalet-gallery-data.js`
- Modify: `chalet-gallery-data.test.js`
- Modify: `new-chalets.test.js`

**Interfaces:**
- Consumes: assets normalizados da Task 1 e `ChaletGalleryData.getGallery(key)` existente.
- Produces: galerias completas para `beija-flor` e `bromelia`, com cada foto no formato `{ src, alt, width, height, roomId, roomTitle, index }` após `buildGallery`.

- [ ] **Step 1: Escrever testes de galeria que falham**

Verificar que as duas galerias possuem fotos, começam por `exterior`, contêm `quarto`, `banheiro`, `area-de-jantar` e `jardim-compartilhado`, não possuem placeholders e usam apenas arquivos existentes.

- [ ] **Step 2: Adicionar o caso de caminhos compartilhados**

Verificar que as fotos de `area-de-jantar` e `jardim-compartilhado` apontam para assets compartilhados já existentes e que os índices globais permanecem sequenciais e únicos.

- [ ] **Step 3: Executar os testes para confirmar as falhas**

Run: `node --test chalet-gallery-data.test.js new-chalets.test.js`

Expected: FAIL porque não há galerias para as novas chaves.

- [ ] **Step 4: Implementar as duas galerias**

Adicionar os ambientes próprios com dimensões reais e textos alternativos descritivos. Reutilizar o conjunto de área de jantar e jardim compartilhado já presente no catálogo, por referência de dados ou por uma constante compartilhada dentro do mesmo arquivo.

- [ ] **Step 5: Executar os testes de galeria**

Run: `node --test chalet-gallery-data.test.js new-chalets.test.js chalet-gallery-browser.test.js gallery-navigation.test.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add chalet-gallery-data.js chalet-gallery-data.test.js new-chalets.test.js
git commit -m "feat: add galleries for new chalets"
```

### Task 4: Apresentar cinco chalés na home e no rodapé

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `chalet-arrival.js`
- Modify: `chalet-arrival.test.js`
- Modify: `chalet-card-mobile.test.js`
- Modify: `chalet-card-titles.test.js`
- Modify: `footer.test.js`
- Modify: `new-chalets.test.js`

**Interfaces:**
- Consumes: chaves, capas e conteúdo da Task 2.
- Produces: cinco `.chalet-card`, cada um com `data-chalet` compatível com `ChaletDetails.open(key, trigger)` e uma grade responsiva sem alteração da ordem do DOM.

- [ ] **Step 1: Escrever testes estruturais e responsivos que falham**

Verificar cinco cards na ordem `lima`, `terra`, `tangerina`, `beija-flor`, `bromelia`; dois links adicionais no rodapé; `Novo` sem estrela nos novos cards; CSS desktop de seis trilhas com cards ocupando duas trilhas e segunda linha centralizada; tablet em duas colunas com quinto centralizado; mobile em uma coluna.

- [ ] **Step 2: Escrever teste de animação para cinco elementos**

Atualizar `chalet-arrival.test.js` para comprovar que os seletores e atrasos não se limitam aos três primeiros cards e que `prefers-reduced-motion` continua desativando a chegada.

- [ ] **Step 3: Executar os testes para confirmar as falhas**

Run: `node --test new-chalets.test.js chalet-arrival.test.js chalet-card-mobile.test.js chalet-card-titles.test.js footer.test.js`

Expected: FAIL porque a home ainda contém três cards.

- [ ] **Step 4: Adicionar os cards e links**

Inserir HTML semântico para os dois chalés, com `<picture>`, dimensões reais, lazy loading, descrição, três fatos, selo `Novo` e botão acessível “Ver detalhes”. Acrescentar os dois botões ao rodapé.

- [ ] **Step 5: Implementar a grade de cinco cards**

No desktop, usar seis trilhas e `grid-column: span 2`, posicionando o quarto e o quinto cards nas trilhas centrais da segunda linha. Manter duas colunas no tablet com o quinto card centralizado e uma coluna no mobile. Generalizar animações `nth-child` para os novos elementos sem aumentar movimento no mobile.

- [ ] **Step 6: Executar os testes da home**

Run: `node --test new-chalets.test.js chalet-arrival.test.js chalet-card-mobile.test.js chalet-card-titles.test.js footer.test.js performance-home.test.js`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add index.html styles.css chalet-arrival.js chalet-arrival.test.js chalet-card-mobile.test.js chalet-card-titles.test.js footer.test.js new-chalets.test.js
git commit -m "feat: present five chalets on home"
```

### Task 5: Adaptar detalhes e resultados ao estado “Novo”

**Files:**
- Modify: `chalet-details.js`
- Modify: `busca.js`
- Modify: `chalet-details.css`
- Modify: `busca.css`
- Modify: `chalet-details.test.js`
- Modify: `search-results-cards.test.js`
- Modify: `search-flow-browser.test.js`
- Modify: `new-chalets.test.js`

**Interfaces:**
- Consumes: `statusLabel?: string`, `rating?: string` e `reviews?: number` do catálogo.
- Produces: `renderReviewMeta(chalet)` ou lógica equivalente que exibe “Novo” quando `statusLabel` existe e somente exibe nota/contagem quando os dois valores são válidos.

- [ ] **Step 1: Escrever testes do modal que falham**

Verificar que abrir cada novo chalé preenche título, descrição, capacidade e “Novo”, sem produzir `undefined avaliações`, e que o formulário limita adultos mais crianças a 3.

- [ ] **Step 2: Escrever testes dos resultados que falham**

Verificar que os resultados renderizam cinco opções em uma busca compatível, mostram “Novo” nos dois novos cards, abrem as respectivas galerias e geram links para os IDs Airbnb corretos.

- [ ] **Step 3: Executar os testes para confirmar as falhas**

Run: `node --test chalet-details.test.js search-results-cards.test.js search-flow-browser.test.js new-chalets.test.js`

Expected: FAIL porque as interfaces pressupõem avaliação numérica.

- [ ] **Step 4: Adaptar metadados de avaliação no modal e na busca**

Criar um único ramo explícito em cada renderizador: `statusLabel` exibe o selo textual; caso contrário, preservar nota e avaliações atuais. Atualizar os `aria-label` para não anunciar informação inexistente.

- [ ] **Step 5: Estilizar o estado “Novo”**

Adicionar estilos com Montserrat 500, terracota ou marrom principal, caixa alta e tracking compatível, sem aumentar a altura dos cards nem competir com o CTA.

- [ ] **Step 6: Executar os testes de detalhes e resultados**

Run: `node --test chalet-details.test.js search-results-cards.test.js search-flow-browser.test.js new-chalets.test.js booking-mobile-cta.test.js booking-picker-parity.test.js`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add chalet-details.js busca.js chalet-details.css busca.css chalet-details.test.js search-results-cards.test.js search-flow-browser.test.js new-chalets.test.js
git commit -m "feat: support new chalet presentation states"
```

### Task 6: Cache busting, regressão completa e inspeção visual

**Files:**
- Modify: `index.html`
- Modify: `busca.html`
- Test: todos os arquivos `*.test.js`

**Interfaces:**
- Consumes: todos os arquivos alterados nas Tasks 1–5.
- Produces: HTMLs apontando para as versões novas e implementação pronta para publicação.

- [ ] **Step 1: Atualizar versões de assets**

Atualizar as query strings de `chalet-data.js`, `chalet-gallery-data.js`, `chalet-details.js`, `chalet-details.css`, `styles.css`, `busca.js` e `busca.css` em cada HTML que os carrega.

- [ ] **Step 2: Executar a suíte completa**

Run: `node --test *.test.js`

Expected: 0 falhas; apenas skips previamente intencionais.

- [ ] **Step 3: Verificar consistência do diff**

Run: `git diff --check`

Expected: nenhuma linha de erro.

- [ ] **Step 4: Inspecionar desktop**

Iniciar `node serve-lan.cjs` e validar em largura de desktop: grade 3+2 centralizada, abertura de ambos os detalhes, galeria, seleção de datas/hóspedes e busca exibindo cinco opções compatíveis.

- [ ] **Step 5: Inspecionar mobile**

Validar em 390–414 px: cards em coluna, área “Novo”, modal, swipe da galeria, reserva mobile, resultados, retorno de foco e ausência de overflow horizontal.

- [ ] **Step 6: Verificar URLs externas sem concluir reserva**

Inspecionar os `href` gerados para confirmar IDs, datas e hóspedes sem efetuar reserva no Airbnb.

- [ ] **Step 7: Commit final de integração**

```bash
git add index.html busca.html
git commit -m "chore: version five-chalet release assets"
```

- [ ] **Step 8: Revisão e publicação**

Revisar o diff completo, enviar `main` ao GitHub, aguardar a Vercel servir as novas versões e repetir a inspeção essencial no domínio público.
