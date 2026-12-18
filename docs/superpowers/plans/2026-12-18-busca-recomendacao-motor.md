# Recomendação por preço e reserva pelo motor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A busca recomenda o chalé (ou combinação) de menor valor que acomoda o grupo, com frase e "a partir de R$ X/noite", e toda reserva online vai para o motor da HotelLink em vez do Airbnb.

**Architecture:** Preço de referência e construtor do link do motor ficam em `chalet-data.js` (ChaletCatalog). `availability-core.js` (servidor) ordena por preço e devolve `nightlyFrom` + `bookingUrl` por resultado. `search-results-model.js` gera textos; `busca.js` renderiza; `reservation-choice.*` troca a opção Airbnb pela "Reservar online".

**Tech Stack:** HTML/CSS/JS vanilla, Node Test Runner (`node --test *.test.js`).

**Spec:** `docs/superpowers/specs/2026-12-18-busca-recomendacao-motor-design.md`

## Global Constraints

- Motor: base `https://book.securebookings.net/roomrate`, `id=c3976656-ec5c-1793557467-467d-83cc-fd8a140be930`, `lang=br`.
- Datas do motor no formato `15 Jan 2027` (dia sem zero à esquerda, mês inglês abreviado `Jan…Dec`, ano); parâmetros `check_in`, `check_out`, `filter_adult`, `filter_child`, `filter_room`. Bebês e pets não vão no link.
- Preços de referência (centavos, 2 adultos/noite): bromelia 60000, beija-flor 60000, terra 68000, lima 75000, tangerina 75000.
- Não alterar capacidades, avaliações, nem os links `airbnb` dos dados (continuam como dado; avaliações e rodapé seguem citando Airbnb).
- Textos em pt-BR; "valor final na reserva online" sempre acompanha preço exibido.
- Preservar acessibilidade do pop-up (foco, Tab, Escape, `aria-label` com "abre em nova aba").
- Atualizar `?v=` dos JS/CSS alterados nos HTMLs que os carregam.

## Review Focus

- Chalé sem `referenceNightly` → ordena por último e não mostra preço (nunca "R$ NaN").
- Grupo só com adultos < nº de chalés da combinação (ex.: 1 adulto + 5 crianças) → `requiresAssistance`, sem `bookingUrl`, só WhatsApp.
- Check-in no ano seguinte / virada de ano → datas do motor corretas (`31 Dec 2026` → `2 Jan 2027`).
- Combinação mais barata que o chalé único (só com preços hipotéticos) → aparece; com os preços reais nunca aparece junto de chalé único.
- Disponibilidade `unknown` → pop-up só com WhatsApp (comportamento atual preservado).

---

### Task 1: Preço de referência e link do motor no catálogo

**Files:**
- Modify: `chalet-data.js`, `site-config.js`
- Test: `booking-engine.test.js` (novo)

**Interfaces:**
- Produces: `chaletData[key].referenceNightly: number` (centavos); `ChaletCatalog.bookingEngine = { url, id, lang }`; `ChaletCatalog.formatEngineDate(iso: string) => string`; `ChaletCatalog.buildBookingEngineUrl({ checkin, checkout, adults, children = 0, rooms = 1 }) => string`; `QuintaSiteConfig.externalOrigins.bookingEngine = 'https://book.securebookings.net'`.

- [ ] **Step 1: Testes que falham** em `booking-engine.test.js`:
  - `formatEngineDate('2027-01-05') === '5 Jan 2027'`; `formatEngineDate('2026-12-31') === '31 Dec 2026'`.
  - `new URL(buildBookingEngineUrl({ checkin: '2026-12-31', checkout: '2027-01-02', adults: 6, children: 1, rooms: 2 }))`: origin+pathname `https://book.securebookings.net/roomrate`; `id`, `lang=br`; `check_in` = `31 Dec 2026`; `check_out` = `2 Jan 2027`; `filter_adult=6`, `filter_child=1`, `filter_room=2`; sem `infants`/`pets`.
  - Preços: `{ bromelia: 60000, 'beija-flor': 60000, terra: 68000, lima: 75000, tangerina: 75000 }` em `referenceNightly`.
  - `externalOrigins.bookingEngine` igual à origem do link.
- [ ] **Step 2:** `node --test booking-engine.test.js` → FAIL.
- [ ] **Step 3:** Implementar em `chalet-data.js` (usar a origem de `site-config` só se disponível; constante local é aceitável) e `site-config.js`.
- [ ] **Step 4:** `node --test booking-engine.test.js site-config.test.js` → PASS.
- [ ] **Step 5:** Commit `feat: preços de referência e link do motor de reservas`.

### Task 2: Algoritmo de recomendação por preço

**Files:**
- Modify: `availability-core.js`, `availability-core.test.js`, `availability-api.test.js` (só fixtures)

**Interfaces:**
- Consumes: Task 1 (`referenceNightly`, `buildBookingEngineUrl`).
- Produces: cada item de `search(...).results` = `{ type: 'single'|'combo', totalCapacity, chalets: slots[], nightlyFrom: number|null, bookingUrl: string|null, requiresAssistance?: boolean }`. `deepLinks` deixa de existir.

Regras (algoritmo que os testes fixam):
```
candidatos = singles que acomodam (capacidade e pets)
           + combos de 2 e 3 chalés livres, mínimos (sem chalé sobrando — regra atual), com allocate() válido
nightly(opção) = soma de referenceNightly; se algum faltar → null
se existem singles: manter só combos com nightly < menor nightly dos singles (null nunca entra)
ordenar: nightly asc (null por último) → nº de chalés asc → (capacidade total − hóspedes) asc → ordem de prioridade atual
limite: todos os singles + no máx. 3 combos
bookingUrl: single → rooms 1; combo com allocation.directBooking → rooms = nº de chalés; sem directBooking → null
```

- [ ] **Step 1: Testes que falham** em `availability-core.test.js` (fixtures com `referenceNightly`):
  - 2 adultos, todos livres, catálogo real na ordem de prioridade (`terra, beija-flor, bromelia, lima, tangerina`) → ordem `beija-flor, bromelia, terra, lima, tangerina`; `results[0].nightlyFrom === 60000`; `bookingUrl` com `filter_room=1`.
  - 6 adultos, todos livres → primeiro combo = beija-flor + bromelia, `nightlyFrom === 120000`, `bookingUrl` com `filter_adult=6&filter_room=2`; no máximo 3 combos; nenhum single.
  - 4 adultos → só singles (lima, tangerina); nenhum combo.
  - Combo hipotético mais barato (A cap 5 preço 100000, B e C cap 3 preço 30000; 4 adultos) → resultados incluem o combo B+C antes de A.
  - Chalé sem preço → vem por último com `nightlyFrom === null`.
  - 1 adulto + 5 crianças → combo com `requiresAssistance: true` e `bookingUrl === null`.
- [ ] **Step 2:** `node --test availability-core.test.js` → FAIL.
- [ ] **Step 3:** Implementar em `search()`; trocar fixtures `airbnb` dos testes de API por `referenceNightly`.
- [ ] **Step 4:** `node --test availability-core.test.js availability-api.test.js` → PASS.
- [ ] **Step 5:** Commit `feat: busca recomenda pelo menor valor`.

### Task 3: Textos da recomendação

**Files:**
- Modify: `search-results-model.js`, `search-results-model.test.js`

**Interfaces:**
- Produces: `SearchResultsModel.formatNightly(cents: number|null) => string` (`'R$ 600'`, `'R$ 1.200'`, `''` para null); `SearchResultsModel.recommendationText(result, state) => string`.

Textos fixos (nomes sem o prefixo "Chalé "; lista "A e B" / "A, B e C"; `n = adults + children`; "pessoa(s)"):
- combo: `Nenhum chalé recebe {n} pessoas sozinho, mas {lista}, lado a lado, acomodam todo o grupo pelo menor valor.`
- combo com `requiresAssistance`: `Nenhum chalé recebe {n} pessoas sozinho. {lista}, lado a lado, acomodam o grupo — a equipe ajuda a organizar a reserva.`
- single: `Para {n} {pessoa|pessoas}, o {nome completo} é a opção de menor valor livre nessas datas.`

- [ ] **Step 1:** Testes: `formatNightly(60000) === 'R$ 600'`, `formatNightly(120000) === 'R$ 1.200'`, `formatNightly(null) === ''`; os três textos acima com Bromélia/Beija-flor (6 adultos) e Chalé Bromélia (2 adultos), e "1 pessoa".
- [ ] **Step 2:** `node --test search-results-model.test.js` → FAIL.
- [ ] **Step 3:** Implementar (agrupar milhar com ponto sem depender de ICU).
- [ ] **Step 4:** → PASS. **Step 5:** Commit `feat: frases de recomendação da busca`.

### Task 4: Pop-up "Reservar online" no lugar do Airbnb

**Files:**
- Modify: `booking-shell.js`, `reservation-choice.js`, `reservation-choice.css`, `reservation-choice-model.js`, `chalet-details.js`, `busca.js` (botão Reservar do card), testes `reservation-choice*.test.js`, `chalet-details.test.js`, `booking-search.test.js`

**Interfaces:**
- Consumes: Task 1 `buildBookingEngineUrl`.
- Produces: `ReservationChoice.open({ chalet, state, bookingUrl, onlyWhatsApp, returnFocus, onClose })`; `reserveFromMobileBooking` devolve `reservation: { chalet, state, bookingUrl }`. Classe `.reservation-choice-online`. `chalet` pode ter `combo: true` e `names: string[]`.

Copy fixa da opção: título `Reservar online`; texto `Confira os valores e conclua no sistema de reservas da Quinta. Na próxima tela, escolha {nome}.` (combo: `escolha {lista}`); `aria-label`: `Reservar {nome} online (abre em nova aba)`. Mensagem do modal de detalhes: `Depois de escolher as datas, você poderá reservar online ou direto pelo WhatsApp.` WhatsApp de combo: `Olá! Gostaria de solicitar um orçamento para os chalés {lista}.`

- [ ] **Step 1:** Atualizar testes: shell tem `class="reservation-choice-online"` com `target="_blank"`/`rel`, texto `Reservar online`, sem `Airbnb`; JS usa `bookingUrl`; CSS `.reservation-choice-online[hidden]`; detalhes e busca chamam `buildBookingEngineUrl` com `rooms: 1`; mensagem de combo no modelo.
- [ ] **Step 2:** Rodar esses testes → FAIL.
- [ ] **Step 3:** Implementar (o form do modal de detalhes deixa de depender de `active.airbnb`).
- [ ] **Step 4:** `node --test reservation-choice*.test.js chalet-details.test.js booking-search.test.js booking-mobile-cta.test.js` → PASS.
- [ ] **Step 5:** Commit `feat: reserva online pelo motor no lugar do Airbnb`.

### Task 5: Resultados da busca com preço e frase

**Files:**
- Modify: `busca.js`, `busca.css`, `busca.html` (`?v=`), `search-results-cards.test.js`

**Interfaces:**
- Consumes: Tasks 2–4.

Comportamento:
- Acima da lista: `p.search-recommendation-note` com `recommendationText(data.results[0], state)` quando houver resultado.
- Card single: `p.search-price` → `a partir de <strong>R$ 600</strong> / noite` quando `nightlyFrom` existir.
- Combo: título dos nomes; descrição = frase só no primeiro combo, demais `Também acomodam todo o grupo, em chalés separados.`; preço `a partir de R$ 1.200 / noite · {n} chalés`; botão `Reservar os {n} chalés` abre `ReservationChoice` com `{ combo: true, name: lista, names }` e `bookingUrl` do resultado; `requiresAssistance` mantém só WhatsApp.
- Avisos: `Confirme a disponibilidade final na reserva online.` (stale) e rodapé `Calendários podem mudar entre atualizações. Valores de referência para 2 adultos por chalé, com café da manhã; valor final e disponibilidade são confirmados na reserva online.`

- [ ] **Step 1:** Atualizar `search-results-cards.test.js` (novo rodapé exatamente 1 vez; `search-recommendation-note`; `search-price`; sem `search-combo-airbnb`).
- [ ] **Step 2:** → FAIL. **Step 3:** Implementar + estilos em `busca.css` seguindo DESIGN.md (Montserrat, texto `--color-text-muted`, valor em `--color-primary`).
- [ ] **Step 4:** `node --test search-results-cards.test.js` → PASS. **Step 5:** Commit `feat: resultados com frase e preço de referência`.

### Task 6: Textos restantes, cache e verificação

**Files:**
- Modify: `index.html` (FAQ JSON-LD + FAQ visível), `chalet-details.js` (aviso stale), `booking-controller.js` (se citar Airbnb), `?v=` em todos os HTMLs que carregam arquivos alterados, `reservation-choice-integration.test.js`, `scripts/check-search.cjs` (texto)

- FAQ: `... você pode solicitar uma reserva direta pelo WhatsApp, com condição especial, ou concluir a reserva online no sistema oficial da Quinta.`
- [ ] **Step 1:** Ajustar teste de integração (FAQ cita "reserva online", não Airbnb). **Step 2:** FAIL. **Step 3:** Implementar.
- [ ] **Step 4:** `node --test *.test.js` → 0 falhas.
- [ ] **Step 5:** Navegador (`quinta-site`): 2 adultos → Bromélia/Beija-flor primeiro com R$ 600; 6 adultos → combo Beija-flor + Bromélia R$ 1.200 e frase; pop-up abre o motor com datas/hóspedes/2 chalés; modal de detalhes → motor com 1 chalé; mobile 375px.
- [ ] **Step 6:** Commit e `git push origin main`; conferir produção.
