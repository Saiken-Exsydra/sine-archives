import { test, expect } from './browser';

test.use({ launchOptions: { args: ['--autoplay-policy=no-user-gesture-required'] } });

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
