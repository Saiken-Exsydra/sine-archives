import { test, expect } from './browser';

test.use({ launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

test('the header player controls entry playback during the landing reveal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?lang=en');
  await expect(page.locator('.archive-home')).toHaveAttribute('data-phase', 'dormant');
  const open = page.locator('.home-masthead').getByRole('button', { name: 'Soundtracks', exact: true });
  await expect(open).toBeInViewport();
  await expect(open).toHaveAttribute('data-playing', 'true');
  await expect(page.locator('.sound-toggle-floating')).toHaveCount(0);
  await open.click();
  await page.getByRole('region', { name: 'Quick player' }).getByRole('button', { name: 'Open catalog' }).click();
  const player = page.getByRole('dialog', { name: 'Soundtracks' });
  const audio = page.locator('audio');
  const opening = player.getByRole('button', { name: 'Pause Glass Server Archive' });
  await expect(opening).toHaveAttribute('aria-current', 'true');
  await expect(player.getByRole('slider', { name: 'Volume' })).toHaveValue('20');
  await opening.click();
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  await player.getByRole('button', { name: 'Play Moonsick' }).click();
  await expect(player.getByRole('button', { name: 'Pause Moonsick' })).toHaveAttribute('aria-current', 'true');
  await expect(audio).toHaveCount(1);
  await player.getByRole('button', { name: 'Close soundtracks' }).click();
  await expect(open).toBeFocused();
  await expect(open).toHaveAttribute('data-playing', 'true');
});

test('each entry starts Glass Server Archive at 20% volume when autoplay is allowed', async ({ page }) => {
  await page.goto('/?lang=en#/soundtracks');
  const audio = page.locator('audio');
  const pane = page.getByRole('dialog', { name: 'Soundtracks' });
  const opening = pane.getByRole('button', { name: 'Pause Glass Server Archive' });
  await expect(opening).toBeVisible();
  expect(await audio.evaluate((el: HTMLAudioElement) => [el.volume, el.muted])).toEqual([.2, false]);
  await pane.getByRole('button', { name: 'Play Moonsick' }).click();
  await pane.getByRole('slider', { name: 'Volume' }).fill('43');
  await pane.getByRole('button', { name: 'Mute', exact: true }).click();

  await page.reload();
  await expect(opening).toBeVisible();
  expect(await audio.evaluate((el: HTMLAudioElement) => [el.volume, el.muted])).toEqual([.2, false]);
});
