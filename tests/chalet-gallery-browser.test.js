const test = require('node:test');
const assert = require('node:assert/strict');

let chromium;
try {
  ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'));
} catch {
  chromium = null;
}

test('o arraste touch conclui a troca mesmo quando o navegador cancela o ponteiro', { skip: !chromium }, async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  try {
    const context = await browser.newContext({
      viewport: { width: 393, height: 852 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('http://localhost:8765/index.html#acomodacoes', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'VER DETALHES' }).first().click();
    const main = page.locator('.gal-main-open');
    await main.waitFor({ state: 'visible' });

    await main.evaluate((element) => {
      const emit = (type, x, y) => element.dispatchEvent(new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 17,
        pointerType: 'touch',
        clientX: x,
        clientY: y,
      }));
      emit('pointerdown', 310, 170);
      emit('pointermove', 220, 174);
      emit('pointercancel', 0, 0);
    });
    await page.waitForTimeout(220);

    assert.match(await main.getAttribute('aria-label'), /Foto 2 de/);

    await main.click();
    assert.equal(await page.locator('.gal-tour').evaluate((element) => element.hidden), false);
  } finally {
    await browser.close();
  }
});
