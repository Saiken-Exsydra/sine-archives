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

test('The Point, Library and The Book slide in from the right and reverse on return', async ({ page }) => {
  await page.goto(`/${threshold}`);
  const thresholdRoom = page.locator('[data-room=threshold]');
  const ledger = thresholdRoom.locator('.redactory-ledger');
  for (const [room, wing, heading, incomingSign] of [
    ['instruments', 'instruments', 'The Point', 1],
    ['library', 'library', 'The Library', 1],
    ['book', 'book', 'The Book', 1],
  ] as const) {
    const adjacent = page.locator(`[data-room=${room}]`);
    await ledger.locator(`[data-wing=${wing}]`).press('Enter');
    await expect(page).toHaveURL(new RegExp(`/${room}$`));
    await expect(thresholdRoom).toHaveAttribute('inert', '');
    await expect.poll(async () => adjacent.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(incomingSign);
    await expect.poll(async () => thresholdRoom.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(-incomingSign);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeFocused();
    await expect(thresholdRoom).toHaveCount(0);
    if (room === 'instruments') {
      await expect(page.locator('.ins-pin-svg')).toBeVisible();
      await expect(page.getByRole('button', { name: 'EXPLODED VIEW' })).toBeVisible();
      await expect(page.locator('.redactory-wing-nav').getByRole('link', { name: 'The Book' })).toBeVisible();
      await expect(page.locator('.redactory-rail').getByRole('link', { name: 'Grand Index', exact: true })).toBeVisible();
    }
    if (room === 'book') {
      await expect(page.locator('.inscription-plate')).toBeVisible();
      await expect(page.locator('.book-tab')).toHaveCount(6);
    }

    await adjacent.getByRole('link', { name: 'Back', exact: true }).press('Enter');
    await expect(page).toHaveURL(/#\/systems\/redactory$/);
    await expect.poll(async () => thresholdRoom.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(-incomingSign);
    await expect.poll(async () => adjacent.evaluate(node => Math.sign(node.getBoundingClientRect().left))).toBe(incomingSign);
    await expect(adjacent).toHaveCount(0);
  }
});

test('the centered rail carries adjacent wings side by side in reading order', async ({ page }) => {
  await page.goto('/' + threshold + '/book');
  const rail = page.locator('.redactory-rail');
  const links = page.locator('.redactory-wing-nav');
  for (const width of [2550, 1440, 1024, 860, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = (await links.boundingBox())!;
    expect(Math.abs(bounds.x + bounds.width / 2 - width / 2)).toBeLessThan(1);
    expect(await rail.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const body = (await page.locator('.book-inner').boundingBox())!;
    expect(Math.abs(body.x - (await rail.boundingBox())!.x)).toBeLessThan(1);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  const glyphs = page.locator('.book-symbol-grid img');
  await expect(glyphs).toHaveCount(3);
  for (const glyph of await glyphs.all()) {
    await expect(glyph).toBeInViewport();
    expect((await glyph.boundingBox())!.height).toBeGreaterThan(100);
  }
  for (const [name, sign] of [['Library', -1], ['The Book', 1]] as const) {
    await links.getByRole('link', { name }).press('Enter');
    await expect.poll(() => page.evaluate(sign => {
      const arriving = document.querySelector('#reading')!.getBoundingClientRect();
      const leaving = document.querySelector('.academy-room[inert]')?.getBoundingClientRect();
      return leaving && arriving.x * sign > 0 && Math.abs((arriving.x - leaving.x) * sign - innerWidth) < 2;
    }, sign)).toBe(true);
    await expect(page.locator('.academy-room')).toHaveCount(1);
    await expect(links.getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
  }
});

test('reference tabs support keyboard navigation with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/' + threshold + '/book');
  await page.getByRole('tab', { name: /Ranks/ }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: /Marks/ })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAttribute('data-active-plate', 'marks');
  await page.keyboard.press('End');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('data-active-plate', 'branches');
  await page.getByRole('button', { name: /NEXT PLATE/ }).click();
  await expect(page.getByRole('tab', { name: /Ranks/ })).toBeFocused();
  await page.locator('.redactory-wing-nav').getByRole('link', { name: 'The Point' }).click();
  await page.getByRole('tab', { name: /Casing/ }).press('ArrowLeft');
  await expect(page.getByRole('tab', { name: /Register/ })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Protected Register' })).toBeVisible();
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
  await expect(surface.locator('[data-dive-lesson=shores]')).toBeAttached();
  await expect(surface.locator('a[href*="/redactory/library/"]')).toHaveCount(0);
  await expect(dive).not.toBeInViewport();
  await expect(page.locator('.dive-ocean')).toHaveAttribute('data-test-ocean-prepared', '');
  await surface.hover({ position: { x: 250, y: 250 } });
  await page.mouse.wheel(0, thresholdHeight);
  await expect(dive).toBeInViewport();
  await expect(page.locator('.redactory-wing-link[aria-current]')).toContainText('The Dive');
  await expect(page.locator('.dive-stage')).toHaveAttribute('data-dive-renderer', 'canvas');
  await expect(page).toHaveURL(/#\/systems\/redactory$/);
  await page.getByRole('link', { name: 'Return to the Threshold' }).click();
  await expect.poll(() => surface.evaluate(el => el.scrollTop)).toBe(0);

  await surface.locator('.redactory-ledger [data-wing=dive]').press('Enter');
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
  await move('sinking');
  await expect.poll(depth).toBeGreaterThan(.77);
  await move('entering');
  await expect.poll(depth).toBeLessThan(.5);
  await move('synchronization');
  await expect.poll(depth).toBeGreaterThan(.8);
  await move('sinking');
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
    for (const [route, label] of [['', 'Redactory'], ['/instruments', 'O Point'], ['/book', 'O Livro'], ['/library', 'A Biblioteca']]) {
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
  await expect(page.locator('.redactory-ledger [data-wing=instruments]')).toBeVisible();
  await expect(page.locator('.redactory-ledger [data-wing=library]')).toBeVisible();
  await expect(page.locator('.redactory-ledger [data-wing=book]')).toBeVisible();
  await page.getByRole('link', { name: 'Grande índice', exact: true }).press('Enter');
  await expect(page).toHaveURL(/#archive-index$/);
  await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
  await expect(page.locator('html')).not.toHaveAttribute('data-academy-passage');
});

test('Portuguese reference plates and Point controls stay readable on phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/?lang=pt-br${threshold}/instruments`);
  const room = page.locator('#reading');
  const fits = async () => expect(await room.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await room.getByRole('tab', { name: /Núcleo/ }).click();
  await room.getByRole('button', { name: /Por que esse limite/i }).click();
  await expect(room.locator('.ins-purity-drawer')).toContainText('98,0%');
  await fits();
  await room.getByRole('tab', { name: /Encaixe/ }).click();
  await room.getByRole('button', { name: 'PRESCRITIVO', exact: true }).click();
  await room.getByRole('button', { name: /Mostrar divergência/i }).click();
  await expect(room.locator('.ins-script-diagram')).toContainText('DIVERGÊNCIA');
  await room.getByRole('button', { name: 'Refração', exact: true }).click();
  await expect(room.locator('.ins-lens-manifest')).toContainText('placas facetadas');
  await fits();
  await room.getByRole('tab', { name: /Registro/ }).click();
  await expect(room.locator('.ins-telemetry-table')).toContainText('19/04/1568');
  await fits();
  await page.getByRole('link', { name: 'O Livro', exact: true }).click();
  for (const label of ['Graus', 'Marks', 'Profundidade', 'Alcance', 'Sincronização', 'Divisões']) {
    await room.getByRole('tab', { name: new RegExp(label) }).click();
    await expect(room.getByRole('tabpanel')).toBeVisible();
    await fits();
  }
  await expect(room.getByRole('tabpanel')).toContainText('Canetas Vermelhas');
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

test('The Point switches form factors, explodes the stack, and teaches all four layers', async ({ page }) => {
  await page.goto(`/${threshold}/instruments`);
  await expect(page.getByRole('heading', { name: 'The Point', exact: true })).toBeVisible();

  const stage = page.locator('.ins-stage');
  await expect(stage).toHaveAttribute('data-form-factor', 'pin');
  await expect(stage).toHaveAttribute('data-exploded', 'false');

  // Switch Form Factor & toggle Exploded View
  await page.getByRole('button', { name: 'LAPEL / RING' }).click();
  await expect(stage).toHaveAttribute('data-form-factor', 'lapel-ring');
  await page.getByRole('button', { name: 'IMPLANT' }).click();
  await expect(stage).toHaveAttribute('data-form-factor', 'implant');
  await page.getByRole('button', { name: 'EXPLODED VIEW' }).click();
  await expect(stage).toHaveAttribute('data-exploded', 'true');

  // Layer 2: BrightCrystal Core & 98.0% Purity Ceiling Field Note
  await page.locator('[data-layer-hotspot="core"]').click();
  await expect(page.getByText(/The Point assists the hand\. It does not write by itself\./)).toBeVisible();
  await page.getByRole('button', { name: /LEAF PURITY LIMIT · 98\.0%/ }).click();
  await expect(page.getByText(/1156 PERFECT GLASS DISASTER/)).toBeVisible();
  await expect(page.locator('.academy-room[data-active=true] a[href*="/redactory/library/"]')).toHaveCount(0);

  // Layer 3: Leaf Bay slide-out, Broad vs Prescriptive Opening Gate, 10-slot Common Quire & Anchor Lens
  await page.locator('[data-layer-hotspot="leaf"]').click();
  await expect(page.locator('.ins-leaf-chip')).toHaveAttribute('data-ejected', 'true');
  await expect(page.locator('.ins-quire-slot')).toHaveCount(10);
  await page.getByRole('button', { name: 'PRESCRIPTIVE', exact: true }).click();
  await expect(page.locator('.ins-script-diagram')).toHaveAttribute('data-script-mode', 'prescriptive');
  await page.getByRole('button', { name: 'Ignition', exact: true }).click();
  await expect(page.getByText(/Kiln-blackened sintered alloy/)).toBeVisible();
  await page.getByRole('button', { name: 'Refraction', exact: true }).click();
  await expect(page.getByText(/Laminated clear-prism mineral planes/)).toBeVisible();

  // Layer 4: Protected Register, Margin insignia, legal boundary
  await page.locator('[data-layer-hotspot="register"]').click();
  await expect(page.getByText(/Records the route, not the soul\./)).toBeVisible();
  await expect(page.getByRole('img', { name: 'Margin branch insignia' })).toBeVisible();
  await expect(page.locator('.academy-room[data-active=true] a[href*="/redactory/library/"]')).toHaveCount(0);

  // Canonical vocabulary guardrail: zero occurrences of retired terms
  const bodyText = await page.locator('.ins-room').innerText();
  expect(bodyText).not.toMatch(/schematist|schematic/i);
});

test('The Book decodes all six reference plates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/${threshold}/book`);
  await expect(page.getByRole('heading', { name: 'The Book', exact: true })).toBeVisible();
  await expect(page.locator('.book-tab')).toHaveCount(6);

  // Plate I: Ranks
  await expect(page.getByRole('heading', { name: 'Ranks of Inscription' })).toBeVisible();
  await expect(page.locator('.book-symbol-card')).toHaveCount(3);
  await expect(page.locator('.academy-room[data-active=true] a[href*="/redactory/library/"]')).toHaveCount(0);

  // Plate II: Marks I–V & Open Mark
  await page.locator('[data-plate="marks"]').click();
  await expect(page.getByRole('heading', { name: 'Marks & Clearance Seals' })).toBeVisible();
  await expect(page.locator('.book-symbol-card')).toHaveCount(6);

  // Plate III: Anchor Depth vs Dive Depth
  await page.locator('[data-plate="depth"]').click();
  await expect(page.getByRole('heading', { name: 'Anchor Depth vs. Dive Depth' })).toBeVisible();
  await expect(page.locator('.book-depth-row')).toHaveCount(3);

  // Plate IV: Reach
  await page.locator('[data-plate="reach"]').click();
  await expect(page.getByRole('heading', { name: 'Reach Notations' })).toBeVisible();
  await expect(page.locator('.book-symbol-card')).toHaveCount(5);

  // Plate V: Synchronization
  await page.locator('[data-plate="synchronization"]').click();
  await expect(page.getByRole('heading', { name: 'Synchronization Notation' })).toBeVisible();
  await expect(page.locator('.book-symbol-card')).toHaveCount(3);

  // Plate VI: Institutional Branches (including Rubrics Crimson accent)
  await page.getByRole('button', { name: /NEXT PLATE/ }).click();
  await expect(page.getByRole('heading', { name: 'Institutional Branches' })).toBeVisible();
  await expect(page.locator('.book-symbol-card')).toHaveCount(5);
  await expect(page.locator('.book-symbol-card[data-accent="crimson"]')).toContainText('The Rubrics');

  const stamp = page.locator('.book-card-altglyph img');
  await expect(stamp).toHaveCSS('height', '20px');
  expect(await stamp.evaluate(img => {
    const frame = img.closest('.book-card-top')!.getBoundingClientRect();
    const bounds = img.getBoundingClientRect();
    return bounds.top >= frame.top && bounds.bottom <= frame.bottom;
  })).toBe(true);

  const bookText = await page.locator('.book-room').innerText();
  expect(bookText).not.toMatch(/schematist|schematic/i);
});
