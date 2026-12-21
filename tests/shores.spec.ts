import { test, expect } from './browser';

const coast = '/?lang=en#/systems/shores';

test('Saltfall reverses the same flight on either side of the route change', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const link = page.locator('.ef-shores');
  await expect(link).toBeVisible();
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:00:05Z'));
  await link.press('Enter');
  const root = page.locator('html');
  const flight = page.locator('.sh-saltfall');
  await expect(root).toHaveAttribute('data-shores-passage', 'enter');
  await flight.evaluate(el => el.setAttribute('data-original', ''));
  await page.clock.fastForward(20);
  await page.clock.fastForward(340);
  await expect(page.locator('.ef-engraving').first()).not.toHaveCSS('translate', 'none');
  await page.goBack();
  await expect(root).toHaveAttribute('data-shores-passage', 'return');
  await page.clock.fastForward(130);
  await page.goForward();
  await expect(root).toHaveAttribute('data-shores-passage', 'enter');
  await page.clock.fastForward(690);
  await expect(page.locator('#sh-title')).toBeFocused();
  await expect(flight).toHaveAttribute('data-original');
  expect(await flight.evaluate(el => {
    const canvas = el as HTMLCanvasElement;
    const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    return pixels.some(value => value !== 0);
  })).toBe(true);
  await page.goBack();
  await expect(root).toHaveAttribute('data-shores-passage', 'return');
  await expect(flight).toHaveAttribute('data-original');
  await page.clock.fastForward(550);
  await page.clock.fastForward(20);
  await expect(link).toBeFocused();
  await page.clock.fastForward(500);
  await expect(flight).toHaveCount(0);
  await expect(root).not.toHaveAttribute('data-shores-passage');
  await expect(page.locator('.ef-engraving').first()).toHaveCSS('translate', 'none');
  await expect(page.locator('.ef-emblem').first()).toHaveCSS('clip-path', 'none');
});

test('the guide footer and browser Back return to the Grand Index with domain navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?lang=en#archive-index');
  const grand = page.locator('#archive-index');
  await grand.press('ArrowLeft');
  await expect(grand).toHaveAttribute('data-domain', 'systems');
  await grand.locator('.ef-shores').click();
  const flight = page.locator('.sh-saltfall');
  await expect(flight).toBeVisible();
  await expect(page.locator('#sh-title')).toBeFocused();
  await expect(flight).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-shores-passage', 'return');
  await expect(grand).toHaveAttribute('data-domain', 'systems');
  await expect(flight).toHaveCount(0);
  await expect(grand.locator('.ef-shores')).toBeInViewport();
  await page.goto(coast + '/paths');
  await expect(page.locator('#sh-paths')).toBeFocused();
  await page.locator('.sh footer a[href="#archive-index"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-shores-passage', 'return');
  await expect(page.locator('.sh-break')).toBeInViewport();
  await expect(grand).toBeFocused();
  await expect(grand).toHaveAttribute('data-domain', 'systems');
  await expect(flight).toHaveCount(0);
  await expect(page.locator('.ef-folio')).toHaveCSS('opacity', '1');
  await page.keyboard.press('ArrowRight');
  await expect(grand).toHaveAttribute('data-domain', 'characters');
});

test('Saltfall respects pause, live motion changes and interrupted navigation', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const link = page.locator('.ef-shores');
  const flight = page.locator('.sh-saltfall');
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await link.click();
  await expect(page.locator('#sh-title')).toBeFocused();
  await expect(flight).toHaveCount(0);
  await page.goBack();
  await expect(link).toBeFocused();
  await expect(flight).toHaveCount(0);
  await page.getByRole('button', { name: 'Resume motion' }).click();
  await link.click();
  await expect(flight).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(flight).toHaveCount(0);
  await expect(page.locator('#sh-title')).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goBack();
  await expect(flight).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(flight).toHaveCount(0);
  await expect(link).toBeFocused();
  await link.click();
  await expect(flight).toBeVisible();
  await page.evaluate(() => { location.hash = '/systems/bloom'; });
  await expect(page.locator('.bloom-identity')).toBeVisible();
  await expect(flight).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-shores-passage');
});

test('unavailable canvas rendering never blocks either Shores route', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });
  await page.goto('/?lang=en#/systems');
  await page.locator('.ef-shores').click();
  await expect(page.locator('#sh-title')).toBeFocused();
  await expect(page.locator('.sh-saltfall')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('.ef-shores')).toBeFocused();
  await expect(page.locator('.sh-saltfall')).toHaveCount(0);
});

test('the Index tide opens the coast, pauses, and settles on a live motion preference change', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  await page.evaluate(() => {
    const root = document.documentElement;
    new MutationObserver(() => {
      if (root.dataset.shoresPassage === 'enter') root.dataset.testTide = 'enter';
    }).observe(root, { attributes: true, attributeFilter: ['data-shores-passage'] });
  });
  await page.getByRole('link', { name: 'The Shores', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-test-tide', 'enter');
  await expect(page.locator('.sh-swell')).toHaveCSS('animation-play-state', 'running');
  await expect(page.locator('html')).not.toHaveAttribute('data-shores-passage');
  await page.getByRole('button', { name: 'Pause tide' }).click();
  await expect(page.locator('.sh-swell')).toHaveCSS('animation-play-state', 'paused');
  await page.getByRole('button', { name: 'Resume tide' }).click();
  await page.getByRole('link', { name: 'The Crossing' }).click();
  await expect(page.locator('.sh-swell')).toHaveCSS('animation-play-state', 'paused');
  await page.goBack();
  await expect(page.locator('.sh-swell')).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.sh-swell')).toHaveCSS('animation-name', 'none');
  await expect(page.getByRole('button', { name: 'Pause tide' })).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('.ef-shores')).toBeFocused();
  await expect(page.locator('.sh-coast')).toHaveCount(0);
});

test('coast labels, chapter links and direct visits work with the keyboard in either locale', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const locale of ['en', 'pt-br']) {
    const pt = locale === 'pt-br';
    const url = coast.replace('lang=en', 'lang=' + locale);
    await page.goto(url);
    await expect(page.locator('.sh h1')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('.sh-pin-archive')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#sh-gloss p:visible')).toContainText(pt ? 'todas as formas possíveis' : 'every possible pattern');
    await page.locator('.sh-pin-page').press('Space');
    await expect(page.locator('#sh-gloss p:visible')).toContainText(pt ? 'pegada' : 'footprint');
    await page.getByRole('button', { name: pt ? 'Luminosa' : 'Luminant' }).press('Enter');
    await expect(page.locator('.sh-coast')).toHaveAttribute('data-shore', 'luminant');
    await page.getByRole('link', { name: pt ? 'A borda' : 'The Margin' }).press('Enter');
    await expect(page).toHaveURL(url + '/margin');
    await expect(page.locator('#sh-margin')).toBeFocused();
    await expect(page.getByRole('img', { name: pt ? /borda de Terra/ : /Terra’s margin/ })).toBeVisible();
    await page.getByRole('link', { name: pt ? 'Três caminhos' : 'Three Paths' }).press('Enter');
    await expect(page.locator('#sh-paths')).toBeFocused();
    await expect(page.locator('.sh-routes h3')).toHaveText(pt ? ['Palimpsesto', 'Teofania', 'Walking Root'] : ['Palimpsest', 'Theophany', 'The Walking Root']);
    for (const route of ['redactory', 'divination', 'bloom']) {
      await expect(page.locator(`.sh-routes a[href="#/systems/${route}"]`)).toBeVisible();
    }
    await page.goBack();
    await expect(page.locator('#sh-margin')).toBeFocused();
    await page.goto(url + '/crossing');
    await page.reload();
    await expect(page.locator('#sh-crossing')).toBeFocused();
    await expect(page.locator('#sh-crossing')).toBeInViewport();
    await expect(page.locator('.sh-rail nav [aria-current]')).toContainText(pt ? 'A travessia' : 'The Crossing');
  }
});

test('the tide controls and diagram labels fit without shifting the reading surface', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(coast);
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const chapter = page.locator('[data-chapter=margin]');
    const top = await chapter.evaluate(el => (el as HTMLElement).offsetTop);
    for (const selector of ['.sh-pin-archive', '.sh-pin-page', '.sh-pin-shores', '.sh-controls [role=group] button:last-child', '.sh-controls [role=group] button:first-child']) {
      await page.locator(selector).click();
      expect(await chapter.evaluate(el => (el as HTMLElement).offsetTop)).toBe(top);
    }
    const issues = await page.evaluate(() => {
      const surface = document.querySelector('.sh-reading')!;
      const problems: string[] = [];
      if (document.documentElement.scrollWidth > innerWidth || surface.scrollWidth > surface.clientWidth) problems.push('overflow');
      for (const el of document.querySelectorAll('.sh-pin, .sh-controls button, .sh-rail a, .sh-guide svg text')) {
        const box = el.getBoundingClientRect();
        const bounds = el.closest('svg, .sh-scene, .sh-rail, figcaption')!.getBoundingClientRect();
        if (box.left < bounds.left - 1 || box.right > bounds.right + 1 || box.top < bounds.top - 1 || box.bottom > bounds.bottom + 1) {
          problems.push(el.textContent ?? '');
        }
      }
      return problems;
    });
    expect(issues, width + 'px').toEqual([]);
  }
});
