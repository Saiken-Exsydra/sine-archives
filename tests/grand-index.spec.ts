import { expect, test } from './browser';

test('one wheel gesture carries the inscription behind the Index and always settles', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => sessionStorage.setItem('sine.awakening.v1', '1'));
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:02Z'));
  await page.goto('/');
  const root = page.locator('html');
  const title = page.locator('.archive-title');
  const start = (await title.boundingBox())!;
  await page.mouse.move(40, 180);
  await page.mouse.wheel(0, 100);
  await expect(root).toHaveAttribute('data-index-passage', 'enter');
  await page.clock.runFor(480);
  const middle = (await title.boundingBox())!;
  expect(middle.width).toBeLessThan(start.width * .8);
  expect(middle.y).toBeGreaterThan(300);
  const edge = (await page.locator('#archive-index').boundingBox())!.y;
  expect(edge).toBeGreaterThan(0);
  expect(edge).toBeLessThan(900);
  await page.screenshot({ path: 'test-results/awakening/depth.png' });
  // Inertia should neither restart the crossing nor leave an intermediate stop.
  await page.mouse.wheel(0, 200);
  await page.clock.runFor(900);
  await expect(root).toHaveCSS('scroll-snap-type', 'y mandatory');
  await expect(page.locator('#archive-index')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.index-indicator')).toHaveAttribute('data-pulse', 'false');
  await expect(page.locator('.sine-vf-calibration .sine-vf-code').last()).toHaveText('100%');
  await page.mouse.wheel(0, -100);
  await expect(root).toHaveAttribute('data-index-passage', 'return');
  await page.clock.runFor(360);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.awakening-hero')).toBeInViewport({ ratio: 1 });
  await expect(root).toHaveCSS('scroll-snap-type', 'y mandatory');
});

test('the home viewport snaps in both directions and ends at the Grand Index', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => sessionStorage.setItem('sine.awakening.v1', '1'));
  await page.goto('/');
  const entrance = page.locator('.awakening-hero');
  const index = page.locator('#archive-index');
  const alignment = () => index.evaluate(section => {
    const { top, bottom } = section.getBoundingClientRect();
    return [top, bottom - innerHeight, document.documentElement.scrollHeight - innerHeight - scrollY];
  });
  await expect(entrance).toBeInViewport({ ratio: 1 });
  await expect(page.locator('footer')).toHaveCount(0);
  await expect(page.locator('html')).toHaveCSS('scrollbar-width', 'none');

  await page.mouse.move(36, 260);
  await page.mouse.wheel(0, 600);
  await expect.poll(alignment).toEqual([0, 0, 0]);
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await page.mouse.wheel(0, 1000);
  await expect.poll(alignment).toEqual([0, 0, 0]);

  for (const [width, height] of [[844, 390], [390, 580]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(alignment).toEqual([0, 0, 0]);
    await index.focus();
    for (const [key, domain] of [['ArrowLeft', 'systems'], ['ArrowRight', 'characters'], ['ArrowRight', 'sine']]) {
      await page.keyboard.press(key);
      await expect(index).toHaveAttribute('data-domain', domain);
      await expect.poll(alignment).toEqual([0, 0, 0]);
    }
    await page.keyboard.press('ArrowLeft');
  }

  await page.keyboard.press('PageUp');
  await expect(entrance).toBeInViewport({ ratio: 1 });
  await page.getByRole('link', { name: 'Português (BR)', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-br');
  await page.keyboard.press('PageDown');
  await expect.poll(alignment).toEqual([0, 0, 0]);
});

test('edge previews expose the adjacent room and continue into a selection', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#archive-index');
  const index = page.locator('#archive-index');
  const sine = page.locator('.sine-exhibit');
  await expect(index).toBeFocused();
  await expect(index).toBeInViewport({ ratio: .99 });
  await expect.poll(() => index.evaluate(el => el.getBoundingClientRect().top)).toBe(0);
  const characters = page.getByRole('link', { name: 'Characters', exact: true });
  const inscription = characters.locator('.pearl-text');
  await expect(inscription).toHaveCSS('background-size', '100% 100%, 100% 100%');
  await characters.hover();
  await expect(inscription).toHaveCSS('background-size', '0% 100%, 100% 100%');
  await page.mouse.move(720, 460);
  await expect(inscription).toHaveCSS('background-size', '100% 100%, 100% 100%');
  const y = await page.evaluate(() => scrollY);
  const left = () => sine.evaluate(el => el.getBoundingClientRect().left);
  const systems = page.getByRole('button', { name: 'Show Systems' });
  const edge = page.getByRole('button', { name: 'Show SiNE' });
  for (const button of [systems, edge]) {
    const bounds = (await button.boundingBox())!;
    for (const offTargetY of [75, 825]) {
      await page.mouse.move(bounds.x + bounds.width / 2, offTargetY);
      await expect(page.locator('.domain-edge:hover')).toHaveCount(0);
    }
  }
  await index.getByRole('button', { name: 'Soundtracks', exact: true }).click();
  const player = index.getByRole('region', { name: 'Quick player' });
  await player.getByRole('button', { name: 'Previous track' }).click();
  await expect(player.getByText('Wounded Crown Authority', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await left()).toBe(1440);

  await systems.getByText('Systems', { exact: true }).hover();
  await expect.poll(left).toBeGreaterThan(1520);
  await expect(index).toHaveAttribute('data-domain', 'characters');
  await systems.click();
  await expect(index).toHaveAttribute('data-domain', 'systems');
  await page.keyboard.press('ArrowRight');
  await expect.poll(left).toBeCloseTo(1440, 0);

  await edge.getByText('SiNE', { exact: true }).hover();
  await expect.poll(left).toBeLessThan(1360);
  await expect(index).toHaveAttribute('data-domain', 'characters');
  await page.mouse.move(720, 460);
  await expect.poll(left).toBeGreaterThan(1439);
  await edge.hover();
  await edge.click();
  await expect.poll(left).toBeCloseTo(0, 0);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await expect(page.getByRole('link', { name: 'Characters', exact: true })).toHaveCount(0);
  await expect(index).toHaveAttribute('data-domain', 'sine');
  await page.getByRole('button', { name: 'Show History' }).click();
  await page.getByRole('link', { name: 'Enter Chronology' }).click();
  await expect(page.getByRole('heading', { name: 'History', exact: true })).toBeFocused();
  await expect(page.locator('footer')).toBeVisible();
  await page.goBack();
  await expect(index).toHaveAttribute('data-domain', 'history');
});

test('History and Systems stay one room apart across both ends of the carousel', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto('/?lang=en#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(index).toHaveAttribute('data-domain', 'history');
  const rooms = index.locator('.domain-room');
  const systems = rooms.first();
  const history = rooms.last();
  const left = (room: typeof systems) => room.evaluate(el => el.getBoundingClientRect().left);
  await expect.poll(() => left(history)).toBeCloseTo(0, 0);

  for (const [name, incoming, outgoing, direction] of [
    ['Systems', systems, history, 1], ['History', history, systems, -1],
  ] as const) {
    const edge = index.getByRole('button', { name: 'Show ' + name });
    await edge.hover();
    await expect.poll(() => left(incoming)).toBeCloseTo(direction * 1200 * .92, 0);
    await edge.click();
    await expect(index).toHaveAttribute('data-domain', name.toLowerCase());
    await expect.poll(() => left(incoming)).toBeCloseTo(0, 0);
    expect(await left(outgoing)).toBeCloseTo(-direction * 1200, 0);
  }
});

test('phone swipe, reduced motion and direct domain entries', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=pt-br#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toHaveAttribute('data-domain', 'characters');
  await expect(index).toBeInViewport({ ratio: 1 });
  await page.locator('.character-exhibit .scene-art').evaluate(img => (img as HTMLImageElement).decode());
  await page.screenshot({ path: 'test-results/react-review/grand-index-phone.png' });
  const input = await page.context().newCDPSession(page);
  const swipeVertically = async (from: number, to: number) => {
    await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 70, y: from }] });
    for (const fraction of [.25, .5, .75, 1]) {
      await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 70, y: from + (to - from) * fraction }] });
      // Pace the touch samples so Chromium completes a native drag and snap.
      await page.waitForTimeout(80);
    }
    await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipeVertically(150, 760);
  await expect(page.locator('.awakening-hero')).toBeInViewport({ ratio: 1 });
  await swipeVertically(760, 150);
  await expect(index).toBeInViewport({ ratio: 1 });
  await expect(index).toHaveAttribute('data-domain', 'characters');

  await input.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 320, y: 560 }] });
  await input.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 130, y: 570 }] });
  await input.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(index).toHaveAttribute('data-domain', 'sine');
  await expect(index).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.domain-track')).toHaveCSS('transition-duration', '0s');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.keyboard.press('ArrowLeft');
  const characters = page.getByRole('link', { name: 'Personagens', exact: true });
  await characters.focus();
  await expect(characters).toHaveCSS('outline-style', 'solid');
  await expect(characters.locator('.pearl-text')).toHaveCSS('transition-duration', '0s');
  await characters.press('Enter');
  await expect(page.getByRole('heading', { name: 'Le’nore Voren Engelmeyer' })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Le’nore Voren Engelmeyer' })).toBeVisible();
});
