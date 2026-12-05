import { test, expect } from './browser';

test.use({ launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

test('the compact transport can stop entry playback before the masthead appears', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?lang=en');
  const pause = page.getByRole('button', { name: 'Pause soundtrack' });
  await expect(page.locator('.archive-home')).toHaveAttribute('data-phase', 'dormant');
  await expect(pause).toBeInViewport();
  await pause.click();
  const resume = page.getByRole('button', { name: 'Play soundtrack' });
  await expect(resume).toBeFocused();
  const audio = page.locator('audio');
  await expect.poll(() => audio.evaluate(el => el.paused)).toBe(true);

  await page.evaluate(() => { location.hash = '#/systems/archive'; });
  await expect(page.getByRole('heading', { name: 'This page is a work in progress.' })).toBeVisible();
  await expect(resume).toBeInViewport();
  await resume.press('Enter');
  await expect(pause).toBeVisible();
  await expect.poll(() => audio.evaluate(el => el.paused)).toBe(false);

  const open = page.getByRole('button', { name: 'Open soundtrack player' });
  await open.click();
  const player = page.getByRole('dialog', { name: 'Soundtracks' });
  await expect(player.getByRole('button', { name: 'Pause Glass Server Archive' })).toHaveAttribute('aria-current', 'true');
  await player.getByRole('button', { name: 'Play Moonsick' }).click();
  await expect(player.getByRole('button', { name: 'Pause Moonsick' })).toHaveAttribute('aria-current', 'true');
  expect(await page.locator('audio').count()).toBe(1);
  await player.getByRole('button', { name: 'Close soundtracks' }).click();
  await expect(open).toBeFocused();
  await expect(pause).toBeVisible();
});

test('each entry starts Glass Server Archive at 20% volume when autoplay is allowed', async ({ page }) => {
  await page.goto('/?lang=en#/soundtracks');
  const audio = page.locator('audio');
  const pane = page.getByRole('dialog', { name: 'Soundtracks' });
  const opening = pane.getByRole('button', { name: 'Pause Glass Server Archive' });
  await expect(opening).toBeVisible();
  expect(await audio.evaluate(el => [el.volume, el.muted])).toEqual([.2, false]);
  await pane.getByRole('button', { name: 'Play Moonsick' }).click();
  await pane.getByRole('slider', { name: 'Volume' }).fill('43');
  await pane.getByRole('button', { name: 'Mute', exact: true }).click();

  await page.reload();
  await expect(opening).toBeVisible();
  expect(await audio.evaluate(el => [el.volume, el.muted])).toEqual([.2, false]);
});
