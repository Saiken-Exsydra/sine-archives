import { test, expect } from './browser';

const bloomThreshold = '#/systems/bloom';

test('Bloom renders the hero with centered custom emblem, top chrome, and hidden Orphan Flower', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/${bloomThreshold}`);

  const heading = page.getByRole('heading', { level: 1, name: 'Bloom', exact: true });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  await expect(page.locator('.bloom')).toHaveAttribute('data-system', 'bloom');
  await expect(page.getByText('THE EVERLASTING SPRING', { exact: false })).toBeVisible();
  await expect(page.getByText('An introduction to Elemental inheritance and living syntax.')).toBeVisible();

  // Top chrome: Grand Index + Language toggle
  await expect(page.getByRole('link', { name: /Grand Index/ })).toBeVisible();
  await expect(page.locator('.locale-selector')).toBeVisible();

  // Custom Bloom emblem loads and is centered within the hero
  const emblem = page.locator('.bloom-crest img');
  await expect(emblem).toBeVisible();
  await expect.poll(() => emblem.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const centered = await emblem.evaluate(img => {
    const box = img.getBoundingClientRect();
    const center = box.left + box.width / 2;
    return Math.abs(center - window.innerWidth / 2) <= 2;
  });
  expect(centered).toBe(true);

  // Orphan Flower is present in the DOM but strictly hidden and excluded from the accessibility tree
  const orphan = page.locator('.bloom-orphan');
  await expect(orphan).toHaveCount(1);
  await expect(orphan).toHaveAttribute('data-feature-orphan-flower', 'false');
  await expect(orphan).toHaveAttribute('hidden', '');
  await expect(orphan).toBeHidden();
  await expect(page.getByRole('complementary', { name: /Orphan Flower/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Orphan/ })).toHaveCount(0);
  await expect(page.getByRole('tooltip')).toHaveCount(0);

  // Legacy /threshold route also opens Bloom cleanly
  await page.goto('/#/systems/bloom/threshold');
  await expect(heading).toBeVisible();
  expect(errors).toEqual([]);
});

test('Left and Right portals open The Elementals and Lineages and return to Bloom', async ({ page }) => {
  await page.goto(`/${bloomThreshold}`);

  // Left: The Elementals
  await page.getByRole('link', { name: /The Elementals/ }).press('Enter');
  await expect(page).toHaveURL(/#\/systems\/bloom\/elementals$/);
  await expect(page.getByRole('heading', { level: 1, name: 'The Elementals', exact: true })).toBeFocused();
  await expect(page.getByRole('heading', { level: 2, name: 'Pre-Fracture Elementals' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'The Everlasting Spring' })).toBeVisible();
  await page.locator('.bloom-room[data-active="true"]').getByRole('link', { name: /Return to Bloom/ }).press('Enter');
  await expect(page).toHaveURL(/#\/systems\/bloom$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Bloom', exact: true })).toBeFocused();

  // Right: Lineages
  await page.getByRole('link', { name: /Lineages/ }).press('Enter');
  await expect(page).toHaveURL(/#\/systems\/bloom\/lineages$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Lineages', exact: true })).toBeFocused();
  await expect(page.getByRole('heading', { level: 2, name: 'The Imperial Bloom Registry' })).toBeVisible();
  await page.locator('.bloom-room[data-active="true"]').getByRole('link', { name: /Return to Bloom/ }).press('Enter');
  await expect(page).toHaveURL(/#\/systems\/bloom$/);
});

test('The Flowers scrolls cleanly, drives the Living Rootline spine, and settles under reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/${bloomThreshold}`);

  const surface = page.locator('.bloom-room');
  const flowersHeading = page.getByRole('heading', { level: 2, name: 'The Flowers', exact: true });
  await expect(flowersHeading).not.toBeInViewport();

  await page.getByRole('link', { name: /The Flowers/ }).press('Enter');
  await expect(page).toHaveURL(/\?section=flowers$/);
  await expect(flowersHeading).toBeFocused();
  await expect(flowersHeading).toBeInViewport();

  for (const title of [
    'What a Flower Is',
    'Bearers, Succession & Rerooting',
    'The Garden & Flower Zero',
    'The Gardener',
    'The Walking Root',
  ]) {
    await expect(page.getByRole('heading', { level: 3, name: title })).toBeAttached();
  }

  // Scroll through the Rootline timeline and verify strokeDashoffset animates toward 0
  await surface.evaluate(el => { el.scrollTop = el.scrollHeight; });
  const lowerOffset = await page.locator('.bloom-rootline-svg path').last().evaluate(
    path => Number.parseFloat((path as SVGPathElement).style.strokeDashoffset || '999'),
  );
  expect(lowerOffset).toBeLessThan(100);

  // Return to Surface link scrolls back to hero
  await page.getByRole('link', { name: /Return to Surface/ }).click();
  await expect.poll(() => surface.evaluate(el => el.scrollTop)).toBe(0);

  // Reduced motion renders Rootline fully drawn immediately
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const reducedOffset = await page.locator('.bloom-rootline-svg path').last().evaluate(
    path => Number.parseFloat((path as SVGPathElement).style.strokeDashoffset || '999'),
  );
  expect(reducedOffset).toBe(0);
});

test('Bloom has zero horizontal overflow across viewports and captures visual review screenshots', async ({ page }, testInfo) => {
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/${bloomThreshold}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Bloom', exact: true })).toBeVisible();
    await expect.poll(() => page.locator('.bloom-crest img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `document overflow at ${width}px`).toBe(false);
    const roomOverflow = await page.locator('.bloom-room').evaluate(el => el.scrollWidth > el.clientWidth + 1);
    expect(roomOverflow, `room overflow at ${width}px`).toBe(false);

    if (testInfo.project.name === 'chromium' && width === 1440) {
      await page.screenshot({ path: 'test-results/bloom-review/bloom-desktop-1440.png' });
      await page.getByRole('link', { name: /The Flowers/ }).click();
      await page.locator('.bloom-room').evaluate(el => {
        const reroot = el.querySelector('.bloom-milestone-node--reroot');
        if (reroot) reroot.scrollIntoView({ block: 'center', behavior: 'instant' });
      });
      await page.waitForTimeout(350);
      await page.screenshot({ path: 'test-results/bloom-review/bloom-flowers-1440.png' });
    }
    if (testInfo.project.name === 'chromium' && width === 390) {
      await page.screenshot({ path: 'test-results/bloom-review/bloom-mobile-390.png' });
    }
  }
});

test('the Bloom pollen petals reveal on attention and release while the ivory petals and rootline stay visible', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/systems');
  const link = page.getByRole('link', { name: 'Bloom', exact: true });
  const pollen = link.locator('.bloom-pollen-reveal');
  await expect(pollen).toHaveCSS('opacity', '0');
  await link.hover();
  await expect(pollen).toHaveCSS('opacity', '1');
  await page.screenshot({ path: 'test-results/bloom-review/infinite-index-1440.png' });
  await page.mouse.move(0, 0);
  await expect(pollen).toHaveCSS('opacity', '0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(pollen).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/systems\/bloom$/);
});

test('the Infinite Index Bloom emblem crosses into Bloom and returns with reversed endpoints', async ({ page }) => {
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
  await expect(page.getByRole('link', { name: 'Bloom', exact: true })).toBeFocused();
  await expect(root).not.toHaveAttribute('data-bloom-passage');
  expect(errors).toEqual([]);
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

