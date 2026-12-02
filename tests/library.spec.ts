import { test, expect } from './browser';

test('Library search and engraving retain their state across languages and history', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/systems/redactory/library');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: /The collection/ }).press('Enter');
  await expect(page.getByRole('heading', { name: 'The collection' })).toBeFocused();
  const search = page.getByRole('searchbox');
  const ink = page.locator('.plate-overlay > path').first();
  await expect(ink).toHaveCSS('stroke-dashoffset', '0px');
  await search.fill('syntax');
  await expect(page.getByRole('status')).toHaveText('No publications match your search.');
  await page.getByRole('link', { name: /Português/ }).press('Enter');
  await expect(search).toHaveValue('syntax');
  await expect(page.getByRole('status')).toHaveText('Nenhuma publicação encontrada.');
  await expect(page.locator('.inscription-plate figcaption')).toHaveText('A Arte da Redactory');
  await expect(ink).toHaveCSS('stroke-dashoffset', '0px');
  await page.goBack();
  await expect(page.locator('.inscription-plate figcaption')).toHaveText('The Art of Redactory');
  await search.focus();
  await expect(search).toHaveCSS('outline-style', 'solid');
  await search.fill('');
  await expect(page.getByRole('status')).toHaveText(/in preparation/);
  await expect(page.getByRole('link', { name: 'The Dive', exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Instruments of Redactory' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Return to the Threshold' }).press('Enter');
  await page.getByRole('link', { name: /The Dive/ }).press('Enter');
  await expect(page.getByRole('heading', { name: 'The Dive', exact: true })).toBeFocused();
  await page.goBack();
  await page.goBack();
  await expect(search).toBeVisible();
  await page.goForward();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'The Dive', exact: true })).toBeFocused();
});

test('the quill writes once per Library visit and rests through a language change', async ({ page }) => {
  await page.goto('/?lang=en#/systems/redactory/library');
  const ink = page.locator('.plate-overlay > path').first();
  const checkVisit = async () => {
    await expect.poll(() => ink.evaluate(el => {
      const offset = parseFloat(getComputedStyle(el).strokeDashoffset);
      return offset > 0 && offset < 1;
    })).toBe(true);
    await expect(ink).toHaveCSS('stroke-dashoffset', '0px');
  };
  await checkVisit();
  await page.getByRole('link', { name: /Português/ }).click();
  await expect(ink).toHaveCSS('stroke-dashoffset', '0px');
  await page.getByRole('link', { name: 'Voltar ao Limiar' }).click();
  await page.getByRole('link', { name: 'Sistemas', exact: true }).click();
  await expect(ink).toHaveCount(0);
  await page.goBack();
  await page.goBack();
  await checkVisit();
  await page.getByRole('link', { name: 'Voltar ao Limiar' }).click();
  await page.getByRole('link', { name: 'Instrumentos de Redactory' }).click();
  const instruments = page.locator('[data-room=instruments][data-active=true]');
  await instruments.getByRole('link', { name: 'A Biblioteca', exact: true }).click();
  await checkVisit();
});
