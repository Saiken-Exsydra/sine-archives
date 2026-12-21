import { expect, test } from './browser';

const path = '/?lang=en#/systems/archive';

test('the Archive title and caption stay on opposite sides of the singularity', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path);
  const title = page.getByRole('heading', { name: 'The Archive', level: 1 });
  await expect(title).toBeVisible();
  await expect(page.locator('.arc-sky header, .arc-sky footer')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Entries|Search/ })).toHaveCount(0);
  const music = page.getByRole('button', { name: 'Soundtracks', exact: true });
  await expect(music).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back', exact: true })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[2550, 983], [1440, 900], [390, 844], [320, 568]]) {
    await page.setViewportSize({ width, height });
    const { heading, lineHeight, light, caption } = await title.evaluate(el => ({
      heading: el.getBoundingClientRect().toJSON(),
      lineHeight: parseFloat(getComputedStyle(el).lineHeight),
      light: document.querySelector('.arc-point')!.getBoundingClientRect().toJSON(),
      caption: document.querySelector('.arc-caption p')!.getBoundingClientRect().toJSON(),
    }));
    expect(heading.height).toBeLessThanOrEqual(lineHeight + 1);
    expect(heading.left).toBeGreaterThanOrEqual(0);
    expect(heading.right).toBeLessThanOrEqual(width);
    expect(heading.bottom).toBeLessThan(light.top);
    expect(caption.top).toBeGreaterThan(light.bottom);
    expect(caption.bottom).toBeLessThan(height);
  }
  await music.click();
  await expect(page.getByRole('region', { name: 'Quick player' })).toBeVisible();
});

test('the singularity unfolds by keyboard and restores focus across readings and Back', async ({ page }) => {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Unfold the Archive' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(path + '/map');
  const map = page.getByRole('navigation', { name: 'Map of the Archive' });
  await expect(map.getByRole('link')).toHaveCount(6);
  await expect(map.getByRole('link').first()).toBeFocused();
  const book = map.getByRole('link', { name: 'The Book of Humanity' });
  await book.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'The Book of Humanity' })).toBeFocused();
  await dialog.getByRole('link', { name: 'Time' }).click();
  await expect(page).toHaveURL(path + '/read/time');
  await expect(dialog.getByRole('heading', { name: 'Time' })).toBeFocused();
  await page.goBack();
  await expect(dialog).toHaveAccessibleName('The Book of Humanity');
  await page.keyboard.press('Escape');
  await expect(book).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(path);
  await expect(page.getByRole('button', { name: 'Unfold the Archive' })).toBeFocused();
  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
  await expect(page.locator('.arc-space')).toHaveCount(0);
});

test('search, direct reading links and all six mobile targets work without a canvas', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?lang=pt-br#/systems/archive');
  await page.getByRole('button', { name: 'Abrir o Archive' }).click();
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  const search = page.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.fill('no matching words');
  await page.getByRole('button', { name: 'Limpar busca' }).click();
  await search.fill('civilizacao');
  await expect(page.getByRole('dialog').getByRole('link', { name: /Os Precursores/ })).toBeVisible();
  await search.fill('Archtype');
  await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(1);
  await search.press('Enter');
  await expect(page).toHaveURL('/?lang=pt-br#/systems/archive/read/precursors');
  await page.reload();
  await expect(page.getByRole('dialog', { name: 'Os Precursores' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao mapa' }).click();
  await expect(page.locator('[data-topic="precursors"]')).toBeFocused();
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.locator('.arc-node').evaluateAll(links => links.filter(link => {
      const rect = link.getBoundingClientRect();
      return link.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
    }).length)).toBe(6);
  }
  await page.goto(path + '/read/unknown');
  await expect(page.getByText('Page not found.')).toBeVisible();
});

test('dust pauses while reading and stays paused when motion is disabled', async ({ page }) => {
  await page.goto(path);
  const dust = page.locator('.arc-space canvas').last();
  const snapshot = () => dust.evaluate(el => (el as HTMLCanvasElement).toDataURL());
  await expect.poll(() => dust.evaluate(el => (el as HTMLCanvasElement).width)).toBeGreaterThan(300);
  const first = await snapshot();
  await expect.poll(async () => await snapshot() !== first).toBe(true);
  await page.getByRole('button', { name: /Pause motion/ }).click();
  const still = await snapshot();
  await page.getByRole('link', { name: 'Unfold the Archive' }).click();
  await page.getByRole('link', { name: 'Primordials', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await snapshot() === still).toBe(true);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Resume motion/ }).click();
  await expect.poll(async () => await snapshot() !== still).toBe(true);
  await page.getByRole('link', { name: 'Time', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Time' })).toBeVisible();
  const reading = await snapshot();
  await page.getByRole('dialog').getByRole('link', { name: 'The Book of Humanity' }).click();
  await expect(page.getByRole('dialog', { name: 'The Book of Humanity' })).toBeVisible();
  expect(await snapshot() === reading).toBe(true);
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('button', { name: /Pause motion/ })).toHaveCount(0);
});

test('Parallax carries the Grand Index stack into the star field and returns focus on Back', async ({ page }) => {
  await page.goto('/?lang=en#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  const spine = index.locator('.ef-spine');
  const light = page.locator('canvas.ef-parallax');
  await spine.hover();
  await expect(light).toHaveAttribute('aria-hidden', 'true');
  await page.mouse.move(2, 2);
  await expect(light).toHaveCount(0);
  await index.locator('.ef-motion').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(spine).toBeFocused();
  await expect(light).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-archive-passage', 'exit');
  await page.goBack();
  await expect(page.locator('html')).not.toHaveAttribute('data-archive-passage');
  await expect(spine).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(path);
  await expect(page.locator('html')).toHaveAttribute('data-archive-passage', 'enter');
  await expect(page.locator('.arc-intro h1')).toBeFocused();
  await expect(light).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-archive-passage');
  await expect(page.locator('.arc-intro > div')).toHaveCSS('opacity', '1');
  await expect.poll(() => page.locator('.arc-space canvas').first().evaluate(el => {
    const field = el as HTMLCanvasElement;
    return field.getContext('2d')!.getImageData(field.width / 2, field.height / 2, 1, 1).data[3];
  })).toBeGreaterThan(200);
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-archive-passage', 'fold');
  await expect(page.locator('html')).toHaveAttribute('data-archive-passage', 'settle');
  await expect(page.locator('html')).not.toHaveAttribute('data-archive-passage');
  await expect(spine).toBeFocused();
  await expect(index).toHaveAttribute('data-domain', 'systems');
});

test('Back gathers the expanded map and settles the glass before a second visit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?lang=pt-br#/systems/archive/map');
  const html = page.locator('html');
  await page.getByRole('link', { name: 'Voltar', exact: true }).click();
  await expect(html).toHaveAttribute('data-archive-passage', 'fold');
  await expect(page.locator('.arc-sky')).toHaveAttribute('inert');
  await expect(html).toHaveAttribute('data-archive-passage', 'settle');
  await expect(page.locator('canvas.ef-parallax')).toHaveCount(1);
  await expect(html).not.toHaveAttribute('data-archive-passage');
  await expect(page.locator('.ef-parallax')).toHaveCount(0);
  await expect(page.locator('.ef-sheet')).toHaveCSS('opacity', '1');
  await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
  await page.locator('.ef-spine').click();
  await expect(html).toHaveAttribute('data-archive-passage', 'exit');
  await page.keyboard.press('Escape');
  await expect(page.locator('.arc-intro h1')).toBeFocused();
  await expect(html).not.toHaveAttribute('data-archive-passage');
});

test('interrupting the return restores the Archive and respects paused motion', async ({ page }) => {
  await page.goto(path);
  const back = page.locator('.arc-back');
  await back.click();
  await expect(page.locator('html')).toHaveAttribute('data-archive-passage', 'fold');
  await page.goBack();
  await expect(page.locator('html')).not.toHaveAttribute('data-archive-passage');
  await expect(page.locator('.arc-sky')).not.toHaveAttribute('inert');
  await expect(page.locator('.ef-parallax')).toHaveCount(0);
  await expect(back).toBeFocused();
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await back.click();
  await expect(page.locator('#archive-index')).toBeFocused();
  await expect(page.locator('html')).not.toHaveAttribute('data-archive-passage');
  await expect(page.locator('.ef-parallax')).toHaveCount(0);
});

test('Back and a motion preference change can interrupt the Archive passage', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const spine = page.locator('.ef-spine');
  const html = page.locator('html');
  await spine.click();
  await expect(html).toHaveAttribute('data-archive-passage', 'exit');
  await page.goBack();
  await expect(html).not.toHaveAttribute('data-archive-passage');
  await expect(spine).toBeFocused();
  await spine.click();
  await expect(html).toHaveAttribute('data-archive-passage', 'exit');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.arc-intro h1')).toBeFocused();
  await expect(html).not.toHaveAttribute('data-archive-passage');
  await expect(page.locator('.ef-parallax')).toHaveCount(0);
  await page.goBack();
  await spine.click();
  await expect(page.locator('.arc-intro h1')).toBeFocused();
  await expect(html).not.toHaveAttribute('data-archive-passage');
});

test('the Archive link stays instant when paused or when canvas is unavailable', async ({ page }) => {
  for (const paused of [true, false]) {
    if (!paused) await page.addInitScript(() => {
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
    });
    await page.goto(paused ? '/?lang=en#/systems' : '/?lang=pt-br#/systems');
    if (paused) await page.locator('.ef-motion').click();
    const spine = page.locator('.ef-spine');
    await spine.hover();
    await expect(page.locator('.ef-parallax')).toHaveCount(0);
    await spine.click();
    await expect(page.locator('.arc-intro h1')).toBeFocused();
    await expect(page.locator('html')).not.toHaveAttribute('data-archive-passage');
    await page.goBack();
    await expect(page.locator('html')).not.toHaveAttribute('data-archive-passage');
    await expect(spine).toBeFocused();
  }
});
