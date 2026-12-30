// Run with Playwright installed. Reads public pages in isolated browser contexts.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const sites = ['www', 'blog', 'aham', 'indecision', 'expensify'];
const screens = [[320, 568], [390, 844], [1440, 900]];

async function checkSite(browser, site, output) {
  const page = await browser.newPage({ hasTouch: true, serviceWorkers: 'block' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('https://' + site + '.akashramesh.in', { waitUntil: 'domcontentloaded' });
  const toggle = page.locator('.theme-toggle');
  if (site === 'aham') await page.getByText('Reflection', { exact: true }).first().waitFor();
  else await toggle.waitFor();
  if (site === 'blog') await page.locator('h2 a').first().waitFor();
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => document.fonts.ready);
      const label = [site, width, colorScheme].join('-');
      await page.screenshot({ path: join(output, label + '.png'), animations: 'disabled' });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
      if (site !== 'aham') {
        const bounds = await toggle.boundingBox();
        assert(bounds && bounds.height >= 44 && bounds.width >= 44, label);
      }
    }
  }
  if (site !== 'aham') {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const mode of ['light', 'dark', 'system']) {
      await toggle.click();
      await page.waitForFunction(expected =>
        document.querySelector('.theme-toggle').ariaLabel.toLowerCase().includes(expected), mode);
      assert.equal(await page.locator('dialog[open]').count(), 0);
    }
  }
  await page.close();
}

async function main() {
  const output = mkdtempSync(join(tmpdir(), 'portfolio-checks-'));
  console.log(output);
  const browser = await chromium.launch();
  try {
    await Promise.all(sites.map(site => checkSite(browser, site, output)));
  } finally {
    await browser.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
