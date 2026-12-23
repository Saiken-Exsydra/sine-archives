import { expect, test } from './browser';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const shotDir = path.resolve('test-results/history-review');

test('History timeline scrolls horizontally, shifts era atmosphere, and opens summary drawer', async ({ page }) => {
  mkdirSync(shotDir, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/history');

  const heading = page.getByRole('heading', { name: 'History', exact: true });
  await expect(heading).toBeFocused();

  const shell = page.locator('.history-shell');
  const initialPrimary = await shell.evaluate(el => getComputedStyle(el).getPropertyValue('--era-primary').trim());
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(shotDir, 'desktop-era-1-before-fracture.png') });

  // Jump to Era IV (Imperial Founding & Cisma) via bottom Era Scrubber
  const scrubber = page.getByRole('navigation', { name: 'Chronology eras' });
  await scrubber.getByRole('button', { name: /Imperial Founding & Cisma/i }).click();
  await page.waitForTimeout(750);

  const midPrimary = await shell.evaluate(el => getComputedStyle(el).getPropertyValue('--era-primary').trim());
  expect(midPrimary).not.toBe(initialPrimary);
  await page.screenshot({ path: path.join(shotDir, 'desktop-era-4-imperial-founding.png') });

  // Click an event card to open the Smoked Crystal summary inspector
  await page.getByRole('button', { name: /Formation of the Ardeatan Federation/i }).click();
  await expect(page).toHaveURL(/#\/history\/ardeatan-federation$/);
  const inspector = page.getByRole('complementary', { name: /Event summary: Formation of the Ardeatan Federation/i });
  await expect(inspector).toBeVisible();
  await page.waitForTimeout(550);
  await page.screenshot({ path: path.join(shotDir, 'desktop-inspector-ardeatus.png') });

  // Step forward to Founding of Stasis
  await page.getByRole('button', { name: /Next/i }).click();
  await expect(page).toHaveURL(/#\/history\/founding-of-stasis$/);
  await expect(page.getByRole('complementary', { name: /Event summary: Founding of Stasis/i })).toBeVisible();

  // Close with Escape
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/history$/);
  await expect(page.locator('.history-inspector')).toHaveCount(0);

  // Jump to Era VI (The Glass Lattice — Ice Aqua)
  await scrubber.getByRole('button', { name: /The Glass Lattice/i }).click();
  await page.waitForTimeout(750);
  await page.screenshot({ path: path.join(shotDir, 'desktop-era-6-glass-lattice.png') });

  // Verify no milestone card overlaps any era divider marker on desktop
  const overlaps = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.history-card')).map(el => el.getBoundingClientRect());
    const markers = Array.from(document.querySelectorAll('.history-era-marker')).map(el => el.getBoundingClientRect());
    let count = 0;
    for (const c of cards) {
      for (const m of markers) {
        if (c.right > m.left + 1 && c.left < m.right - 1) count++;
      }
    }
    return count;
  });
  expect(overlaps).toBe(0);

  // Scroll right to Hollowed Abyss / Era VII boundary and capture visual verification
  await page.locator('.history-card', { hasText: 'Hollowed Abyss' }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(shotDir, 'desktop-era-6-to-7-boundary.png') });
});

test('History timeline adapts cleanly to phone layout and reduced motion', async ({ page }) => {
  mkdirSync(shotDir, { recursive: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/history');

  await expect(page.getByRole('heading', { name: 'History', exact: true })).toBeVisible();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shotDir, 'phone-vertical-spine.png') });

  // Open an event on phone
  await page.getByRole('button', { name: /The Age of the Skyphons/i }).click();
  await expect(page).toHaveURL(/#\/history\/age-of-skyphons$/);
  await expect(page.locator('.history-inspector')).toBeVisible();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shotDir, 'phone-inspector-sheet.png') });
});

test('Grand Index hourglass previews the eras and preserves chronology entrances and returns', async ({ page }) => {
  mkdirSync(shotDir, { recursive: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#archive-index');

  const index = page.locator('#archive-index');
  await page.getByRole('button', { name: 'Show SiNE' }).click();
  await page.getByRole('button', { name: 'Show History' }).click();
  await expect(index).toHaveAttribute('data-domain', 'history');
  await page.waitForTimeout(700);

  // Domain titles hold the full spectrum at rest.
  const titleLink = page.locator('.history-title-link');
  const titleMark = titleLink.locator('.pearl-text');
  await expect(titleLink).toBeVisible();
  await expect(titleMark).toHaveCSS('background-size', '0% 100%, 100% 100%');
  await expect(index.locator('.history-exhibit img')).toHaveCount(0);
  const glass = index.locator('.history-hourglass');
  await expect(glass).toBeInViewport({ ratio: 1 });
  await expect(glass.locator('.history-stream')).not.toHaveAttribute('width', '0');
  await expect(page.locator('.history-subtext')).toBeVisible();
  await expect(page.locator('.history-era-stop')).toHaveCount(7);
  await page.screenshot({ path: path.join(shotDir, 'grand-index-history-desktop.png') });

  // Only the stream moves at rest. Direct selection adjusts the level even while paused.
  const stream = () => glass.locator('.history-stream').evaluate(el => (el as HTMLCanvasElement).toDataURL());
  const start = await stream();
  await expect.poll(async () => await stream() !== start).toBe(true);
  await page.getByRole('button', { name: 'Pause motion' }).click();
  const paused = await stream();
  await page.waitForTimeout(120);
  expect(await stream() === paused).toBe(true);
  const surface = () => glass.locator('.history-sand').evaluate(el =>
    (el as HTMLCanvasElement).getContext('2d')!.getImageData(240, 300, 1, 1).data[3]);
  await page.getByRole('link', { name: /Era I: Before the Fracture/ }).hover();
  await expect.poll(surface).toBeGreaterThan(0);
  await page.getByRole('link', { name: /Era VII: The Long Green/ }).hover();
  await expect.poll(surface).toBe(0);
  await page.getByRole('button', { name: 'Resume motion' }).click();
  const era4Stop = page.getByRole('link', { name: /Era IV: Imperial Founding & Cisma/i });
  await expect(era4Stop.locator('.history-era-name')).toBeVisible();
  await era4Stop.hover();
  await expect(era4Stop).toHaveAttribute('data-preview', 'true');
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(shotDir, 'grand-index-history-desktop-era-hover.png') });

  // Click Era VI (IY 1404) and verify History page opens directly at Era VI
  await page.getByRole('link', { name: /Era VI: The Glass Lattice/i }).click();
  await expect(page).toHaveURL(/#\/history\?era=glass-lattice$/);
  await expect(page.getByRole('heading', { name: 'History', exact: true })).toBeFocused();
  await expect(page.locator('.history-era-pill')).toContainText('Era VI · The Glass Lattice');

  // Return through the shared History title.
  await page.getByRole('link', { name: /Grand Index/i }).click();
  await page.waitForTimeout(240);
  await page.screenshot({ path: path.join(shotDir, 'grand-index-history-return-mid.png') });
  await expect(index).toHaveAttribute('data-domain', 'history');
  await page.waitForTimeout(550);
  await titleLink.click();
  await page.waitForTimeout(220);
  await page.screenshot({ path: path.join(shotDir, 'grand-index-history-transition-mid.png') });
  await expect(page).toHaveURL(/#\/history$/);
  await expect(page.getByRole('heading', { name: 'History', exact: true })).toBeFocused();
  await page.waitForTimeout(550);
  await page.screenshot({ path: path.join(shotDir, 'grand-index-history-settled.png') });

  // Check phone viewport of Grand Index History room
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('link', { name: /Grand Index/i }).click();
  await expect(index).toHaveAttribute('data-domain', 'history');
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await expect(index.locator('.history-era-stop').last()).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: path.join(shotDir, 'grand-index-history-phone.png') });
});

test('History keeps keyboard previews and all era links on a short Portuguese phone with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=pt-br#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(index).toHaveAttribute('data-domain', 'history');
  await expect(index.locator('.history-motion')).toBeDisabled();
  const stream = index.locator('.history-stream');
  await expect(stream).not.toHaveAttribute('width', '0');
  const frozen = await stream.evaluate(el => (el as HTMLCanvasElement).toDataURL());
  await page.waitForTimeout(120);
  expect(await stream.evaluate(el => (el as HTMLCanvasElement).toDataURL()) === frozen).toBe(true);
  await index.getByRole('link', { name: 'WVS Fleet' }).focus();
  await page.keyboard.press('Tab');
  const stops = index.locator('.history-era-stop');
  await expect(stops.first()).toBeFocused();
  await expect(stops.first()).toHaveAttribute('data-preview', 'true');
  for (let i = 1; i < 7; i++) await page.keyboard.press('Tab');
  await expect(stops.last()).toBeFocused();
  await expect(stops.last()).toBeInViewport({ ratio: 1 });
  await expect(stops.last()).toContainText('Do Longo Verde ao presente');
  await expect(stream).toHaveAttribute('width', '0');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/history\?era=long-green$/);
  await expect(page.getByRole('heading', { name: 'História', exact: true })).toBeFocused();
});

test('Portuguese chronology keeps the same links across eras and events', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?lang=pt-br#/history/project-kaleidoscope');
  const drawer = page.locator('.history-inspector');
  await expect(drawer.locator('h2')).toHaveText('Início do Projeto Kaleidoscope');
  await expect(drawer).toContainText('Íris Soberana');
  await expect(drawer.getByRole('link', { name: /Al’ithia Wonderwall/ })).toHaveAttribute('href', '#/characters/alithia-wonderwall');
  await page.goto('/?lang=pt-br#/history/third-name-accord');
  await expect(drawer).toContainText('Não quero nada disso');
  await page.goto('/?lang=pt-br#/history/white-vein-calling');
  await expect(drawer.locator('h2')).toHaveText('O Chamado do Veio Branco');
  await expect(page.getByRole('heading', { name: 'Indústria e continuidade' })).toBeAttached();
  await expect(drawer).toContainText('Crise constitucional');
});
