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

test('all three public systems can be selected without leaving the React app', async ({ page }) => {
  await page.goto('/#/systems');
  for (const name of ['Divination', 'Bloom', 'Redactory']) {
    await page.locator('.door, .system-portal').filter({ hasText: name }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    if (name === 'Redactory') await expect(page.locator('.academy-identity')).toBeVisible();
    else await expect(page.locator('.reading-pane .body-copy')).not.toBeEmpty();
  }
  await page.goto('/#/systems/bloom/anchor');
  await expect(page.getByText('This path is not part of the archive yet.')).toBeVisible();
  await page.getByRole('link', { name: '← All systems', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Infinite Index');
});

test('Portuguese content and locale switching preserve the selected path', async ({ page }) => {
  await page.goto('/?lang=pt-br#/systems/redactory/anchor');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-br');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Um ponto de referência.');
  await expect(page.locator('.reading-pane .lead')).toContainText('Todo Redactor tem');
  const english = page.getByRole('link', { name: /^English$/i });
  const portuguese = page.getByRole('link', { name: /^Português \(BR\)$/i });
  await expect(portuguese).toHaveAttribute('aria-current', 'true');
  await portuguese.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(english).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/lang=en#\/systems\/redactory\/anchor$/);
  await expect(english).toBeFocused();
  await expect(english).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A point of reference.');
  await page.goBack();
  await expect(portuguese).toHaveAttribute('aria-current', 'true');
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
  await expect(page.getByRole('link', { name: /The Dive/ })).toBeFocused();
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
  await page.getByRole('link', { name: /Instruments of Redactory/ }).click();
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
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      if (name === 'Redactory') {
        await page.getByRole('link', { name: locale === 'en' ? 'Systems' : 'Sistemas', exact: true }).click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale === 'en' ? 'The Infinite Index' : 'O Índice Infinito');
      }
      await page.getByRole('link', { name: 'SiNE Archives', exact: true }).click();
      await expect(home).toBeFocused();
    }
    const next = locale === 'en' ? 'pt-br' : 'en';
    await page.getByRole('link', { name: locale === 'en' ? /^Português \(BR\)$/i : /^English$/i }).click();
    await expect(home).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', next);
    await expect(page.locator('.archive-motto')).toHaveText(next === 'en' ? 'The Architecture of Knowledge' : 'A Arquitetura do Conhecimento');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', next);
  }
});

test('the resting Index keeps its route and paused motion when switching language', async ({ page }) => {
  await page.goto('/?lang=en#/systems');
  const room = page.locator('.nacre');
  await expect(room).toHaveAttribute('data-playing', 'true');
  await page.getByRole('button', { name: /Pause motion/ }).click();
  await page.getByRole('link', { name: /Português \(BR\)/i }).click();
  await expect(page).toHaveURL(/lang=pt-br#\/systems$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('O Índice Infinito');
  await page.getByRole('button', { name: /Retomar movimento/ }).click();
  await expect(room).toHaveAttribute('data-playing', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(room).toHaveAttribute('data-ambient', 'still');
});

test('the Archive brightens and briefly accelerates its ribbons before opening its own page', async ({ page }) => {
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
  await expect(page.getByRole('heading', { name: 'Work in Progress' })).toBeFocused();
  await page.goBack();
  await expect(link).toBeFocused();
  await page.getByRole('button', { name: /Pause motion/ }).click();
  await link.hover();
  await expect(art).toHaveCSS('filter', 'brightness(1.5)');
  await expect.poll(rates).toEqual([1, 1]);
});

test('the Archive has a bilingual direct route and reduced-motion keyboard access', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/?lang=pt-br#/systems/archive');
  await expect(page.getByRole('heading', { name: 'Em desenvolvimento' })).toBeFocused();
  await page.getByRole('link', { name: 'Voltar ao Índice Infinito' }).press('Enter');
  const link = page.getByRole('link', { name: 'O Archive', exact: true });
  await expect(link).toBeFocused();
  const art = link.locator('.nacre-sphere');
  await expect(art).toHaveCSS('filter', 'brightness(1.5)');
  await expect(art.locator('.nacre-outer')).toHaveCSS('animation-name', 'none');
  await link.press('Enter');
  await expect(page.getByRole('heading', { name: 'Em desenvolvimento' })).toBeFocused();
  await page.getByRole('link', { name: 'English' }).press('Enter');
  await expect(page).toHaveURL(/lang=en#\/systems\/archive$/);
  await expect(page.getByRole('heading', { name: 'Work in Progress' })).toBeVisible();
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
