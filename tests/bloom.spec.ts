import { test, expect } from './browser';

const bloom = '/#/systems/bloom';

test('Spring explains inheritance and rerooting with keyboard controls', async ({ page }) => {
  await page.goto(bloom);
  await expect(page.getByRole('heading', { name: 'Bloom', exact: true })).toBeFocused();
  await expect(page.getByRole('link', { name: /Grand Index/ })).toBeVisible();
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await expect(page.getByText(/Orphan Flower/)).toHaveCount(0);
  await expect(page.locator('.bloom-identity')).toContainText('Worldright');
  await expect(page.locator('#reading h2')).toHaveText([
    'The Elementals', 'The Long Inbreath', 'The Everlasting Spring', 'The Bloom system', 'One Flower, one bearer',
  ]);
  await page.locator('.bl-contents').getByRole('link', { name: /The Spring/ }).press('Enter');
  await expect(page.getByRole('heading', { name: 'The Elementals' })).toBeFocused();
  await page.getByRole('slider').press('End');
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', 'By IY 117');
  await page.goto(bloom + '/lineages');
  await expect(page.getByRole('heading', { name: 'One Flower, one bearer' })).toBeFocused();
  await page.getByRole('button', { name: 'End the family line' }).press('Enter');
  await expect(page.getByText(/The family line has ended/)).toBeVisible();
  await page.getByRole('button', { name: 'Reset succession' }).click();
  await page.getByRole('link', { name: /Return to Bloom/ }).click();
  await expect(page.locator('h1')).toBeFocused();
  await expect.poll(() => page.locator('#reading').evaluate(el => el.scrollTop)).toBe(0);
});

test('Portuguese Garden distinguishes a bond from a crossing and catalogue stays text only', async ({ page }) => {
  await page.goto('/?lang=pt-br#/systems/bloom/threshold');
  const nav = page.locator('.bl-nav');
  await expect(page.locator('.bloom-stage')).toHaveAttribute('lang', 'pt-br');
  await expect(page.locator('.bloom-identity')).toContainText('All-Mother, a consciência viva do planeta');
  await page.getByRole('slider', { name: 'Etapa da Longa Inspiração' }).press('End');
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Até AI 117');
  await page.getByRole('button', { name: 'Encerrar a linhagem' }).press('Enter');
  await expect(page.getByText(/A linhagem chegou ao fim/)).toBeVisible();
  await nav.getByRole('link', { name: /Jardim/ }).press('Enter');
  await expect(page).toHaveTitle('O Jardim · Bloom');
  await expect(page.locator('#reading h1')).toBeFocused();
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await expect(page.getByText(/vínculo metafísico/)).toBeVisible();
  const plate = page.getByRole('img', { name: 'O Jardim ao lado das Margens' });
  await expect(plate).toHaveAccessibleDescription(/Não dá para viajar por ela/);
  await page.getByRole('button', { name: 'Flower Zero' }).press('Enter');
  await expect(plate).toHaveAccessibleDescription(/marca a Flower Zero/);
  await page.getByRole('button', { name: 'O Jardineiro' }).press('Space');
  await expect(plate).toHaveAccessibleDescription(/marca a entrada/);
  await expect(page.getByText(/Ele decide quem entra/)).toBeVisible();
  await page.getByRole('button', { name: 'Walking Root' }).click();
  await expect(plate).toHaveAccessibleDescription(/A seta parte das Margens/);
  await expect(page.getByRole('button', { pressed: true, name: 'Walking Root' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Quando ele intervém?' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lembre quem você é' })).toBeVisible();
  await nav.getByRole('link', { name: /Flowers/ }).click();
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await expect(page.locator('#reading article')).toHaveCount(2);
  await expect(page.locator('#reading :is(img,svg,figure)')).toHaveCount(0);
  const search = page.getByRole('searchbox', { name: 'Buscar uma Flower ou um portador' });
  await search.fill('fundacao');
  await expect(page.locator('#reading h2')).toHaveText('Flower Zero');
  await search.fill('hisui');
  await expect(page.locator('#reading article')).toHaveCount(1);
  await expect(page.locator('#reading h2')).toHaveText('A Abyssal Flower');
  await expect(page.locator('#reading [role=status]')).toHaveText('1 de 2 registros');
  await search.fill('xyz');
  await expect(page.locator('#reading [role=status]')).toContainText('Nada encontrado');
  await page.goto(bloom + '?section=flowers');
  await expect(page.locator('#reading h1')).toHaveText('The Flowers');
});

for (const lang of ['en', 'pt-br']) test(`all Bloom pages fit small and large screens under reduced motion (${lang})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['', '/garden', '/flowers']) {
      await page.goto('/?lang=' + lang + '#/systems/bloom' + path);
      await expect(page.locator('#reading h1')).toBeFocused();
      if (!path) await expect.poll(() => page.locator('.bloom-crest img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      for (const selector of ['html', '#reading', '.bloom-utilities']) {
        expect(await page.locator(selector).evaluate(el => el.scrollWidth - el.clientWidth), selector + width).toBeLessThanOrEqual(1);
      }
    }
  }
});

test('the Bloom filament responds to pointer and keyboard without a Garden caption', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/systems');
  const link = page.getByRole('link', { name: 'Bloom', exact: true });
  const contact = page.locator('.ef-thread-bloom .ef-contact');
  await expect(link).toHaveText('BloomFlower · Rootline');
  await expect(contact).toHaveCSS('opacity', '0');
  await link.hover();
  await expect(contact).toHaveCSS('opacity', '1');
  await page.screenshot({ path: 'test-results/bloom-review/infinite-index-1440.png' });
  await page.mouse.move(0, 0);
  await expect(contact).toHaveCSS('opacity', '0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(contact).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/systems\/bloom$/);
});

test('the Infinite Index Bloom emblem crosses into Bloom and returns to the Grand Index', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = update => {
      const crossing = start(update);
      void crossing.ready.then(() => {
        const root = document.documentElement;
        const insignia = getComputedStyle(root, '::view-transition-group(bloom-insignia)');
        if (insignia.animationName !== 'none') root.dataset.testBloomPassage = root.dataset.bloomPassage;
        const movement = document.getAnimations().find(animation =>
          animation instanceof CSSAnimation && animation.animationName.includes('group-anim-bloom-insignia'));
        if (movement?.effect instanceof KeyframeEffect) {
          const points = movement.effect.getKeyframes().map(frame => frame.transform);
          root.setAttribute('data-test-bloom-' + root.dataset.bloomPassage, JSON.stringify(points));
        }
      }).catch(() => {});
      return crossing;
    };
  });

  await page.goto('/#/systems');
  const root = page.locator('html');
  await expect(page.locator('.academy-family > [data-passage-ready]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Bloom', exact: true }).press('Enter');
  await expect(root).toHaveAttribute('data-test-bloom-passage', 'enter');
  await expect(page.getByRole('heading', { name: 'Bloom', exact: true })).toBeFocused();
  await expect(root).not.toHaveAttribute('data-bloom-passage');

  await page.goBack();
  await expect(root).toHaveAttribute('data-test-bloom-passage', 'return');
  await expect(page).toHaveURL(/#archive-index$/);
  await expect(page.getByRole('link', { name: 'Bloom', exact: true })).toBeFocused();
  await expect(root).not.toHaveAttribute('data-bloom-passage');
  expect(errors).toEqual([]);
});

test('Bloom returns to its visible position in a scrolled landscape Grand Index', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto('/#archive-index');
  await page.getByRole('button', { name: 'Show Systems' }).click();
  const plate = page.locator('#archive-index .ef-bloom');
  await plate.hover();
  const before = await plate.boundingBox();
  expect(await page.locator('.ef-room').evaluate(room => room.scrollTop)).toBeGreaterThan(0);
  await plate.click();
  await page.getByRole('link', { name: 'Grand Index', exact: true }).click();
  await expect(plate).toBeInViewport({ ratio: 1 });
  await expect(page.locator('html')).not.toHaveAttribute('data-bloom-passage');
  expect(await plate.boundingBox()).toEqual(before);
});

test('the embedded Infinite Index and the Grand Index return share reversed bloom endpoints', async ({ page }) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = update => {
      const crossing = start(update);
      void crossing.ready.then(() => {
        const movement = document.getAnimations().find(animation =>
          animation instanceof CSSAnimation && animation.animationName.includes('group-anim-bloom-insignia'));
        if (movement?.effect instanceof KeyframeEffect) {
          const points = movement.effect.getKeyframes().map(frame => frame.transform);
          document.documentElement.setAttribute('data-test-bloom-' + document.documentElement.dataset.bloomPassage, JSON.stringify(points));
        }
      }).catch(() => {});
      return crossing;
    };
  });

  await page.goto('/#archive-index');
  await page.getByRole('button', { name: 'Show Systems' }).click();
  await page.getByRole('link', { name: 'Bloom', exact: true }).click();
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-test-bloom-enter', /matrix/);
  await expect(root).not.toHaveAttribute('data-bloom-passage');
  const points = JSON.parse((await root.getAttribute('data-test-bloom-enter'))!);
  expect(points[0]).not.toEqual(points.at(-1));
  await page.getByRole('link', { name: 'Grand Index', exact: true }).click();
  await expect(root).toHaveAttribute('data-test-bloom-return', JSON.stringify(points.reverse()));
});

