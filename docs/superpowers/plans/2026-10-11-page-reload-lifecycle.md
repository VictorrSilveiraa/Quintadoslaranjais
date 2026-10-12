# Page Reload Lifecycle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make reloads preserve the browser's position without smooth-scroll jumps, stale scroll-dependent UI, repeated entrance motion, or artificial search loading.

**Architecture:** Add one early page lifecycle controller shared by every public page. It identifies reload/history restoration, temporarily disables smooth scroll, exposes the navigation state, and dispatches one reconciliation event after `pageshow`; existing controllers subscribe to that event. Search loading remains tied to a real transition marker.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Node Test Runner.

**Spec:** Approved in chat on 2026-10-11.

## Global Constraints

- Preserve native browser scroll restoration and hash navigation.
- Preserve `prefers-reduced-motion`, focus handling, and existing booking state architecture.
- Do not change content, chalet data, links, or layout.
- Keep the site functional without a build step.

## Review Focus

- F5 at top, middle, and footer must settle at the same position without animated travel.
- Header, booking dock/FAB, active navigation, and hero shade must match the restored position immediately.
- Reloaded pages must not replay entrance animations already seen.
- Search loading must appear for a real search transition and remain absent on F5.
- Hash navigation and history traversal must remain stable.

---

### Task 1: Shared page lifecycle

**Files:**
- Create: `page-lifecycle.js`
- Create: `page-lifecycle.test.js`
- Modify: `index.html`, `busca.html`, `experiencias.html`, `contato.html`, `styles.css`

- [ ] Write and run failing lifecycle tests.
- [ ] Implement reload/history detection, restoration classes, and the `site:scrollrestored` event.
- [ ] Load the controller early on every public page and add restoration-safe CSS.
- [ ] Run lifecycle tests.

### Task 2: Scroll-dependent component reconciliation

**Files:**
- Modify: `site-nav.js`, `script.js`, `booking-mobile-experience.js`, `experiencias-page.js`, `contato.css`, `experiencias-page.css`
- Test: `page-lifecycle.test.js`

- [ ] Add failing assertions for each controller and restored-motion behavior.
- [ ] Subscribe existing schedulers to `site:scrollrestored` and skip entrance setup on restored navigation.
- [ ] Run lifecycle and related UI tests.

### Task 3: Search loading semantics

**Files:**
- Modify: `assets/search-loading.js`, `search-loading.js`, `search-loading-transition.test.js`

- [ ] Add a failing test for transition-marker-gated reveal.
- [ ] Render immediately and hide the overlay when no real search transition marker exists.
- [ ] Keep root and `assets/` copies synchronized.
- [ ] Run search-loading tests.

### Task 4: Verification

**Files:** none expected.

- [ ] Run all Node tests.
- [ ] Reproduce reloads in the browser on all four pages at top, middle, and footer.
- [ ] Check console errors and inspect the final diff.

