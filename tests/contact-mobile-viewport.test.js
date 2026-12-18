const test = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

let chromium;
try {
  ({ chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'));
} catch {
  chromium = null;
}

test('o card de contato aparece inteiro na primeira tela do celular', { skip: !chromium }, async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  try {
    for (const viewport of [
      { width: 360, height: 800 },
      { width: 393, height: 852 },
    ]) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      await page.goto(pathToFileURL(path.join(path.join(__dirname, '..'), 'contato.html')).href, { waitUntil: 'domcontentloaded' });

      const panel = await page.locator('.contact-panel').boundingBox();
      assert.ok(panel, `o card deve existir em ${viewport.width}x${viewport.height}`);
      assert.ok(
        panel.y >= 96,
        `o card deve respeitar o cabeçalho em ${viewport.width}x${viewport.height}: topo ${panel.y}px`,
      );
      assert.ok(
        panel.y + panel.height <= viewport.height - 12,
        `o card deve aparecer inteiro em ${viewport.width}x${viewport.height}: base ${panel.y + panel.height}px`,
      );

      await page.close();
    }
  } finally {
    await browser.close();
  }
});
