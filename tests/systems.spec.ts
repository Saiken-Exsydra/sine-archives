import { test, expect } from './browser';

test('Systems opens the Threshold and the established Anchor URL still resolves', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#/systems');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Infinite Index');
  await page.locator('.door, .system-portal').filter({ hasText: 'Redactory' }).click();
  await expect(page).toHaveURL(/#\/systems\/redactory$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Redactory');
  await page.goto('/#/systems/redactory/anchor');
  await expect(page).toHaveURL(/#\/systems\/redactory\/anchor$/);
  await expect(page.locator('.measures dt')).toHaveText(['01Anchor Depth', '02Dive Depth', '03Reach']);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A point of reference.');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Redactory');
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A point of reference.');
  expect(errors).toEqual([]);
});

test('all three public systems can be selected without leaving the website', async ({ page }) => {
  await page.goto('/#/systems');
  for (const name of ['Divination', 'Bloom', 'Redactory']) {
    await page.locator('.door, .system-portal').filter({ hasText: name }).click();
    if (name === 'Redactory') await expect(page.locator('.academy-identity')).toBeVisible();
    else if (name === 'Bloom') {
      await expect(page).toHaveURL(/#\/systems\/bloom$/);
      await expect(page.locator('.bloom-identity')).toBeVisible();
      await page.goBack();
      await expect(page.getByRole('link', { name, exact: true })).toBeFocused();
    } else {
      await expect(page).toHaveURL(`/#/systems/${name.toLowerCase()}/threshold`);
      await expect(page.getByRole('heading', { name: 'This page is a work in progress.' })).toBeFocused();
      await page.goBack();
      await expect(page.getByRole('link', { name, exact: true })).toBeFocused();
    }
  }
  await page.goto('/#/systems/bloom/anchor');
  await expect(page.getByText('Page not found.')).toBeVisible();
  await page.getByRole('link', { name: '← All systems', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Infinite Index');
});

test('Portuguese content and locale switching preserve the selected path', async ({ page }) => {
  await page.goto('/?lang=pt-br#/systems/redactory/anchor');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-br');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Um ponto de referência.');
  await expect(page.locator('.reading-pane .lead')).toContainText('Todo Redactor tem');
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await page.goto('/?lang=en#/systems/redactory/anchor');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A point of reference.');
  await page.goBack();
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Um ponto de referência.');
});

test('keyboard navigation keeps full portal color and suppresses motion under a reduced-motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/systems');
  await page.getByRole('link', { name: 'Skip to content' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page).toHaveURL(/#\/systems$/);
  await page.locator('.door, .system-portal').filter({ hasText: 'Redactory' }).focus();
  const art = page.locator('.door-0 .academy-crescent');
  await expect(art).toHaveCSS('opacity', '1');
  await expect(art).toHaveCSS('filter', 'none');
  await expect(page.locator('.nacre')).toHaveAttribute('data-ambient', 'still');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.getByRole('link', { name: 'Skip to content' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.academy-room')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.redactory-ledger [data-wing=dive]')).toBeFocused();
});

test('layout fits small phones and wide desktops, including expanded content', async ({ page }, testInfo) => {
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['systems', 'systems/redactory/anchor']) {
      await page.goto(`/#/${route}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      if (route !== 'systems') await expect(page.locator('.archive-app')).toHaveAttribute('data-motion', 'settled');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      expect(overflow, `${width}px / ${route}`).toBe(false);
      await expect(page.locator('.door, .system-portal')).toHaveCount(3);
      expect(await page.locator('.system-field, .atlas-room').evaluate(field => {
        const bounds = field.getBoundingClientRect();
        return Array.from(field.querySelectorAll('.door, .system-portal')).every(portal => {
          const box = portal.getBoundingClientRect();
          return box.left >= bounds.left - 1 && box.right <= bounds.right + 1 && box.top >= bounds.top - 1 && box.bottom <= bounds.bottom + 1;
        });
      }), `Portals stay inside their field at ${width}px / ${route}`).toBe(true);
      if (testInfo.project.name === 'chromium' && (width === 1440 || (width === 390 && route === 'systems/redactory/anchor'))) {
        await page.screenshot({ path: `test-results/react-review/${width}-${route.replaceAll('/', '-')}.png`, fullPage: true });
      }
    }
  }
});

test('rapid navigation and live reduced-motion changes settle cleanly', async ({ page }) => {
  await page.goto('/#/systems');
  await page.locator('.door, .system-portal').filter({ hasText: 'Redactory' }).click();
  await page.locator('.redactory-ledger [data-wing=instruments]').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goBack();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Infinite Index');
  await expect(page.locator('.door, .system-portal').first()).toBeVisible();
});

test('archive index supports both locales, keyboard entry and direct record links', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const locale of ['en', 'pt-br']) {
    await page.goto(`/?lang=${locale}`);
    const home = page.getByRole('heading', { level: 1, name: 'SiNE Archives' });
    await expect(home).toBeVisible();
    await expect(home).toHaveText('ARCHIVES');
    await expect(page.locator('.archive-motto')).toHaveText(locale === 'en' ? 'The Architecture of Knowledge' : 'A Arquitetura do Conhecimento');
    await expect(page).toHaveTitle('SiNE Archives');
    for (const width of [320, 390, 520, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator('.archive-app')).toHaveAttribute('data-motion', 'settled');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      for (const image of await page.locator('img').all()) {
        await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      }
      if ([320, 390, 1440].includes(width)) {
        await page.screenshot({ path: `test-results/react-review/home-${locale}-${width}.png` });
      }
    }
    await page.getByRole('link', { name: locale === 'en' ? 'Skip to content' : 'Ir para o conteúdo' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('.index-indicator')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#archive-index')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.atlas[data-embedded] .nacre-sphere')).toBeVisible();
    await page.getByRole('link', { name: 'Redactory', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/systems\/redactory$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await page.goBack();
    await expect(page.locator('#archive-index')).toBeFocused();
    for (const name of ['Redactory', 'Divination', 'Bloom']) {
      await page.getByRole('link', { name, exact: true }).click();
      const status = locale === 'en' ? 'This page is a work in progress.' : 'Esta página está em construção.';
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name === 'Divination' ? status : name);
      const back = name === 'Divination'
        ? (locale === 'en' ? 'Return to the Grand Index' : 'Voltar ao Grande Índice')
        : (locale === 'en' ? 'Grand Index' : 'Grande índice');
      await page.getByRole('link', { name: back, exact: true }).click();
      await expect(page.locator('#archive-index')).toBeFocused();
    }
    await page.goto(`/?lang=${locale}#/`);
    const next = locale === 'en' ? 'pt-br' : 'en';
    await page.getByRole('link', { name: locale === 'en' ? /^Português \(BR\)$/i : /^English$/i }).click();
    await expect(home).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', next);
    await expect(page.locator('.archive-motto')).toHaveText(next === 'en' ? 'The Architecture of Knowledge' : 'A Arquitetura do Conhecimento');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', next);
  }
});

test('the resting Index keeps its route and paused motion when toggling motion', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const room = page.locator('.nacre');
  await expect(room).toHaveAttribute('data-playing', 'true');
  await page.getByRole('button', { name: /Pause motion/ }).click();
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await page.getByRole('button', { name: /Resume motion/ }).click();
  await expect(room).toHaveAttribute('data-playing', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(room).toHaveAttribute('data-ambient', 'still');
});

test('the Archive brightens and briefly accelerates its orbits before opening its own page', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const room = page.locator('.nacre');
  const link = page.getByRole('link', { name: 'The Archive', exact: true });
  const art = link.locator('.nacre-sphere');
  const rates = () => art.evaluate(el => el.getAnimations({ subtree: true }).map(animation => animation.playbackRate));
  await expect(room).toHaveAttribute('data-playing', 'true');
  await expect.poll(rates).toEqual([1, 1]);
  await link.hover();
  await expect.poll(async () => (await rates()).filter(rate => rate > 2).length, { intervals: [16, 50, 100] }).toBe(2);
  await expect(art).toHaveCSS('filter', 'brightness(1.5)');
  await expect.poll(rates).toEqual([1, 1]);
  await link.click();
  await expect(page).toHaveURL(/#\/systems\/archive$/);
  await expect(page.getByRole('heading', { name: 'This page is a work in progress.' })).toBeFocused();
  await page.goBack();
  await expect(link).toBeFocused();
  await page.getByRole('button', { name: /Pause motion/ }).click();
  await link.hover();
  await expect(art).toHaveCSS('filter', 'brightness(1.5)');
  await expect.poll(rates).toEqual([1, 1]);
});

test('the sky ignores pointer movement, suspends its grains and keeps all three paths registered after resize', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const field = page.locator('.nacre');
  await expect(field).toHaveAttribute('data-playing', 'true');
  const church = page.locator('.church-emblem');
  await expect(church).toHaveAttribute('src', /church-emblem-.*\.svg$/);
  await church.evaluate(image => (image as HTMLImageElement).decode());
  const sky = () => field.evaluate(el => el.querySelector('.nacre-stars')!.outerHTML + el.querySelector('.nacre-sphere')!.outerHTML);
  const initialSky = await sky();
  await page.mouse.move(360, 300, { steps: 5 });
  expect(await sky() === initialSky).toBe(true);
  await expect(field.locator('.nacre-lens')).toHaveCount(0);
  const grains = () => page.locator('.nacre-grains').evaluate(el => (el as HTMLCanvasElement).toDataURL());
  const first = await grains();
  await expect.poll(async () => await grains() !== first).toBe(true);
  await page.getByRole('button', { name: /Pause motion/ }).click();
  await expect(field).not.toHaveAttribute('data-playing', 'true');
  const held = await grains();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await grains() === held).toBe(true);
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => field.evaluate(room => {
      const seats = room.querySelectorAll('.nacre-seat');
      const paths = Array.from(room.querySelectorAll<SVGPathElement>('.nacre-response'));
      return paths.filter((path, i) => {
        const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!);
        const box = seats[i].getBoundingClientRect();
        return Math.hypot(end.x - box.x - box.width / 2, end.y - box.y - box.height / 2) < 1;
      }).length;
    })).toBe(3);
  }
});

test('systems remain navigable if the Church image and canvas rendering are unavailable', async ({ page }) => {
  await page.route('**/media/church-emblem-*.svg', route => route.abort());
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });
  await page.goto('/?lang=en#/systems');
  await expect(page.locator('.nacre-sphere svg').first()).toBeVisible();
  await page.getByRole('link', { name: 'Divination', exact: true }).click();
  await expect(page).toHaveURL(/#\/systems\/divination\/threshold$/);
});

test('work-in-progress routes show one keyboard-accessible return link in both locales', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 568 });

  for (const [locale, status, back] of [
    ['en', 'This page is a work in progress.', 'Return to the Grand Index'],
    ['pt-br', 'Esta página está em construção.', 'Voltar ao Grande Índice'],
  ]) {
    for (const route of ['archive', 'divination', 'divination/threshold']) {
      await page.goto(`/?lang=${locale}#/systems/${route}`);
      await expect(page.getByRole('heading', { level: 1, name: status })).toBeFocused();
      await expect(page.getByRole('banner')).toHaveCount(0);
      await expect(page.getByRole('button')).toHaveCount(0);
      await expect(page.getByRole('link')).toHaveCount(1);
      const link = page.getByRole('link', { name: back, exact: true });
      await expect(link).toHaveAttribute('href', '#archive-index');
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(`/?lang=${locale}#archive-index`);
      await expect(page.locator('#archive-index')).toBeFocused();
    }
  }
});

test('the Academy crescent reveals on attention and releases while the book and pen stay visible', async ({ page }) => {
  await page.goto('/#/systems');
  const link = page.getByRole('link', {name:'Redactory', exact:true});
  const crescent = link.locator('.academy-crescent');
  await expect(crescent).toHaveCSS('opacity','0');
  await link.hover();
  await expect(crescent).toHaveCSS('opacity','1');
  await page.mouse.move(0,0);
  await expect(crescent).toHaveCSS('opacity','0');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(crescent).toHaveCSS('opacity','1');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/systems\/redactory$/);
});
