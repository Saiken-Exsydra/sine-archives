import { test, expect } from './browser';

test('Systems opens the Threshold and the established Anchor URL still resolves', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#/systems');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Infinite Index');
  await page.locator('.ef-plate, .system-portal').filter({ hasText: 'Redactory' }).click();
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

test('Back from each discipline opens its plate in the Grand Index, even from the standalone Index', async ({ page }) => {
  await page.goto('/#/systems');
  for (const name of ['Divination', 'Bloom', 'Redactory']) {
    await page.locator('.ef-plate, .system-portal').filter({ hasText: name }).click();
    if (name === 'Redactory') await expect(page.locator('.academy-identity')).toBeVisible();
    else if (name === 'Bloom') {
      await expect(page).toHaveURL(/#\/systems\/bloom$/);
      await expect(page.locator('.bloom-identity')).toBeVisible();
    } else {
      await expect(page).toHaveURL(`/#/systems/${name.toLowerCase()}/threshold`);
      await expect(page.getByRole('heading', { name, exact: true })).toBeFocused();
    }
    await page.goBack();
    await expect(page).toHaveURL(/#archive-index$/);
    await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
    await expect(page.getByRole('link', { name, exact: true })).toBeFocused();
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
  await page.locator('.ef-plate, .system-portal').filter({ hasText: 'Redactory' }).focus();
  const art = page.locator('.ef-redactory .ef-emblem');
  await expect(art).toHaveCSS('opacity', '1');
  await expect(art).toHaveCSS('filter', 'none');
  await expect(page.locator('.ef-folio')).toHaveAttribute('data-playing', 'false');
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
      await expect(page.locator('.ef-plate, .system-portal')).toHaveCount(3);
      expect(await page.locator('.system-field, .ef-room').evaluate(field => {
        const bounds = field.getBoundingClientRect();
        return Array.from(field.querySelectorAll('.ef-plate, .system-portal')).every(portal => {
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
  await page.locator('.ef-plate, .system-portal').filter({ hasText: 'Redactory' }).click();
  await page.locator('.redactory-ledger [data-wing=instruments]').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(/#archive-index$/);
  await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
  await expect(page.locator('.ef-folio[data-embedded] .ef-redactory')).toBeFocused();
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
    await expect(page.locator('.ef-folio[data-embedded] .ef-shores')).toBeVisible();
    await expect(page.locator('.ef-stage a')).toHaveCount(5);
    await page.getByRole('link', { name: locale === 'en' ? 'The Shores' : 'As Margens' }).press('Enter');
    await expect(page.getByRole('heading', { name: locale === 'en' ? 'The Shores' : 'As Margens' })).toBeFocused();
    await page.goBack();
    await expect(page.locator('#archive-index .ef-shores')).toBeFocused();
    await page.getByRole('link', { name: 'Redactory', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/systems\/redactory$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await page.goBack();
    await expect(page.locator('#archive-index .ef-redactory')).toBeFocused();
    for (const name of ['Redactory', 'Divination', 'Bloom']) {
      await page.getByRole('link', { name, exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      const back = locale === 'en' ? 'Grand Index' : 'Grande índice';
      await page.getByRole('link', { name: back, exact: true }).click();
      await expect(page.locator('#archive-index')).toBeFocused();
      await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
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

test('Divination carries the Church emblem back to the same Grand Index plate on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = update => {
      const crossing = start(update);
      void crossing.ready.then(() => {
        const movement = document.getAnimations().find(animation =>
          animation instanceof CSSAnimation && animation.animationName.includes('group-anim-divination-insignia'));
        if (movement?.effect instanceof KeyframeEffect) {
          const points = movement.effect.getKeyframes().map(frame => frame.transform);
          const root = document.documentElement;
          root.setAttribute('data-test-' + root.dataset.divinationPassage, JSON.stringify(points));
        }
      }).catch(() => {});
      return crossing;
    };
  });
  await page.goto('/#archive-index');
  await page.getByRole('button', { name: 'Show Systems' }).click();
  await page.locator('.ef-divination').click();
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-test-enter', /matrix/);
  await expect(root).not.toHaveAttribute('data-divination-passage');
  const points = JSON.parse((await root.getAttribute('data-test-enter'))!);
  expect(points[0]).not.toEqual(points.at(-1));
  await page.getByRole('link', { name: 'Grand Index', exact: true }).click();
  await expect(root).toHaveAttribute('data-test-return', JSON.stringify(points.reverse()));
  await expect(root).not.toHaveAttribute('data-divination-passage');
  await expect(page.locator('#archive-index .ef-divination')).toBeInViewport();
});

test('The Shores uses inline diagrams and returns to the Grand Index, including after a direct visit', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('request', request => { if (/shores.*\.(png|svg|webp|avif)/i.test(request.url())) errors.push(request.url()); });
  await page.setViewportSize({ width: 320, height: 568 });
  for (const locale of ['en', 'pt-br']) {
    const index = '/?lang=' + locale + '#/systems';
    const shores = page.getByRole('link', { name: locale === 'en' ? 'The Shores' : 'As Margens', exact: true });
    await page.goto(index);
    await expect(page.locator('.ef-stage a')).toHaveCount(5);
    await expect(page.locator('.ef-stage img')).toHaveCount(3);
    await page.locator('.ef-stage img').evaluateAll(images => Promise.all(images.map(img => (img as HTMLImageElement).decode())));
    await expect(shores).toHaveAttribute('href', '#/systems/shores');
    await shores.click();
    await expect(page).toHaveURL(index + '/shores');
    await expect(page.getByRole('heading', { name: locale === 'en' ? 'The Shores' : 'As Margens' })).toBeFocused();
    await expect(page.locator('.ef-salt')).toHaveCount(0);
    await page.goBack();
    await expect(shores).toBeFocused();
    await expect(shores).toBeInViewport();
    await page.goForward();
    await page.reload();
    await expect(page).toHaveTitle(locale === 'en' ? 'The Shores · SiNE Archives' : 'As Margens · SiNE Archives');
    await expect(page.getByRole('heading', { name: locale === 'en' ? 'The Shores' : 'As Margens' })).toBeFocused();
    await expect(page.locator('.sh')).toHaveAttribute('lang', locale);
    await expect(page.getByRole('main')).toContainText('Shorewalking');
    await expect(page.locator('main .sh-break')).toBeVisible();
    await expect(page.locator('main :is(img, canvas, picture)')).toHaveCount(0);
    const back = page.getByRole('link', { name: locale === 'en' ? 'Return to the Grand Index' : 'Voltar ao grande índice', exact: true });
    await expect(back).toHaveAttribute('href', '#archive-index');
    await expect(page.locator('.sh footer a[href="#archive-index"]')).toBeVisible();
    await back.focus();
    await expect(back).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/?lang=' + locale + '#archive-index');
    await expect(page.locator('#archive-index')).toBeFocused();
    await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
    await expect(shores).toBeInViewport();
    await expect(page.locator('#archive-index #ef-title')).toHaveText(locale === 'en' ? 'The Infinite Index' : 'O Índice Infinito');
  }
  expect(errors).toEqual([]);
});

test('the resting Index keeps its route and paused motion when toggling motion', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const room = page.locator('.ef-folio');
  await expect(room).toHaveAttribute('data-playing', 'true');
  await page.getByRole('button', { name: /Pause motion|Pausar movimento/ }).click();
  await expect(page.locator('.locale-selector')).toHaveCount(0);
  await page.getByRole('button', { name: /Resume motion/ }).click();
  await expect(room).toHaveAttribute('data-playing', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(room).toHaveAttribute('data-playing', 'false');
});

test('the Archive spine illuminates the stack and returns focus after navigation', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const link = page.getByRole('link', { name: 'The Archive', exact: true });
  const sheet = page.locator('.ef-sheet');
  const planes = page.locator('.ef-plane');
  await expect(planes).toHaveCount(9);
  await link.hover();
  await expect(sheet).toHaveCSS('opacity', '0.8');
  await expect.poll(() => planes.last().evaluate(el => Number(getComputedStyle(el, '::after').opacity))).toBeGreaterThan(0);
  await link.click();
  await expect(page).toHaveURL(/#\/systems\/archive$/);
  await expect(page.getByRole('heading', { name: 'The Archive', exact: true })).toBeFocused();
  await expect(page.locator('.ef-salt')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('#archive-index')).toHaveAttribute('data-domain', 'systems');
  await expect(link).toBeFocused();
  await page.getByRole('button', { name: /Pause motion|Pausar movimento/ }).click();
  await link.hover();
  await expect(sheet).toHaveCSS('opacity', '0.8');
});

test('the stack tilts independently and all three filaments meet the shoreline after resize', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const church = page.locator('.ef-divination img');
  await expect(church).toHaveAttribute('src', /church-emblem-.*\.svg$/);
  await church.evaluate(image => (image as HTMLImageElement).decode());
  const stack = page.locator('.ef-stack');
  const sheet = page.locator('.ef-sheet');
  const box = await sheet.boundingBox();
  await page.mouse.move(360, 300, { steps: 5 });
  await expect(stack).toHaveAttribute('style', /--mx:/);
  expect(await sheet.boundingBox()).toEqual(box);
  const grains = () => page.locator('.ef-salt').evaluate(el => (el as HTMLCanvasElement).toDataURL());
  const first = await grains();
  await expect.poll(async () => await grains() !== first).toBe(true);
  await page.getByRole('button', { name: /Pause motion|Pausar movimento/ }).click();
  await expect(stack).not.toHaveAttribute('style', /--mx:/);
  await expect(page.locator('.ef-salt')).toHaveCount(0);
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => sheet.evaluate(room => {
      const edge = room.querySelector<SVGPathElement>('.ef-coast defs path')!;
      const paths = Array.from(room.querySelectorAll<SVGPathElement>('.ef-trace'));
      return paths.filter(path => {
        const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!);
        const matrix = edge.getScreenCTM()!;
        let lo = 0, hi = edge.getTotalLength();
        for (let i = 0; i < 16; i++) {
          const mid = (lo + hi) / 2;
          if (edge.getPointAtLength(mid).matrixTransform(matrix).x < end.x) lo = mid;
          else hi = mid;
        }
        return Math.abs(edge.getPointAtLength(lo).matrixTransform(matrix).y - end.y) < 1;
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
  await expect(page.locator('.ef-coast').first()).toBeVisible();
  await page.getByRole('link', { name: 'Divination', exact: true }).click();
  await expect(page).toHaveURL(/#\/systems\/divination\/threshold$/);
  await expect(page.getByRole('heading', { name: 'Divination', exact: true })).toBeFocused();
  await page.getByRole('navigation', { name: 'Divination', exact: true }).getByText('Constellations').click();
  await expect(page.locator('#dv-constellations')).toBeFocused();
});

test('the Archive keeps its Grand Index return in both locales and localizes its introduction', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 568 });

  for (const [locale, back] of [
    ['en', 'Back'],
    ['pt-br', 'Voltar'],
  ]) {
    await page.goto(`/?lang=${locale}#/systems/archive`);
    await expect(page.getByRole('heading', { level: 1, name: locale === 'en' ? 'The Archive' : 'O Archive' })).toBeFocused();
    await expect(page.locator('.arc-sky')).toHaveAttribute('lang', locale);
    await expect(page.getByRole('button', { name: /Pause motion|Pausar movimento/ })).toHaveCount(0);
    const link = page.getByRole('link', { name: back, exact: true });
    await expect(link).toHaveAttribute('href', '#archive-index');
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`/?lang=${locale}#archive-index`);
    await expect(page.locator('#archive-index')).toBeFocused();
  }
});

test('the Redactory filament reveals on attention and releases while the emblem stays visible', async ({ page }) => {
  await page.goto('/#/systems');
  const link = page.getByRole('link', {name:'Redactory', exact:true});
  const contact = page.locator('.ef-thread-redactory .ef-contact');
  await expect(link.locator('.ef-emblem')).toBeVisible();
  await expect(contact).toHaveCSS('opacity','0');
  await link.hover();
  await expect(contact).toHaveCSS('opacity','1');
  await page.mouse.move(0,0);
  await expect(contact).toHaveCSS('opacity','0');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(contact).toHaveCSS('opacity','1');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/systems\/redactory$/);
});

test('the embedded Folio keeps five targets clear of the Grand Index controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=pt-br#archive-index');
  await expect(page.locator('#archive-index')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  const room = page.locator('.ef-folio[data-embedded]');
  await expect(room.locator('h2')).toHaveText('O Índice Infinito');
  await expect(room.locator('.ef-stage a')).toHaveCount(5);
  for (const [width, height] of [[320, 568], [375, 667], [768, 1024], [915, 540], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => room.locator('.ef-stage a').evaluateAll(links => links.filter(link => {
      const rect = link.getBoundingClientRect();
      const target = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return target?.closest('a') !== link;
    }).map(link => link.textContent)), { message: 'Obscured links at ' + width }).toEqual([]);
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(room.locator('.ef-salt')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await expect(room.locator('.ef-salt')).toHaveCount(0);
});
