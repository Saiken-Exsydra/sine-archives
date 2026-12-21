import { expect, test } from './browser';

const base = '/#/systems/divination';

test('Divination keeps a single reading surface, Portuguese terms and chapter history', async ({ page }) => {
  await page.goto('/?lang=pt-br#/systems/divination/threshold');
  const reading = page.getByRole('main');
  const rail = page.getByRole('navigation', { name: 'Divination', exact: true });
  await expect(reading).toHaveAttribute('lang', 'pt-br');
  await expect(reading).toContainText('Divination é uma fusão divina');
  await expect(reading).toContainText('canal chamado Pathway');
  await expect(reading.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByRole('link', { name: 'Grande índice', exact: true })).toHaveAttribute('href', '#archive-index');
  await page.getByRole('link', { name: 'Ir para o conteúdo' }).press('Enter');
  await expect(reading).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#dv-vessel')).toBeFocused();
  await expect(rail.getByRole('link', { name: 'O receptáculo' })).toHaveAttribute('aria-current', 'location');
  await rail.getByText('Constelações').click();
  await expect(page.locator('#dv-constellations')).toBeFocused();
  await expect(page).toHaveURL(/divination\/constellations$/);
  await expect(page).toHaveTitle('Constelações · Divination');
  await page.reload();
  await expect(page.locator('#dv-constellations')).toBeFocused();
  await expect(page.locator('#dv-constellations')).toBeInViewport();
  await page.goBack();
  await expect(page.locator('#dv-vessel')).toBeFocused();
  await expect(page.locator('#dv-vessel')).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await reading.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(rail.getByRole('link', { name: 'Pacto' })).toHaveAttribute('aria-current', 'location');
  await expect(page).toHaveURL(/divination\/vessel$/);
  await rail.getByRole('link', { name: 'O receptáculo' }).press('Enter');
  await expect(page.locator('#dv-vessel')).toBeInViewport();
  await page.getByRole('link', { name: /Voltar para Divination/ }).press('Enter');
  await expect(reading.locator('h1')).toBeFocused();
  await expect.poll(() => reading.evaluate(el => el.scrollTop)).toBe(0);
});

test('Portuguese figures explain the selected act and constellation tier', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=pt-br#/systems/divination/vessel');
  const practice = page.getByRole('figure', { name: 'Do contato à chama' });
  await practice.getByRole('button', { name: 'Intenção' }).press('Space');
  await expect(practice.getByRole('img')).toHaveAccessibleDescription(/decide fechar a ferida/);
  const atlas = page.getByRole('figure', { name: 'Constelações de fragmentos por nível' });
  await atlas.getByRole('button', { name: /Vestígios/ }).press('Enter');
  await expect(atlas.locator('[aria-live]')).toContainText('não há vontade própria');
  const aperture = page.getByRole('figure', { name: 'A Abertura' });
  await aperture.getByRole('button', { name: 'Pacto' }).press('Enter');
  await expect(aperture.getByRole('img')).toHaveAccessibleDescription(/ampliar a Abertura/);
  await expect(page.getByRole('img', { name: 'Teofania e Possessão' })).toHaveAccessibleDescription(/ocupa o lugar dele/);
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

for (const lang of ['en', 'pt-br']) test(`figures and tier labels stay inside their bounds from phones to wide screens (${lang})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=' + lang + '#/systems/divination');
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
