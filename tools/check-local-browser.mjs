import { chromium, expect } from '@playwright/test';
import path from 'node:path';
import { localUrl, runningCheckout } from './local-server.mjs';

const screenshots = 'test-results/live-browser';
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'phone', width: 390, height: 844 },
];

async function check() {
  if (!await runningCheckout(process.cwd())) {
    throw new Error(`This checkout is not serving ${localUrl}. Start it with npm run dev and retry.`);
  }

  const browser = await chromium.launch({ headless: true });
  try {
    for (const { name, width, height } of viewports) {
      const context = await browser.newContext({
        baseURL: localUrl, viewport: { width, height }, reducedMotion: 'reduce',
      });
      try {
        const page = await context.newPage();
        const response = await page.goto('/?lang=en#/characters/lenore-engelmeyer', { timeout: 20_000 });
        if (!response?.ok()) throw new Error(`Could not load ${page.url()} (HTTP ${response?.status() ?? 'unavailable'}).`);
        await expect(page.getByRole('heading', { name: 'Le’nore Voren Engelmeyer', exact: true }))
          .toBeVisible({ timeout: 15_000 });
        await page.locator('.character-exhibit .scene-art').evaluate(image => image.decode());
        await page.evaluate(() => document.fonts.ready);
        const file = path.join(screenshots, name + '.png');
        await page.screenshot({ path: file, animations: 'disabled' });
        console.log(`Headless Chromium loaded ${name} at ${width} × ${height}. Screenshot: ${file}`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
}

check().catch(error => {
  console.error('Local browser check failed:', error.message);
  process.exitCode = 1;
});
