const test = require('node:test');
const assert = require('node:assert/strict');

let chromium;
try {
  ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'));
} catch {
  chromium = null;
}

test('a tela cheia do mapa usa uma camada estável no mobile', { skip: !chromium }, async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  try {
    const context = await browser.newContext({
      viewport: { width: 393, height: 852 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('http://localhost:8765/index.html#localizacao', { waitUntil: 'domcontentloaded' });
    await page.locator('.loc-map-fullscreen').waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('.loc-map-fullscreen').click();
    await page.waitForTimeout(100);

    const state = await page.evaluate(() => {
      const shell = document.querySelector('[data-loc-map-shell]');
      const canvas = shell.querySelector('.maplibregl-canvas');
      const shellRect = shell.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();
      return {
        overlay: shell.classList.contains('loc-map-is-overlay'),
        bodyOverflow: document.body.style.overflow,
        label: shell.querySelector('.loc-map-fullscreen').getAttribute('aria-label'),
        shell: { width: Math.round(shellRect.width), height: Math.round(shellRect.height), top: Math.round(shellRect.top), left: Math.round(shellRect.left) },
        canvas: { width: Math.round(canvasRect.width), height: Math.round(canvasRect.height) },
      };
    });

    assert.equal(state.overlay, true);
    assert.equal(state.bodyOverflow, 'hidden');
    assert.equal(state.label, 'Sair da tela cheia');
    assert.deepEqual(state.shell, { width: 393, height: 852, top: 0, left: 0 });
    assert.deepEqual(state.canvas, { width: 393, height: 852 });

    await page.locator('.loc-map-fullscreen').click();
    assert.equal(await page.locator('[data-loc-map-shell]').evaluate((shell) => shell.classList.contains('loc-map-is-overlay')), false);
    assert.equal(await page.locator('body').evaluate((body) => body.style.overflow), '');
  } finally {
    await browser.close();
  }
});

test('os controles continuam acessíveis após digitar e fechar o teclado no mapa mobile', { skip: !chromium }, async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  try {
    const context = await browser.newContext({
      viewport: { width: 360, height: 780 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const state = { width: 360, height: 780, offsetLeft: 0, offsetTop: 0 };
      const viewport = new EventTarget();
      Object.keys(state).forEach((key) => Object.defineProperty(viewport, key, { get: () => state[key] }));
      Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
      window.__setTestVisualViewport = (nextState) => {
        Object.assign(state, nextState);
        viewport.dispatchEvent(new Event('resize'));
        viewport.dispatchEvent(new Event('scroll'));
      };
    });
    await page.goto('http://localhost:8765/index.html#localizacao', { waitUntil: 'domcontentloaded' });
    await page.locator('.loc-map-fullscreen').waitFor({ state: 'visible', timeout: 10000 });
    await page.locator('.loc-map-fullscreen').click();

    const originInput = page.locator('[data-loc-origin-input]');
    await originInput.fill('ab');
    await page.locator('[data-loc-route-panel]').waitFor({ state: 'visible' });
    await page.locator('.loc-map-recenter').evaluate((button) => { button.hidden = false; });

    const controlsAreTopmost = await page.evaluate(() => {
      return ['.loc-map-fullscreen', '.loc-map-recenter'].map((selector) => {
        const button = document.querySelector(selector);
        const rect = button.getBoundingClientRect();
        const topmost = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return topmost === button || button.contains(topmost);
      });
    });
    assert.deepEqual(controlsAreTopmost, [true, true]);

    await page.evaluate(() => window.__setTestVisualViewport({ height: 500, offsetTop: 120 }));
    const keyboardState = await page.locator('[data-loc-map-shell]').evaluate((shell) => {
      const rect = shell.getBoundingClientRect();
      return { top: Math.round(rect.top), height: Math.round(rect.height) };
    });
    assert.deepEqual(keyboardState, { top: 120, height: 500 });

    await originInput.evaluate((input) => input.blur());
    await page.evaluate(() => window.__setTestVisualViewport({ height: 780, offsetTop: 0 }));
    await page.locator('.loc-map-recenter').evaluate((button) => { button.hidden = false; });

    const finalState = await page.evaluate(() => {
      const shell = document.querySelector('[data-loc-map-shell]');
      const controls = shell.querySelector('.loc-map-controls').getBoundingClientRect();
      return {
        overlay: shell.classList.contains('loc-map-is-overlay'),
        fullscreenVisible: shell.querySelector('.loc-map-fullscreen').getBoundingClientRect().width > 0,
        recenterVisible: shell.querySelector('.loc-map-recenter').getBoundingClientRect().width > 0,
        controlsInsideViewport: controls.top >= 0 && controls.right <= window.innerWidth && controls.bottom <= window.innerHeight,
      };
    });

    assert.deepEqual(finalState, {
      overlay: true,
      fullscreenVisible: true,
      recenterVisible: true,
      controlsInsideViewport: true,
    });
  } finally {
    await browser.close();
  }
});
