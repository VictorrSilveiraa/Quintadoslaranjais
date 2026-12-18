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

test('a busca iniciada na home encerra o loading e mostra os resultados', { skip: !chromium }, async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  try {
    const page = await browser.newPage({ viewport: { width: 393, height: 852 }, reducedMotion: 'reduce' });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto(pathToFileURL(path.join(path.join(__dirname, '..'), 'index.html')).href, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => BookingBar.setState({
      checkin: '2026-11-12',
      checkout: '2026-11-14',
      adults: 1,
      children: 0,
      babies: 0,
      pets: 0,
    }));

    await Promise.all([
      page.waitForURL('**/busca.html?*'),
      page.locator('.booking-bar .button-search').click(),
    ]);
    await page.locator('.search-loading').waitFor({ state: 'hidden', timeout: 3000 });

    assert.equal(pageErrors.length, 0, `a busca não deve gerar exceções: ${pageErrors.join(' | ')}`);
    assert.equal(await page.locator('.search-chalet').count(), 5);
    assert.equal(await page.locator('.search-rating--status').count(), 2);
    assert.equal(await page.locator('body').evaluate((body) => body.classList.contains('is-search-loading')), false);
    assert.match(await page.locator('#search-summary').innerText(), /1 hóspede.*12 nov.*14 nov.*2 noites/);
  } finally {
    await browser.close();
  }
});
