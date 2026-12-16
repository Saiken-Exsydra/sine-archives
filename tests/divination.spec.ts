import { expect, test } from './browser';

const base = '/#/systems/divination';

test('Divination keeps a single reading surface, chapter history and English fallback', async ({ page }) => {
  await page.goto('/?lang=pt-br#/systems/divination/threshold');
  const reading = page.getByRole('main');
  const rail = page.getByRole('navigation', { name: 'Divination', exact: true });
  await expect(reading).toHaveAttribute('lang', 'en');
  await expect(reading.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Grande índice', exact: true })).toHaveAttribute('href', '#archive-index');
  await page.getByRole('link', { name: 'Ir para o conteúdo' }).press('Enter');
  await expect(reading).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#dv-vessel')).toBeFocused();
  await expect(rail.getByRole('link', { name: 'The Vessel' })).toHaveAttribute('aria-current', 'location');
  await rail.getByText('Constellations').click();
  await expect(page.locator('#dv-constellations')).toBeFocused();
  await expect(page).toHaveURL(/divination\/constellations$/);
  await page.reload();
  await expect(page.locator('#dv-constellations')).toBeFocused();
  await expect(page.locator('#dv-constellations')).toBeInViewport();
  await page.goBack();
  await expect(page.locator('#dv-vessel')).toBeFocused();
  await expect(page.locator('#dv-vessel')).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await reading.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(rail.getByRole('link', { name: 'Covenant' })).toHaveAttribute('aria-current', 'location');
  await expect(page).toHaveURL(/divination\/vessel$/);
  await rail.getByRole('link', { name: 'The Vessel' }).press('Enter');
  await expect(page.locator('#dv-vessel')).toBeInViewport();
  await page.getByRole('link', { name: /Return to Divination/ }).press('Enter');
  await expect(reading.locator('h1')).toBeFocused();
  await expect.poll(() => reading.evaluate(el => el.scrollTop)).toBe(0);
});

test('the vessel and aperture have independent controls, captions and accessible drawings', async ({ page }) => {
  await page.goto(base + '/vessel');
  const practice = page.getByRole('figure', { name: 'From contact to flame' });
  await practice.getByRole('button', { name: 'Intention' }).press('Space');
  await expect(practice.getByRole('img')).toHaveAccessibleDescription(/choose to seal/);
  await practice.getByRole('button', { name: 'Manifestation' }).press('Enter');
  await expect(practice.getByRole('img')).toHaveAccessibleName('Manifestation');
  await expect(practice.locator('figcaption')).toContainText('wound stays closed');
  await page.goto(base + '/covenant');
  const aperture = page.getByRole('figure', { name: 'The Aperture' });
  await aperture.getByRole('button', { name: 'Covenant' }).click();
  await expect(aperture.getByRole('img')).toHaveAccessibleDescription(/wider opening/);
  await expect(practice.getByRole('button', { name: 'Manifestation' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('img', { name: 'Theophany and Possession' })).toHaveAccessibleDescription(/takes its place/);
});

test('both lines share one parent and a hard sentience boundary', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base + '/constellations');
  const graph = page.getByRole('figure', { name: 'Ordered Fragment Constellations' });
  const rows = graph.getByRole('button');
  await expect(rows).toHaveCount(6);
  await expect(graph.getByText('Sentience boundary', { exact: true })).toBeVisible();
  const readings = ['Parent identity', 'Progenitors', 'Full celestial persons', 'Greater Lesser Fragments', 'Minor Lesser Fragments', 'Vestiges'];
  for (const [index, name] of readings.entries()) {
    await rows.nth(index).press('Enter');
    await expect(graph.getByRole('button', { pressed: true })).toHaveCount(1);
    await expect(rows.nth(index)).toHaveAttribute('aria-pressed', 'true');
    await expect(graph.getByRole('heading')).toHaveText(name);
  }
  await expect(graph.locator('[aria-live]')).toContainText('no independent will');
  for (const [width, height] of [[320, 568], [667, 375]]) {
    await page.setViewportSize({ width, height });
    await rows.first().press('Space');
    await expect(rows.first()).toBeFocused();
    await expect(rows.first()).toBeInViewport({ ratio: .99 });
    await rows.nth(1).press('Enter');
    await expect(rows.nth(1)).toBeInViewport({ ratio: .99 });
    await expect(graph.getByRole('heading')).toHaveText('Progenitors');
  }
  await expect(page.getByRole('img', { name: 'Ordered reintegration' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Predatory consolidation' })).toBeVisible();
});

test('figures and tier labels stay inside their bounds from phones to wide screens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base);
  await expect(page.locator('#dv-title')).toBeFocused();
  for (const width of [320, 390, 540, 768, 820, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 390 ? 568 : 900 });
    const overflow = await page.evaluate(() => {
      const errors: string[] = [];
      for (const el of document.querySelectorAll('html, #reading, .dv-rail, .dv-rail a, .dv-page :is(figure,button,small,section), .dv-tier > span')) {
        if (el.scrollWidth > el.clientWidth + 1) errors.push(el.className + ' overflows');
      }
      for (const svg of document.querySelectorAll<SVGSVGElement>('.dv-page svg')) {
        const bounds = svg.getBoundingClientRect();
        if (bounds.width && (bounds.left < 0 || bounds.right > innerWidth)) errors.push('SVG outside viewport');
        const labels = Array.from(svg.querySelectorAll('text'), label => label.getBoundingClientRect());
        for (const [i, label] of labels.entries()) {
          if (label.left < bounds.left || label.right > bounds.right || label.top < bounds.top || label.bottom > bounds.bottom) errors.push('Clipped SVG label');
          if (labels.slice(i + 1).some(b => label.right > b.left && label.left < b.right && label.top < b.bottom && label.bottom > b.top)) errors.push('Overlapping SVG labels');
        }
      }
      const chart = document.querySelector('.dv-tree')!.getBoundingClientRect();
      for (const row of document.querySelectorAll('.dv-tier')) {
        const [left, right] = Array.from(row.querySelectorAll(':scope > span'), el => el.getBoundingClientRect());
        if (left.right > chart.left + chart.width * .29 || right.left < chart.left + chart.width * .71) errors.push('Label touches a branch');
      }
      return errors;
    });
    expect(overflow, width + 'px').toEqual([]);
  }
});
