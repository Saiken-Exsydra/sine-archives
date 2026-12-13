import { test, expect } from './browser';

test.use({ launchOptions: { args: ['--autoplay-policy=user-gesture-required'] } });

test('only the track register scrolls when the listening room is resized', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en&panel=soundtracks#archive-index');
  const pane = page.getByRole('dialog', { name: 'Soundtracks' });
  const list = pane.getByRole('list');
  const player = pane.locator('.sound-console');
  const close = pane.getByRole('button', { name: 'Close soundtracks' });
  await expect(pane.getByRole('img', { name: 'SiNE' })).toBeVisible();

  for (const [width, height] of [[2536, 979], [1280, 720], [390, 844], [568, 320]]) {
    await page.setViewportSize({ width, height });
    await expect(player).toBeInViewport({ ratio: 1 });
    await expect(close).toBeInViewport({ ratio: 1 });
    const controls = await player.boundingBox();
    const mast = await close.boundingBox();
    await list.hover();
    await page.mouse.wheel(0, 1000);
    await expect(list.getByRole('button').last()).toBeInViewport({ ratio: .99 });
    expect(await list.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    expect(await pane.evaluate(el => [el.scrollTop, el.scrollHeight - el.clientHeight])).toEqual([0, 0]);
    expect(await player.boundingBox()).toEqual(controls);
    expect(await close.boundingBox()).toEqual(mast);
    await list.evaluate(el => { el.scrollTop = 0; });
  }

  await pane.getByRole('button', { name: 'Previous track' }).click();
  await expect(list.getByRole('button').last()).toHaveAttribute('aria-current', 'true');
  await expect(list.getByRole('button').last()).toBeInViewport({ ratio: .99 });
  await list.getByText('Track details').click();
  await expect(list.locator('.sound-summary')).toContainText('Wounded Crown');
  await expect(player).toBeInViewport({ ratio: 1 });
});

test('the waveform, quick player and catalog control one recording across archive routes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/history');
  const audio = page.locator('audio');
  await expect(audio).toHaveAttribute('src', /glass-server-archive\.mp3$/);
  const opener = page.getByRole('button', { name: 'Soundtracks', exact: true });
  await opener.click();
  const quick = page.getByRole('region', { name: 'Quick player' });
  await expect(quick.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.currentTime)).toBeGreaterThan(0);
  await quick.getByRole('button', { name: 'Tracks' }).click();
  const pane = page.getByRole('dialog', { name: 'Soundtracks' });
  await expect(pane.locator('.sound-row')).toHaveCount(8);
  await expect(pane.getByRole('button', { name: 'Pause Glass Server Archive' })).toHaveAttribute('aria-current', 'true');
  await pane.getByRole('button', { name: 'Play Moonsick' }).click();
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => !el.paused && el.currentTime > 0)).toBe(true);
  await pane.getByRole('slider', { name: 'Seek position' }).fill('40');
  await pane.getByRole('slider', { name: 'Volume' }).fill('43');
  await pane.getByRole('button', { name: 'Mute', exact: true }).click();
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => [el.volume, el.muted])).toEqual([.43, true]);
  await page.keyboard.press('Escape');
  await expect(pane).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(page).toHaveURL(/\?lang=en#\/history$/);
  await page.goForward();
  await expect(pane).toBeVisible();
  await page.goBack();
  await expect(pane).toHaveCount(0);
  await page.getByRole('link', { name: /Grand Index/i }).click();
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.dataset.recording === 'moonsick' && !el.paused && el.currentTime >= 40)).toBe(true);
});

test('a direct Portuguese soundtrack visit can recover from an unavailable recording and return home', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.route('**/music/tracks/tacet-lapis.mp3', route => route.abort());
  await page.goto('/?lang=pt-br#/soundtracks');
  const pane = page.getByRole('dialog', { name: 'Trilhas Sonoras' });
  await expect(pane).toBeVisible();
  await expect(pane).toBeInViewport();
  expect(await pane.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await pane.getByRole('button', { name: 'Tocar Tacet Lapis' }).click();
  await expect(pane.getByRole('status')).toHaveText('Áudio indisponível');
  await pane.getByRole('button', { name: 'Próxima faixa' }).click();
  await expect(pane.getByRole('status')).toHaveText('Em reprodução');
  await expect(pane.getByRole('button', { name: 'Pausar Wounded Crown Authority' })).toHaveAttribute('aria-current', 'true');
  await pane.getByRole('button', { name: 'Faixa anterior' }).click();
  await expect(pane.getByRole('status')).toHaveText('Áudio indisponível');
  await pane.getByRole('button', { name: 'Fechar trilhas sonoras' }).click();
  await expect(pane).toHaveCount(0);
  await expect(page).toHaveURL(/\?lang=pt-br#\/$/);
});

test('soundtracks can open over the registry without losing its scroll or the examination section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/characters/lenore-engelmeyer/abilities');
  await page.locator('.registry-trigger').click();
  const registry = page.getByRole('dialog', { name: 'Registry of Individuals' });
  await registry.locator('.registry-track').evaluate(el => { el.scrollTop = 300; });
  const opener = registry.getByRole('button', { name: 'Soundtracks' });
  await opener.click();
  await registry.getByRole('region', { name: 'Quick player' }).getByRole('button', { name: 'Tracks' }).click();
  const pane = page.getByRole('dialog', { name: 'Soundtracks' });
  await expect(pane).toBeVisible();
  await pane.getByRole('button', { name: 'Pause Glass Server Archive' }).click();
  await expect.poll(() => page.locator('audio').evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  await pane.getByRole('button', { name: 'Close soundtracks' }).click();
  await expect(pane).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(await registry.locator('.registry-track').evaluate(el => el.scrollTop)).toBe(300);
  await registry.getByRole('button', { name: 'Return to record' }).click();
  await expect(registry).toHaveCount(0);
  await expect(page).toHaveURL(/abilities$/);
});

test('the compact player opens on click rather than hover and dismisses cleanly', async ({ page }) => {
  await page.goto('/#/history');
  const trigger = page.getByRole('button', { name: 'Soundtracks', exact: true });
  const panel = page.locator('.sound-preview-inner');
  await trigger.hover();
  await page.waitForTimeout(250);
  await expect(panel).toHaveCount(0);
  await trigger.click();
  await expect(panel).toHaveCSS('opacity', '1');
  await page.mouse.move(20, 400);
  await page.waitForTimeout(250);
  await expect(panel).toHaveCSS('opacity', '1');
  await trigger.click();
  await expect(panel).toHaveCount(0);
  await trigger.click();
  await expect(panel).toHaveCSS('opacity', '1');
  await page.mouse.click(20, 400);
  await expect(panel).toHaveCount(0);
});

test('the quick player keeps its horizontal controls and handles slider keys inside the Grand Index', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#archive-index');
  const index = page.locator('#archive-index');
  const opener = index.getByRole('button', { name: 'Soundtracks', exact: true });
  await opener.click();
  const quick = index.getByRole('region', { name: 'Quick player' });
  const volume = quick.getByRole('slider', { name: 'Volume' });
  await volume.focus();
  await page.keyboard.press('ArrowRight');
  await expect(volume).toHaveValue('21');
  await expect(index).toHaveAttribute('data-domain', 'characters');
  const previous = quick.getByRole('button', { name: 'Previous track' });
  await previous.click();
  await expect(quick.getByText('Wounded Crown Authority')).toBeVisible();
  await expect(quick.getByText('vaeltheryn')).toBeVisible();
  const tracks = quick.getByRole('button', { name: 'Tracks', exact: true });
  for (const [width, height] of [[1440, 900], [390, 844], [320, 568], [568, 320]]) {
    await page.setViewportSize({ width, height });
    await expect(quick).toBeInViewport({ ratio: .99 });
    const bounds = (await quick.boundingBox())!;
    expect(bounds.width).toBeGreaterThan(bounds.height);
    for (const control of [previous, volume, tracks]) await expect(control).toBeInViewport({ ratio: .99 });
    expect((await previous.boundingBox())!.y).toBeCloseTo((await tracks.boundingBox())!.y, 0);
  }
  await page.keyboard.press('Escape');
  await expect(quick).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('soundtrack shortcuts preserve slider and row keyboard behavior', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/history');
  const audio = page.locator('audio');
  await expect(audio).toHaveAttribute('src', /glass-server-archive\.mp3$/);
  expect(await audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  const opener = page.getByRole('button', { name: 'Soundtracks', exact: true });
  await opener.click();
  await page.getByRole('region', { name: 'Quick player' }).getByRole('button', { name: 'Tracks' }).click();
  const pane = page.getByRole('dialog', { name: 'Soundtracks' });
  await expect(pane.getByRole('button', { name: 'Pause Glass Server Archive' })).toBeVisible();
  await page.keyboard.press('Space');
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  await page.keyboard.press('ArrowRight');
  const list = pane.getByRole('list');
  const next = list.getByRole('button', { name: /Open Ledger Protocol/ });
  await expect(next).toHaveAttribute('aria-current', 'true');
  await expect(pane.locator('[aria-live="polite"]')).toContainText('Open Ledger Protocol');

  const volume = pane.getByRole('slider', { name: 'Volume' });
  await volume.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(volume).toHaveValue('19');
  await expect(next).toHaveAttribute('aria-current', 'true');

  await next.focus();
  await page.keyboard.press('ArrowUp');
  const opening = list.getByRole('button', { name: /Glass Server Archive/ });
  await expect(opening).toBeFocused();
  await expect(opening).toHaveAttribute('aria-current', 'true');
  await page.keyboard.press('Space');
  await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(pane).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('the soundtrack reading column adapts to the panel and retains the selected notes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 2560, height: 1080 });
  await page.goto('/?lang=en#/soundtracks');
  const pane = page.getByRole('dialog', { name: 'Soundtracks' });
  const notes = pane.getByRole('region', { name: 'Track details' });
  const cardSummary = pane.locator('.sound-notes .sound-summary');
  await expect(notes).toBeVisible();
  await expect(cardSummary).toBeHidden();
  await pane.getByRole('button', { name: 'Play Moonsick' }).click();
  await expect(notes).toContainText('Cursed revelation');
  await expect(pane.locator('.sound-notes h2')).toHaveText('Moonsick');
  const summary = await notes.locator('.sound-summary').textContent();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(notes).toBeHidden();
  await expect(cardSummary).toBeVisible();
  await expect(cardSummary).toHaveText(summary!);
  await expect.poll(() => pane.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
});
