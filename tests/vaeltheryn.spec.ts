import { expect, test } from './browser';

const out = 'test-results/react-review/';

test('Singularity parallax keeps the core aligned and resets when motion is reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?lang=pt-br#/characters/vaeltheryn');
  await page.locator('.dossier-entry').click();
  const surface = page.locator('.singularity-surface');
  await expect(surface).toHaveCSS('--dossier-cut', '0%');
  const paper = surface.locator('.singularity-page-warp');
  await expect(paper).toHaveCSS('filter', 'none');
  await surface.hover({ position: { x: 50, y: 100 } });
  await expect.poll(() => surface.evaluate(el => {
    const offset = (selector: string) => getComputedStyle(el.querySelector(selector)!).translate;
    const field = offset('.singularity-field');
    return parseFloat(field) < 0 && field === offset('.singularity-core-button')
      && parseFloat(offset('.singularity-page-warp')) > 0;
  })).toBe(true);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(paper).toHaveCSS('translate', 'none');
  await expect(surface.locator('.singularity-field')).toHaveCSS('translate', 'none');
  const core = surface.locator('.singularity-core-button');
  await expect(core).toHaveCSS('translate', 'none');
  await core.press('Enter');
  await expect(surface).toHaveAttribute('data-stage', '1');
  await core.press('Escape');
  await expect(page.locator('.dossier-entry')).toBeFocused();
});

test('Vael’Theryn renders as an enigmatic Unknown record and opens the CSS Singularity Dossier', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?lang=en#/characters/vaeltheryn');

  const hero = page.locator('.character-exhibit .scene-art');
  await expect(hero).toHaveCount(1);
  await hero.evaluate((img: HTMLImageElement) => img.decode());

  await expect(page.locator('.character-exhibit')).toHaveAttribute('data-anomaly', 'singularity');
  await expect(page.locator('.character-caption h3')).toHaveText('Vael’Theryn');
  await expect(page.locator('.character-rank')).toHaveText('The Man Between the Lines');
  await expect(page.locator('.affiliation-insignia, .archival-insignia, .overview-details')).toHaveCount(0);

  const values = page.locator('.examination-content:not([inert]) .personal-particulars dd');
  await expect(values).toHaveCount(6);
  await expect(values).toHaveText(['Unknown', 'Unknown', 'Unknown', 'Unknown', 'Unknown', 'Unknown']);

  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out + 'vaeltheryn-overview-1440.png' });

  await page.getByRole('tab', { name: 'Abilities' }).click();
  await expect(page.getByRole('tabpanel')).toContainText("more interested in the paper itself");
  await page.screenshot({ path: out + 'vaeltheryn-abilities-1440.png' });

  // Open the Complete Dossier -> Singularity surface instead of Markdown
  const entry = page.getByRole('link', { name: 'Complete Dossier', exact: true });
  await entry.click();

  const surface = page.locator('.singularity-surface:not([inert])');
  const close = page.getByRole('link', { name: 'Close Dossier', exact: true });
  await expect(surface).toBeVisible();
  await expect(close).toBeFocused();
  await expect(page.locator('.dossier-scroll')).toHaveCount(0);

  const dot = surface.locator('.singularity-dot');
  const core = surface.locator('.singularity-core-button');
  await expect(dot).toBeVisible();
  await expect(surface).toHaveAttribute('data-stage', '0');

  async function settled() {
    await page.evaluate(async () => {
      await document.fonts.ready;
      const animations = document.querySelector('.character-exhibit')!.getAnimations({ subtree: true });
      await Promise.allSettled(animations.filter(a => a.effect?.getComputedTiming().endTime !== Infinity).map(a => a.finished));
    });
  }

  // Wait for reveal transition to settle
  await expect(surface).toHaveCSS('--dossier-cut', '0%');
  await settled();

  // Verify concentric field and singularity dot share the exact same center
  const fieldBox = (await surface.locator('.singularity-orbit-mid').boundingBox())!;
  const dotBox = (await dot.boundingBox())!;
  expect(Math.abs((fieldBox.x + fieldBox.width / 2) - (dotBox.x + dotBox.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs((fieldBox.y + fieldBox.height / 2) - (dotBox.y + dotBox.height / 2))).toBeLessThanOrEqual(1);

  await page.screenshot({ path: out + 'vaeltheryn-singularity-0-1440.png' });

  // Inspect deeper into the singularity
  await core.click();
  await expect(surface).toHaveAttribute('data-stage', '1');
  await expect(surface.locator('.singularity-line')).toContainText('reading the ink');
  await settled();
  await page.screenshot({ path: out + 'vaeltheryn-singularity-1-1440.png' });

  await core.click();
  await expect(surface).toHaveAttribute('data-stage', '2');
  await expect(surface.locator('.singularity-line')).toContainText('wash up on the Shores');
  await core.click();
  await expect(surface).toHaveAttribute('data-stage', '3');
  await expect(surface.locator('.singularity-line')).toContainText('call it the Archive');
  await core.click();
  await expect(surface).toHaveAttribute('data-stage', '4');
  await expect(surface.locator('.singularity-line')).toContainText('Still staring into the dot');
  await settled();
  await page.screenshot({ path: out + 'vaeltheryn-singularity-4-1440.png' });

  // Mobile viewport check (with stage 3 longest whisper active to verify spacing)
  await page.setViewportSize({ width: 390, height: 844 });
  await core.click(); // back to 0
  await expect(surface).toHaveAttribute('data-stage', '0');
  await expect(surface.locator('.singularity-line')).toHaveCount(0);
  await core.click(); // 1
  await core.click(); // 2
  await core.click(); // 3
  await settled();
  await expect(dot).toBeVisible();
  await expect(close).toBeInViewport();
  await page.screenshot({ path: out + 'vaeltheryn-singularity-390.png' });

  // Close returns focus and preserves tab
  await close.click();
  await expect(surface).toHaveCount(0);
  await expect(entry).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Abilities' })).toHaveAttribute('aria-selected', 'true');
  await settled();
  await page.screenshot({ path: out + 'vaeltheryn-examination-390.png' });
});
