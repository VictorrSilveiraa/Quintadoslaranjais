# Reservation Choice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Intercept every chalet booking action that currently opens Airbnb and offer a shared, accessible choice between direct WhatsApp booking and the correct Airbnb listing.

**Architecture:** A pure CommonJS/browser model formats reservation summaries and WhatsApp URLs. A shared DOM controller consumes that model through one `ReservationChoice.open(...)` API, while `booking-shell.js` provides markup and the existing search, details, and mobile flows become thin callers.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Node Test Runner.

**Spec:** `docs/superpowers/specs/2026-10-14-reservation-choice-design.md`

## Global Constraints

- Preserve the dirty working tree as the current implementation; do not reset, restore, clean, or stage unrelated work.
- Keep `chalet-data.js` as the source of Airbnb listing URLs and continue using `ChaletCatalog.buildReservationUrl`.
- Use WhatsApp number `5588999279960` and the exact approved copy; do not invent a discount percentage or commercial condition.
- Keep review links to Airbnb unchanged.
- Preserve `file://` compatibility, keyboard interaction, focus restoration, `inert` state, scroll locks, and `prefers-reduced-motion`.
- Do not create commits from shared modified files because they contain pre-existing user work; verification evidence replaces per-task commit steps for this working tree.

## Review Focus

- A zero count for children, babies, or pets must still appear as `0` in the WhatsApp message; Task 1 tests it.
- Missing dates must render as `A definir`, never `undefined` or an invalid date; Task 1 tests it.
- Opening over the chalet details modal must restore its pre-existing `inert` relationships after close; Task 2 tests the state manager and Task 4 verifies it in browser.
- The mobile sheet must finish closing before the choice modal receives focus; Task 3 tests the callback contract and Task 4 verifies it at 390 px.
- Review Airbnb links must remain direct review links and never open the booking choice; Task 3 tests the scope.

---

### Task 1: Reservation message model

**Files:**
- Create: `reservation-choice-model.js`
- Create: `reservation-choice-model.test.js`

**Interfaces:**
- Consumes: chalet objects with `name` and booking state `{ checkin, checkout, adults, children, babies, pets }`.
- Produces: `normalizeState(state)`, `formatDate(value)`, `formatSummary(chalet, state)`, `buildWhatsAppMessage(chalet, state)`, and `buildWhatsAppUrl(phone, chalet, state)` through CommonJS and `window.ReservationChoiceModel`.

- [ ] **Step 1: Write the failing model tests**

Cover `15/10/2026`–`16/10/2026`, 3 adults, 0 children, 1 baby, 1 pet; assert every line of the approved message, encoded `wa.me/5588999279960`, compact summary, plural handling, zero values, and `A definir` for missing dates.

- [ ] **Step 2: Run the model test and verify RED**

Run: `node --test reservation-choice-model.test.js`
Expected: FAIL because `reservation-choice-model.js` does not exist.

- [ ] **Step 3: Implement the pure model**

Use safe numeric defaults, ISO date parsing without timezone drift, and `URLSearchParams` for the WhatsApp `text` query.

- [ ] **Step 4: Run the model test and verify GREEN**

Run: `node --test reservation-choice-model.test.js`
Expected: all model tests pass.

### Task 2: Shared accessible modal

**Files:**
- Modify: `booking-shell.js`
- Create: `reservation-choice.js`
- Create: `reservation-choice.css`
- Create: `reservation-choice.test.js`
- Modify: `index.html`
- Modify: `busca.html`

**Interfaces:**
- Consumes: `window.ReservationChoiceModel` and `window.ReservationChoice.open({ chalet, state, airbnbUrl, returnFocus, onClose })` input.
- Produces: `window.ReservationChoice.open(...)`, `window.ReservationChoice.close()`, and the accessible modal markup.

- [ ] **Step 1: Write failing structure and lifecycle tests**

Assert unique dialog IDs, labels and descriptions, real external anchors with safe rel, close affordances, focusable controls, state restoration helpers, and script/style order after their dependencies.

- [ ] **Step 2: Run tests and verify RED**

Run: `node --test reservation-choice.test.js`
Expected: FAIL because the shared modal and controller are absent.

- [ ] **Step 3: Add markup, controller, and responsive styles**

Implement the approved two-option desktop layout, stacked mobile layout, exact copy, safe-area spacing, focus trap, Escape/backdrop close, previous `inert` restoration, scroll-lock coexistence, and reduced-motion handling.

- [ ] **Step 4: Run tests and verify GREEN**

Run: `node --test reservation-choice.test.js`
Expected: all modal structure/lifecycle tests pass.

### Task 3: Connect every booking entry point

**Files:**
- Modify: `busca.js`
- Modify: `chalet-details.js`
- Modify: `booking-mobile-experience.js`
- Modify: `booking-shell.js`
- Modify: `index.html`
- Modify: `busca.html`
- Modify: `contato.html`
- Modify: `experiencias.html`
- Modify: `gastronomia.html`
- Create: `reservation-choice-integration.test.js`

**Interfaces:**
- Consumes: `window.ReservationChoice.open(...)` from Task 2 and `ChaletCatalog.buildReservationUrl(...)`.
- Produces: search, desktop detail, and mobile flows that open the choice modal with the correct chalet, state, Airbnb URL, and focus target.

- [ ] **Step 1: Write failing integration tests**

Assert search uses a button labeled `Reservar`, both detail flows call `ReservationChoice.open`, no booking entry point still directly opens Airbnb, all footer labels read `Reservar`, and review Airbnb URLs remain unchanged.

- [ ] **Step 2: Run tests and verify RED**

Run: `node --test reservation-choice-integration.test.js`
Expected: FAIL on the existing direct Airbnb calls and labels.

- [ ] **Step 3: Wire the shared API into the three flows**

Keep all existing date/capacity validation. In mobile, pass an `onClose`/post-close handoff so the sheet closes before the choice modal focuses. Update cache-busting tokens for every directly changed CSS/JS include.

- [ ] **Step 4: Run focused booking tests and verify GREEN**

Run: `node --test reservation-choice-model.test.js reservation-choice.test.js reservation-choice-integration.test.js chalet-details.test.js booking-mobile-cta.test.js booking-mobile-sheet.test.js search-results-cards.test.js search-flow-browser.test.js footer.test.js`
Expected: all listed tests pass.

### Task 4: Full regression and visual verification

**Files:**
- Modify only files required by a reproduced failure from this task.

**Interfaces:**
- Consumes: completed Tasks 1–3.
- Produces: verified desktop/mobile behavior without overflow, focus regression, or broken routes.

- [ ] **Step 1: Run the complete automated suite**

Run: `node --test *.test.js`
Expected: all tests pass except any documented pre-existing `location-section.test.js` failures that reproduce unchanged from the received baseline.

- [ ] **Step 2: Verify in the local browser**

Start `node serve-lan.cjs`; test search result, desktop chalet details, and the mobile chalet panel at 1440 px and 390/393 px. Confirm WhatsApp text, chalet-specific Airbnb URL, Escape/backdrop close, focus return, and no horizontal overflow.

- [ ] **Step 3: Run the Impeccable detector once**

Run: `impeccable.cmd detect --json reservation-choice.css reservation-choice.js booking-shell.js index.html busca.html`
Expected: no unresolved high-impact visual finding in the new modal.

- [ ] **Step 4: Run final checks**

Run: `git diff --check` and repeat the focused booking tests.
Expected: no whitespace errors and all focused tests pass.

