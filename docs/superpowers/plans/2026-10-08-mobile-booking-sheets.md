# Mobile Booking Sheets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar exclusivamente os seletores mobile da barra de reservas em Bottom Sheets estáveis, com calendário vertical progressivo, gesto de fechar e barra responsiva para qualquer resumo de hóspedes.

**Architecture:** A marcação compartilhada recebe regiões explícitas de cabeçalho, rolagem e rodapé. Um modelo JavaScript puro concentra limites de paginação e decisão do gesto; `booking-controller.js` continua responsável pelo estado e escolhe entre o fluxo desktop existente e o fluxo mobile em até 700 px.

**Tech Stack:** HTML gerado por JavaScript, CSS responsivo, JavaScript vanilla, Node Test Runner.

**Spec:** `C:/Users/victo/.codex/attachments/7d8cfa01-e58e-43f8-9e07-af06ec744514/Texto colado.txt`

## Global Constraints

- Nenhuma alteração visual ou funcional no desktop.
- Preservar regras de datas, capacidade, foco, Escape, Tab, valores e redirecionamento.
- Sem dependências novas; manter funcionamento local e `file://`.
- Respeitar `prefers-reduced-motion`, `100dvh` e safe areas.
- Renderizar poucos meses inicialmente e carregar lotes sem recriar o estado da reserva.

## Review Focus

- Arraste curto deve retornar o sheet; arraste longo ou rápido deve fechar.
- Rolagem dos meses não pode iniciar o gesto de fechamento.
- Carregar mais deve manter posição, ordem e limite de meses.
- Resumos com bebês e pets não podem sobrepor datas ou botão.
- Abrir, fechar e alternar diálogos deve preservar seleções e foco.

---

### Task 1: Modelo mobile testável

**Files:**
- Create: `booking-mobile-model.js`
- Create: `booking-mobile-model.test.js`

**Interfaces:**
- Produces: `BookingMobile.nextMonthCount(current)`, `BookingMobile.monthsNeeded(start, target)`, `BookingMobile.shouldDismissDrag(input)` e constantes de paginação.

- [ ] Escrever testes para lote inicial, incremento, limite, distância e velocidade do gesto.
- [ ] Rodar o teste e confirmar falha por módulo ausente.
- [ ] Implementar o menor modelo puro que satisfaça os casos.
- [ ] Rodar o teste e confirmar sucesso.

### Task 2: Estrutura dos Bottom Sheets

**Files:**
- Modify: `booking-shell.js`
- Modify: `index.html`
- Modify: `busca.html`

**Interfaces:**
- Consumes: classes `booking-sheet-handle`, `booking-calendar-scroll`, `booking-guest-scroll` e `booking-sheet-footer`.

- [ ] Escrever teste de integração da estrutura acessível e da ordem dos scripts.
- [ ] Confirmar falha contra a marcação atual.
- [ ] Separar cabeçalho, área rolável e rodapé; adicionar handle e ação "Carregar mais datas".
- [ ] Atualizar cache busting e confirmar sucesso.

### Task 3: Calendário vertical e gesto compartilhado

**Files:**
- Modify: `booking-controller.js`
- Modify: `chalet-details.css`

**Interfaces:**
- Consumes: API `BookingMobile` da Task 1 e estrutura da Task 2.
- Produces: renderização mobile progressiva e gesto restrito ao handle.

- [ ] Escrever teste que exercite paginação, seleção e fechamento sem alterar o caminho desktop.
- [ ] Confirmar falha no comportamento atual.
- [ ] Renderizar quatro meses iniciais, adicionar três por lote até quinze e esconder setas somente no mobile.
- [ ] Implementar arraste com limiar de distância/velocidade, retorno elástico e respeito a movimento reduzido.
- [ ] Aplicar layout mobile com overlay, cantos superiores, rolagem interna e rodapé fixo com safe area.
- [ ] Confirmar sucesso dos testes.

### Task 4: Integridade da barra e do seletor de hóspedes

**Files:**
- Modify: `styles.css`
- Modify: `chalet-details.css`

**Interfaces:**
- Produces: resumo flexível em duas colunas e sheet de hóspedes rolável sem overflow horizontal.

- [ ] Escrever regressão para o estado com hóspedes, bebês e pets.
- [ ] Confirmar a falha provocada pelo layout especial de três linhas.
- [ ] Remover a mudança frágil de grade, permitir altura intrínseca na hero e alinhar texto/stepper com `min-width: 0`.
- [ ] Confirmar sucesso dos testes.

### Task 5: Validação final

**Files:**
- Test: `*.test.js`

- [ ] Validar manualmente 320, 390 e 430 px com toque: abrir, rolar, carregar, selecionar, limpar, arrastar e editar hóspedes.
- [ ] Validar 1024 px para confirmar que o desktop continua com dois meses e setas.
- [ ] Rodar testes pertinentes e depois `node --test *.test.js`.
- [ ] Registrar separadamente quaisquer falhas preexistentes.
