import { test, expect } from './browser';

const threshold = '#/systems/redactory';

test('the Systems emblem crosses into the Threshold and returns to its original link', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = update => {
      const crossing = start(update);
      void crossing.ready.then(() => {
        const root = document.documentElement;
        const insignia = getComputedStyle(root, '::view-transition-group(academy-insignia)');
        if (insignia.animationName !== 'none') root.dataset.testPassage = root.dataset.academyPassage;
      }).catch(() => {});
      return crossing;
    };
  });
  const academyChunk = /\/assets\/Apocachynthion-.*\.js$/;
  let releaseAcademy!: () => void;
  const ready = new Promise<void>(resolve => { releaseAcademy = resolve; });
  await page.route(academyChunk, async route => { await ready; await route.fallback(); });
  const academy = page.waitForRequest(academyChunk);
  await page.goto('/#/systems');
  await academy;
  const root = page.locator('html');
  await expect(page.locator('.academy-family > [data-passage-ready]')).toHaveCount(1);
  await page.getByRole('button', { name: /Pause motion/ }).click();
  await page.getByRole('link', { name: 'Redactory', exact: true }).press('Enter');
  await expect(root).toHaveAttribute('data-academy-passage', 'enter');
  releaseAcademy();
  await expect(root).toHaveAttribute('data-test-passage', 'enter');
  await expect(page.getByRole('heading', { name: 'Redactory', exact: true })).toBeFocused();
  await expect(root).not.toHaveAttribute('data-academy-passage');
  await page.goBack();
  await expect(root).toHaveAttribute('data-test-passage', 'return');
  await expect(page.getByRole('link', { name: 'Redactory', exact: true })).toBeFocused();
  await expect(page.getByRole('button', { name: /Resume motion/ })).toBeVisible();
  await expect(root).not.toHaveAttribute('data-academy-passage');
  await page.goForward();
  await expect(root).toHaveAttribute('data-test-passage', 'enter');
  await expect(page.getByRole('heading', { name: 'Redactory', exact: true })).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(root).not.toHaveAttribute('data-academy-passage');
  expect(errors).toEqual([]);
});

test('Instruments enters from the left and the Library from the right, reversing on return', async ({ page }) => {
  await page.goto(`/${threshold}`);
  const thresholdRoom = page.locator('[data-room=threshold]');
  for (const [room, link, heading, incomingSign] of [
    ['instruments', 'Instruments of Redactory', 'Instruments of Redactory', -1],
    ['library', 'Library', 'The Library', 1],
  ] as const) {
    const adjacent = page.locator(`[data-room=${room}]`);
    await page.getByRole('link', { name: link, exact: true }).press('Enter');
    await expect(page).toHaveURL(new RegExp(`/${room}$`));
    await expect(thresholdRoom).toHaveAttribute('inert', '');
    await expect.poll(async () => adjacent.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(incomingSign);
    await expect.poll(async () => thresholdRoom.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(-incomingSign);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeFocused();
    await expect(thresholdRoom).toHaveCount(0);
    if (room === 'instruments') {
      await expect(page.getByText('This page is a work in progress.', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'The Dive', exact: true })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Grand Index', exact: true })).toHaveCount(0);
      await expect(page.getByRole('button')).toHaveCount(0);
      const mainLinks = page.locator('main').getByRole('link');
      await expect(mainLinks).toHaveCount(1);
      await expect(mainLinks).toHaveText('Back');
      await expect(mainLinks).toHaveAttribute('href', '#/systems/redactory');
    }

    await page.getByRole('link', { name: 'Back', exact: true }).press('Enter');
    await expect(page).toHaveURL(/#\/systems\/redactory$/);
    await expect.poll(async () => thresholdRoom.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(-incomingSign);
    await expect.poll(async () => adjacent.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(incomingSign);
    await expect(adjacent).toHaveCount(0);
  }
});

test('the Dive scrolls within the Threshold and restores the linked section in history', async ({ page }) => {
  await page.addInitScript(() => {
    const getProgramParameter = WebGLRenderingContext.prototype.getProgramParameter;
    WebGLRenderingContext.prototype.getProgramParameter = function (program, parameter) {
      if (this.canvas instanceof HTMLCanvasElement && this.canvas.classList.contains('dive-ocean')) {
        this.canvas.dataset.testOceanPrepared = '';
      }
      return getProgramParameter.call(this, program, parameter);
    };
  });
  await page.goto(`/${threshold}`);
  const surface = page.locator('.academy-room');
  const dive = page.getByRole('heading', { name: 'The Dive', exact: true });
  const thresholdHeight = await surface.locator('.academy-chamber').evaluate(el => el.clientHeight);
  await expect(dive).not.toBeInViewport();
  await expect(page.locator('.dive-ocean')).toHaveAttribute('data-test-ocean-prepared', '');
  await surface.hover({ position: { x: 250, y: 250 } });
  await page.mouse.wheel(0, thresholdHeight);
  await expect(dive).toBeInViewport();
  await expect(page.locator('.dive-stage')).toHaveAttribute('data-dive-renderer', 'canvas');
  await expect(page).toHaveURL(/#\/systems\/redactory$/);
  await page.getByRole('link', { name: 'Return to the Threshold' }).click();
  await expect.poll(() => surface.evaluate(el => el.scrollTop)).toBe(0);

  await page.getByRole('link', { name: /The Dive/ }).press('Enter');
  await expect(page).toHaveURL(/\?section=dive$/);
  await expect(dive).toBeFocused();
  await expect(dive).toBeInViewport();
  await expect(page.locator('.academy-room')).toHaveCount(1);
  await page.goBack();
  await expect.poll(() => surface.evaluate(el => el.scrollTop)).toBe(0);
  await page.goForward();
  await expect(dive).toBeInViewport();
  await page.reload();
  await expect(dive).toBeInViewport();
});

test('the Dive progresses and reverses with native scroll, then settles under reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/?lang=pt-br${threshold}?section=dive`);
  const stage = page.locator('.dive-stage');
  const dive = page.locator('[data-academy-dive]');
  const surface = page.locator('.academy-room');
  const move = (lesson: string) => surface.evaluate((el, lesson) => {
    const target = el.querySelector('[data-dive-lesson="' + lesson + '"]')!;
    el.scrollTop += target.getBoundingClientRect().top - el.getBoundingClientRect().top;
  }, lesson);
  const depth = () => dive.evaluate(el => Number(el.style.getPropertyValue('--dive-ocean-progress')));

  await expect(page.getByRole('heading', { name: 'O Dive', exact: true })).toBeFocused();
  await expect(stage).toHaveAttribute('data-dive-renderer', 'canvas');
  await move('depth');
  await expect.poll(depth).toBeGreaterThan(.7);
  await expect.poll(() => stage.evaluate(el => el.getBoundingClientRect().top)).toBe(0);
  await move('routing');
  await expect.poll(depth).toBeGreaterThan(.77);
  await move('entering');
  await expect.poll(depth).toBeLessThan(.5);
  await move('return');
  await expect.poll(depth).toBeGreaterThan(.8);
  await move('limits');
  await expect(dive).toHaveAttribute('data-dive-tone', 'deep');
  await expect(page).toHaveURL(/\?section=dive$/);
  await surface.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect.poll(depth).toBe(1);
  await expect(dive).toHaveAttribute('data-dive-tone', 'void');
  await expect.poll(() => dive.evaluate(el => Number(el.style.getPropertyValue('--dive-strata-progress')))).toBe(1);
  await expect(page.getByRole('link', { name: 'Voltar ao Limiar' })).toBeInViewport();

  // Pulling past the Strata floor peeks the dark-purple Shores and snaps elastically back.
  await surface.hover({ position: { x: 200, y: 400 } });
  await page.mouse.wheel(0, 260);
  await expect.poll(() => dive.evaluate(el => Number(el.dataset.diveBreach ?? 0))).toBeGreaterThan(0.05);
  await expect.poll(() => dive.evaluate(el => el.dataset.diveBreach)).toBe('0');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stage).not.toHaveAttribute('data-dive-renderer');
  await expect(page.locator('.dive-ocean')).toBeHidden();
  await page.getByRole('link', { name: 'Voltar ao Limiar' }).click();
  await expect(page.getByRole('heading', { name: 'Redactory', exact: true })).toBeFocused();
  await expect.poll(() => surface.evaluate(el => el.scrollTop)).toBe(0);
});

test('the Dive can be scrolled and exited when its canvas is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      return type === 'webgl' && this.classList.contains('dive-ocean') ? null : Reflect.apply(original, this, [type, options]);
    } as typeof original;
  });
  await page.goto(`/${threshold}?section=dive`);
  await expect(page.getByRole('heading', { name: 'The Dive', exact: true })).toBeInViewport();
  await expect(page.getByText('Scroll to descend', { exact: true })).toBeInViewport();
  const stage = page.locator('.dive-stage');
  const surface = page.locator('.academy-room');
  await surface.evaluate(el => {
    const target = el.querySelector('[data-dive-lesson=depth]')!;
    el.scrollTop += target.getBoundingClientRect().top;
  });
  const depth = page.locator('[data-academy-dive]');
  await expect.poll(() => depth.evaluate(el => Number(getComputedStyle(el).getPropertyValue('--dive-ocean-progress')))).toBeGreaterThan(.7);
  await expect(stage).not.toHaveAttribute('data-dive-renderer');
  await page.getByRole('link', { name: 'Return to the Threshold' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Redactory', exact: true })).toBeFocused();
  await expect.poll(() => surface.evaluate(el => el.scrollTop)).toBe(0);
});

test('direct rooms support both languages, narrow screens and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    document.startViewTransition = () => { throw new Error('Unexpected motion'); };
  });
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [2560, 1080]]) {
    await page.setViewportSize({ width, height });
    for (const [route, label] of [['', 'Redactory'], ['/instruments', 'Instrumentos de Redactory'], ['/library', 'A Biblioteca']]) {
      await page.goto(`/?lang=pt-br${threshold}${route}`);
      const heading = page.getByRole('heading', { name: label, exact: true });
      await expect(heading).toBeFocused();
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-br');
      await expect(page.locator('.academy-room')).toHaveCSS('transform', 'none');
      await expect(page.getByRole('banner')).toHaveCount(0);
      await expect(page.getByRole('contentinfo')).toHaveCount(0);
      expect(await page.locator('.academy-room').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    }
  }
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await page.goto('/?lang=en#/systems/redactory/library');
  await expect(page).toHaveURL(/lang=en#\/systems\/redactory\/library$/);
  await expect(page.getByRole('heading', { name: 'The Library' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'A Biblioteca' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar', exact: true }).press('Enter');
  await expect(page.getByRole('link', { name: 'Instrumentos de Redactory', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Biblioteca', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Grande índice', exact: true }).press('Enter');
  await expect(page).toHaveURL(/#archive-index$/);
  await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
  await expect(page.locator('html')).not.toHaveAttribute('data-academy-passage');
});

test('the embedded Infinite Index and the Grand Index return share reversed emblem endpoints', async ({ page }) => {
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = update => {
      const transition = start(update);
      void transition.ready.then(() => {
        const movement = document.getAnimations().find(animation =>
          animation instanceof CSSAnimation && animation.animationName.includes('group-anim-academy-insignia'));
        if (movement?.effect instanceof KeyframeEffect) {
          const points = movement.effect.getKeyframes().map(frame => frame.transform);
          document.documentElement.setAttribute('data-test-' + document.documentElement.dataset.academyPassage, JSON.stringify(points));
        }
      }).catch(() => {});
      return transition;
    };
  });
  await page.goto('/#archive-index');
  await page.getByRole('button', { name: 'Show Systems' }).click();
  await page.getByRole('link', { name: 'Redactory', exact: true }).click();
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-test-enter', /matrix/);
  await expect(root).not.toHaveAttribute('data-academy-passage');
  const points = JSON.parse((await root.getAttribute('data-test-enter'))!);
  expect(points[0]).not.toEqual(points.at(-1));
  await page.getByRole('link', { name: 'Grand Index', exact: true }).click();
  await expect(root).toHaveAttribute('data-test-return', JSON.stringify(points.reverse()));
});
