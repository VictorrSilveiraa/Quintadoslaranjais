/* Run with PLAYWRIGHT_MODULE pointing to an installed Playwright package. */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const SiteConfig = require('../js/site-config.js');
const base = process.env.SITE_URL || SiteConfig.local.origin;
const state = { checkin: '2030-12-30', checkout: '2031-01-02', adults: 2, children: 1, babies: 1, pets: 2 };
const query = 'check_in=2030-12-30&check_out=2031-01-02&adults=4&children=0&infants=1&pets=2';
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base);
    await page.evaluate(s => BookingBar.setState(s), state);
    await page.locator('.guest-trigger').click();
    await page.locator('#booking-guests-menu [data-guest-type="children"] [data-step="1"]').click();
    await page.locator('.guest-done').click();
    await Promise.all([page.waitForURL('**/busca.html?*'), page.locator('.button-search').click()]);
    assert.equal(new URL(page.url()).searchParams.get('children'), '2');
    assert.equal(await page.locator('.search-chalet--featured').getAttribute('data-chalet-result'), 'lima');
    const reservation = new URL(await page.locator('.search-chalet--featured .search-reserve').getAttribute('href'));
    assert.equal(reservation.pathname, '/rooms/819817143471556212');
    for (const [key, value] of Object.entries({ adults: '2', children: '2', infants: '1', pets: '2', guests: '4' })) assert.equal(reservation.searchParams.get(key), value);
    await page.locator('.search-chalet--featured .search-details').click();
    assert.equal(await page.locator('.chalet-modal-guest-trigger strong').textContent(), '4 hóspedes, 1 bebê, 2 animais de estimação');
    assert.equal(await page.locator('.chalet-modal-availability [name="checkin"]').inputValue(), state.checkin);
    await page.locator('.chalet-modal-guest-trigger').click();
    await page.locator('.chalet-modal-guest-menu .service-animal-link').click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.chalet-modal-guest-menu').isVisible(), true);
    await page.locator('.chalet-modal-guests-done').click();
    await page.locator('.gal-view-all').click();
    await page.locator('.gal-room-heading').first().waitFor({ state: 'visible' });
    await page.locator('.gal-tour-back').click();
    await page.locator('.chalet-modal-close').click();
    assert.equal(await page.locator('.search-chalet--featured .search-details').evaluate(e => e === document.activeElement), true);
    await page.locator('[data-chalet-result="terra"] .search-details').click();
    assert.match(await page.locator('.chalet-modal-guest-trigger strong').textContent(), /^4 hóspedes/);
    assert.equal(await page.locator('.chalet-modal-book').isDisabled(), true);
    await page.locator('.chalet-modal-guest-trigger').click();
    await page.locator('.chalet-modal-guest-row[data-type="children"] [data-step="-1"]').click();
    await page.locator('.chalet-modal-guests-done').click();
    assert.equal(await page.locator('.chalet-modal-book').isDisabled(), false);
    await page.evaluate(() => { window.open = url => { window.capturedReservation = url; return {}; }; });
    await page.locator('.chalet-modal-book').click();
    const modalUrl = new URL(await page.evaluate(() => window.capturedReservation));
    assert.equal(modalUrl.pathname, '/rooms/883176059632724325');
    assert.equal(modalUrl.searchParams.get('guests'), '3');
    await page.locator('.chalet-modal-close').click();
    assert.equal(await page.evaluate(() => BookingResults.current.children), 2);
    // Unsubmitted edits must not alter links or modal initialization.
    await page.evaluate(s => BookingBar.setState({ ...s, adults: 1, children: 0 }), state);
    await page.locator('.search-chalet--featured .search-details').click();
    assert.match(await page.locator('.chalet-modal-guest-trigger strong').textContent(), /^4 hóspedes/);
    await page.locator('.chalet-modal-close').click();
    await page.locator('.button-search').click();
    assert.equal(await page.locator('.search-chalet--featured').getAttribute('data-chalet-result'), 'terra');
    await page.locator('.search-chalet--featured .search-details').click();
    await page.goBack();
    assert.equal(await page.locator('.chalet-modal-backdrop').isVisible(), false);
    assert.equal(await page.locator('.search-chalet--featured').getAttribute('data-chalet-result'), 'lima');
    await page.goForward();
    assert.equal(await page.locator('.search-chalet--featured').getAttribute('data-chalet-result'), 'terra');
    await page.reload();
    assert.equal(await page.locator('.search-chalet--featured').getAttribute('data-chalet-result'), 'terra');
    await page.locator('[data-date-field="checkout"]').click();
    await page.locator('#booking-calendar [data-date="2031-01-03"]').click();
    await page.locator('.button-search').click();
    assert.equal(new URL(page.url()).searchParams.get('check_out'), '2031-01-03');
    for (const tail of ['&adults=6', '&adults=1&pets=3']) {
      await page.goto(`${base}/busca.html?check_in=2030-12-30&check_out=2031-01-02${tail}`);
      assert.equal(await page.locator('.search-reserve').count(), 0);
      assert.equal(await page.locator('.search-chalet--incompatible').count(), 3);
    }
    for (const tail of ['', '?check_in=2030-02-30&check_out=2030-03-02', '?check_in=2030-12-30&check_out=2031-01-02&adults=-2']) {
      await page.goto(`${base}/busca.html${tail}`);
      assert.equal(await page.locator('.search-chalet').count(), 0);
      assert.ok(await page.locator('.booking-message').textContent());
    }
    for (const width of [1440, 1366, 768, 375]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(`${base}/busca.html?${query}`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const photos = page.locator('.search-chalet-visual > img');
      for (let i = 0; i < await photos.count(); i++) {
        await photos.nth(i).scrollIntoViewIfNeeded();
        await photos.nth(i).evaluate(e => e.decode());
      }
      await page.locator('.search-chalet--featured .search-details').click();
      await page.locator('.gal-view-all').click();
      await page.locator('.gal-room-heading').first().waitFor({ state: 'visible' });
      await page.locator('.gal-tour-back').click();
      await page.locator('.chalet-modal-close').click();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.screenshot({ path: `${process.env.TEMP}/busca-verified-${width}.png`, fullPage: true });
    }
    assert.deepEqual(errors, []);
    console.log('PASS: hero → results → modal → Airbnb parameters; incompatible groups; committed state; calendar; history; invalid URLs; responsive tour at 4 widths.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
