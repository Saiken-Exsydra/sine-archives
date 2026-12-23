import { test, expect } from './browser';

test('Portuguese frame labels follow language and route without changing reference codes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?lang=en#/');
  const top = page.locator('.sine-vf-top');
  await expect(top).toContainText('INSTITUTIONAL ENTRY');
  await page.getByRole('link', { name: 'Português (BR)', exact: true }).click();
  await expect(top).toContainText('ENTRADA INSTITUCIONAL');
  const status = page.locator('.sine-vf-status');
  await page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.play());
  await expect(status).toHaveText('ÁUDIO // EM REPRODUÇÃO');
  await page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.pause());
  await expect(status).toHaveText('SISTEMAS // OPERAÇÃO NORMAL');
  await page.goto('/?lang=pt-br#/systems/divination/constellations');
  await expect(top).toContainText('SINE-DIV-001');
  await expect(top).toContainText('DIVINATION // CONSTELAÇÕES');
  await page.goto('/?lang=pt-br#/systems/bloom/garden');
  await expect(top).toContainText('SINE-BLM-GAR');
  await expect(top).toContainText('BLOOM // O JARDIM');
  await page.goto('/?lang=pt-br#/characters/lenore-engelmeyer');
  await expect(top).toContainText('REGISTRO INDIVIDUAL');
  await expect(page.locator('.sine-focal > span')).toHaveText(['X 42,0', 'Y 28,0']);
  await expect(page.locator('.examination-seal textPath')).toContainText('CÓPIA DE ARQUIVO');
});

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
  await expect(side).toHaveText('DOM-03 · SiNE');
  await page.getByRole('button', { name: 'Show History' }).click();
  await expect(side).toHaveText('DOM-04 · HISTORY');
  await expect(page.locator('.sine-vf-top')).toContainText('SINE-IDX-004');
  await expect(page.locator('.sine-vf-bottom')).toBeHidden();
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
