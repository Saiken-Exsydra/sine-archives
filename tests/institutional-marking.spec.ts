import { test, expect } from './browser';

test('the viewport follows the open file and releases its folio on exit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?lang=en#/characters/lenore-engelmeyer');
  const readout = page.locator('.sine-vf-calibration .sine-vf-code').last();
  const side = page.locator('.sine-vf-side');
  await expect(side).toHaveText(/FILE 010/);
  await expect(page.locator('.sine-focal > span')).toHaveText(['X 42.0', 'Y 28.0']);
  await expect(page.locator('.field-serial')).toHaveCount(6);
  await expect(page.locator('.archival-insignia img[data-asset="apocachynthion-anchor-deep"]')).toHaveCount(1);
  await expect(page.locator('.archival-insignia img[data-asset="apocachynthion-depth-deep"]')).toHaveCount(1);

  await page.locator('.dossier-entry').click();
  const folio = page.locator('.dossier-folio');
  await expect(folio).toHaveText(/^§ 01 \/ \d+$/);
  await expect(side).toHaveCount(0);
  await expect(page.locator('.sine-focal')).toHaveCount(0);
  await expect(page.locator('.dossier-scroll [data-para-mark]').first()).toHaveAttribute('data-para-mark', '¶ 005');
  const third = page.locator('.dossier-scroll article h2').nth(2);
  await third.evaluate(el => el.scrollIntoView());
  await expect(folio).toHaveText(/^§ 03 \/ \d+$/);
  await expect(readout).toHaveText(await folio.innerText());
  await expect(page.locator('#dossier-contents [aria-current]')).toHaveText(await third.innerText());
  await page.locator('.dossier-close').click();
  await expect(readout).toHaveText(/^\d+%$/);
  await expect(side).toHaveText(/FILE 010/);
  await page.locator('.character-return').click();
  await expect(side).toHaveText('DOM-02 · CHARACTERS');
  await page.locator('.domain-edge.east').click();
  await expect(side).toHaveText('DOM-03 · HISTORY');
  await expect(page.locator('.sine-focal')).toHaveCount(0);
});

test('forced colors retain selection cues without decorative markings', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/characters/rouxinol-kaise');
  await expect(page.locator('.sine-viewport-frame')).toBeHidden();
  await expect(page.locator('.examination-ghost-file')).toBeHidden();
  await expect(page.getByRole('tab', { selected: true })).toHaveCSS('outline-style', 'solid');
  await page.locator('.registry-trigger').click();
  await expect(page.locator('.registry-marks').first()).toBeHidden();
  await expect(page.locator('.registry-filters [aria-pressed=true]')).toHaveCSS('outline-style', 'solid');
  await page.getByRole('button', { name: /Singularity ·/i }).click();
  await expect(page.locator('.registry-portrait')).toHaveCount(1);
});
