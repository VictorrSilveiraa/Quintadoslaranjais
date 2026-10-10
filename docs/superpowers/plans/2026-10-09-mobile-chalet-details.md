# Modal de Detalhes do Chalé no Mobile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganizar o modal de detalhes dos chalés exclusivamente em telas móveis, com galeria editorial, conteúdo em folha sobreposta e ação de disponibilidade flutuante.

**Architecture:** Manter o mesmo markup e APIs de `chalet-details.js` e `chalet-gallery.js`, movendo os blocos por CSS Grid/contents no breakpoint de 600px. O novo CTA mobile delega ao controlador já existente do modal de chalé, preservando a URL Airbnb específica e o estado de datas/hóspedes.

**Tech Stack:** HTML estático, CSS responsivo, JavaScript vanilla, Node Test Runner.

**Spec:** `C:\Users\victo\Downloads\prompt-codex-detalhes-chale-mobile.md`

## Global Constraints

- Mudanças exclusivas a `@media (max-width: 600px)`; desktop preservado.
- Não alterar textos, ícones, dados ou a regra de URL do Airbnb.
- Reutilizar os seletores de datas/hóspedes existentes; não criar um estado paralelo.
- Manter teclado, foco, Escape e `prefers-reduced-motion` existentes.
- Sem rolagem horizontal da página e com safe area no CTA fixo.

## Review Focus

- Tela de 360px: cards de cômodo continuam roláveis sem alargar o modal.
- Tela de 390px: imagem, curva, faixa de cards e nome aparecem antes da primeira rolagem.
- Tela de 430px: CTA permanece centralizado e não cobre o conteúdo final.
- Abertura de calendário, hóspedes, serviço e galeria oculta o CTA do modal.
- Reserva confirmada conserva a URL Airbnb do chalé aberto com datas e hóspedes do mesmo estado.

---

### Task 1: Estrutura e estética da galeria móvel

**Files:**
- Modify: `chalet-details.css`, `chalet-gallery.css`
- Test: `chalet-details.test.js`

- [ ] Escrever testes que exijam contador no canto inferior direito, cards dentro da folha e regras restritas a 600px.
- [ ] Confirmar falha dos testes.
- [ ] Criar a composição mobile de imagem + folha sobreposta, cartões de cômodos horizontais e controles circulares translúcidos.
- [ ] Ocultar o botão textual de fotos no mobile e usar o contador como entrada acessível para a galeria.
- [ ] Rodar os testes de detalhes e galeria.

### Task 2: Ordem editorial e CTA de disponibilidade móvel

**Files:**
- Modify: `chalet-details.js`, `chalet-details.css`
- Test: `chalet-details.test.js`

- [ ] Escrever testes que exijam a ordem móvel de conteúdo, cartão inline oculto e CTA flutuante.
- [ ] Confirmar falha dos testes.
- [ ] Incluir CTA por modal, delegar ao fluxo já existente de disponibilidade e manter o botão oculto durante camadas superiores.
- [ ] Aplicar `padding-bottom` ao conteúdo e preservar a reserva Airbnb do chalé selecionado.
- [ ] Rodar os testes de detalhes.

### Task 3: Verificação responsiva e regressão

**Files:**
- Modify: `index.html`, `busca.html` apenas para cache-busting se CSS/JS mudar
- Test: `chalet-details.test.js`, `chalet-gallery.test.js`, `booking-mobile-cta.test.js`

- [ ] Validar desktop sem regras mobile ativas.
- [ ] Validar manualmente 360px, 390px e 430px no navegador local.
- [ ] Rodar testes relacionados e a suíte completa; registrar divergências de baseline se aparecerem.
