import { expect, test } from './browser';

test('Grand Index SiNE slide navigates cyclically, scopes SVG IDs, and renders HUD chrome', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?lang=en#archive-index');

  const index = page.locator('#archive-index');
  await expect(index).toHaveAttribute('data-domain', 'characters');

  await page.keyboard.press('ArrowRight');
  await expect(index).toHaveAttribute('data-domain', 'sine');

  // Verify perimeter HUD & folio chrome
  await expect(page.locator('.index-folio .domain-code')).toHaveText('003-04 · SiNE');
  await expect(page.locator('.sine-vf-top')).toContainText('SINE-IDX-003');
  await expect(page.locator('.sine-vf-top')).toContainText('THE GRAND INDEX');
  await expect(page.locator('.sine-slide-counter')).toHaveText('03 — 04');
  await expect(page.locator('.sine-vf-bottom')).toBeHidden();

  // Verify cyclic edge button labels
  await expect(page.getByRole('button', { name: 'Show History' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show Characters' })).toBeVisible();

  // Verify all 6 branch emblems are present and have zero duplicate DOM IDs
  const cards = page.locator('.sine-branch-card');
  await expect(cards).toHaveCount(6);
  const svgInfo = await page.evaluate(() => {
    const svgs = [...document.querySelectorAll('.vitrine-register .sine-branch-emblem svg')];
    const allIds = [...document.querySelectorAll('[id]')].map(el => el.id);
    const counts = new Map<string, number>();
    for (const id of allIds) counts.set(id, (counts.get(id) ?? 0) + 1);
    const duplicates = [...counts.entries()].filter(([, c]) => c > 1);
    return { svgCount: svgs.length, duplicates };
  });
  expect(svgInfo.svgCount).toBe(6);
  expect(svgInfo.duplicates).toEqual([]);

  // Wait for hero settle and capture 1440x900 desktop screenshot
  await page.waitForTimeout(750);
  await page.screenshot({ path: 'test-results/sine-review/sine-1440x900.png' });

  // Verify PAUSE MOTION toggle
  const exhibit = page.locator('.sine-exhibit');
  await expect(exhibit).toHaveAttribute('data-playing', 'true');
  const motionButton = page.locator('.sine-motion-toggle');
  await expect(motionButton).toHaveText('Pause motion');
  await motionButton.click();
  await expect(exhibit).toHaveAttribute('data-playing', 'false');
  await expect(motionButton).toHaveText('Resume motion');
  await motionButton.click();
  await expect(exhibit).toHaveAttribute('data-playing', 'true');

  // Verify Clepsydra hover + keyboard focus
  const clepsydraCard = page.locator('.sine-branch-card--restricted');
  await clepsydraCard.hover();
  await expect(page.locator('.vitrine-legend')).toContainText('VI · Clepsydra');
  await expect(page.locator('.vitrine-engraving [data-branch-emblem="clepsydra"]')).toBeVisible();
  const ids = await exhibit.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await clepsydraCard.focus();
  await expect(clepsydraCard).toBeFocused();
  await page.screenshot({ path: 'test-results/sine-review/sine-clepsydra-focus.png' });

  // Capture 1920x1080 widescreen desktop
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'test-results/sine-review/sine-1920x1080.png' });

  // Wrap from History to Systems and back.
  await page.getByRole('button', { name: 'Show History' }).click();
  await expect(index).toHaveAttribute('data-domain', 'history');
  await page.getByRole('button', { name: 'Show Systems' }).click();
  await expect(index).toHaveAttribute('data-domain', 'systems');
  await page.getByRole('button', { name: 'Show History' }).click();
  await expect(index).toHaveAttribute('data-domain', 'history');
  await page.getByRole('button', { name: 'Show SiNE' }).click();
  await expect(index).toHaveAttribute('data-domain', 'sine');

  // Navigate to Corporate Record, then Entropy, then back to Grand Index on SiNE
  await page.locator('.sine-cta').click();
  await expect(page.getByRole('heading', { name: /SiNE · Corporate Record/i })).toBeFocused();
  await page.waitForTimeout(750);
  await page.screenshot({ path: 'test-results/sine-review/sine-record-1920.png' });

  await page.locator('.sine-record-branch[href="#/sine/entropy"]').click();
  await expect(page.getByRole('heading', { name: 'Entropy' })).toBeFocused();
  await page.locator('a', { hasText: 'Grand Index' }).first().click();
  await expect(index).toHaveAttribute('data-domain', 'sine');

  // Test Clepsydra link opens Clepsydra Telemetry Terminal
  await page.locator('.sine-branch-card[data-branch="clepsydra"]').click();
  await expect(page.locator('.sine-vf-top')).toContainText('CLEPSYDRA');

  expect(errors).toEqual([]);
});

test('Vitrine cycles independently of the room and restores the selected emblem after a preview', async ({ page }) => {
  await page.goto('/?lang=en#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toHaveAttribute('data-domain', 'characters');
  await page.keyboard.press('ArrowRight');
  await expect(index).toHaveAttribute('data-domain', 'sine');

  const plate = page.locator('.vitrine-plate');
  const legend = page.locator('.vitrine-legend');
  await expect(plate).toHaveAccessibleName('SiNE. Show next emblem');
  await plate.click();
  await expect(legend).toHaveText('I · Entropy');
  await plate.press('ArrowRight');
  await expect(legend).toHaveText('II · HourGlass');
  await plate.press('Tab');
  await expect(page.locator('[data-branch="entropy"]')).toBeFocused();
  await expect(legend).toHaveText('I · Entropy');
  await page.keyboard.press('Shift+Tab');
  await expect(legend).toHaveText('II · HourGlass');
  await plate.press('Home');
  await plate.press('ArrowLeft');
  await expect(legend).toHaveText('VI · Clepsydra');
  await expect(index).toHaveAttribute('data-domain', 'sine');
  await page.locator('.sine-motion-toggle').click();
  const droplets = plate.locator('[id$="-clepsydra-droplets"]');
  await expect(droplets).toHaveCSS('animation-play-state', 'paused');
  await plate.press('Escape');
  await expect(legend).toHaveText('SiNE');
});

test('Clepsydra opens from SiNE alone and returns to the visible branch on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toHaveAttribute('data-domain', 'characters');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  const history = index.locator('.history-destinations');
  await expect(history.getByRole('link')).toHaveCount(2);
  await expect(history.getByRole('link', { name: 'Enter Chronology' })).toBeVisible();
  await expect(history.getByRole('link', { name: 'WVS Fleet' })).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  const entry = index.locator('[data-terminal-entry]');
  await expect(index.locator('a[href="#/history/clepsydra"]')).toHaveCount(1);
  await expect(entry).toHaveAttribute('data-branch', 'clepsydra');
  await expect(entry).toHaveAttribute('href', '#/history/clepsydra');
  await entry.click();
  await expect(page.locator('.cp-terminal')).toBeVisible();
  await expect(page.locator('.sine-leaves')).toHaveCount(0);
  await page.getByRole('link', { name: /Grand Index/ }).click();
  await expect(index).toHaveAttribute('data-domain', 'sine');
  await expect(entry).toBeFocused();
  await expect(entry).toBeInViewport({ ratio: 1 });
  await entry.press('Enter');
  await expect(page.locator('.cp-terminal')).toBeVisible();
  await page.goBack();
  await expect(index).toHaveAttribute('data-domain', 'sine');
  await expect(entry).toBeFocused();
  await expect(entry).toBeInViewport({ ratio: 1 });
});

test('Six Leaves carries all six branches to their pages and folds back to the selected entry', async ({ page }) => {
  test.setTimeout(75_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?lang=en#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toBeFocused();
  await page.keyboard.press('ArrowRight');
  const fan = page.locator('.sine-leaves');
  for (const id of ['entropy', 'hourglass', 'magi', 'evanote', 'advita', 'clepsydra']) {
    if (id === 'clepsydra') await page.setViewportSize({ width: 390, height: 844 });
    const link = index.locator(`[data-branch="${id}"]`);
    await link.click();
    await expect(fan).toHaveAttribute('data-branch', id);
    await expect(fan.locator('.sine-leaf')).toHaveCount(7);
    await expect(fan.locator('[data-slot="0"] [data-branch-emblem]')).toHaveAttribute('data-branch-emblem', id);
    await expect(page.locator('html')).toHaveAttribute('data-sine-passage', 'enter');
    await expect(fan).toHaveCount(0, { timeout: 8_000 });
    await expect(page.locator(id === 'clepsydra' ? '.cp-terminal main' : '#sine-branch-heading')).toBeFocused();
    if (id === 'entropy') await page.goBack();
    else await page.locator('.sine-page a[href="#archive-index"]').first().click();
    await expect(page.locator('html')).toHaveAttribute('data-sine-passage', 'return');
    await expect(fan).toHaveAttribute('data-branch', id);
    if (id !== 'entropy' && id !== 'clepsydra') await page.keyboard.press('Escape');
    await expect(link).toBeFocused({ timeout: 8_000 });
    await expect(index.locator(`.vitrine-engraving [data-branch-emblem="${id}"]`)).toBeVisible();
    await expect(link).toBeInViewport({ ratio: .99 });
    await expect(page.locator('#root')).not.toHaveAttribute('inert');
    await expect(fan).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('Six Leaves reverses in place across the page swap and respects motion preferences', async ({ page }) => {
  await page.goto('/?lang=en#archive-index');
  const index = page.locator('#archive-index');
  await expect(index).toBeFocused();
  await page.keyboard.press('ArrowRight');
  const link = index.locator('[data-branch="magi"]');
  await link.click();
  const fan = page.locator('.sine-leaves');
  const surface = await fan.elementHandle();
  await expect(page.locator('#sine-branch-heading')).toBeAttached();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-sine-passage', 'return');
  expect(await surface?.evaluate(element => element.isConnected)).toBe(true);
  await page.goForward();
  await expect(page.locator('html')).toHaveAttribute('data-sine-passage', 'enter');
  expect(await surface?.evaluate(element => element.isConnected)).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(fan).toHaveCount(0);
  await expect(page.locator('#sine-branch-heading')).toBeFocused();
  await page.goBack();
  await expect(link).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.sine-motion-toggle').click();
  await link.click();
  await expect(page.locator('#sine-branch-heading')).toBeFocused();
  await expect(fan).toHaveCount(0);
  await page.locator('.sine-page a[href="#archive-index"]').first().click();
  await expect(link).toBeFocused();
  await expect(page.locator('.sine-exhibit')).toHaveAttribute('data-paused', 'true');
});

test('SiNE slide supports pt-BR, reduced motion, and mobile responsive layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=pt-br#archive-index');

  const index = page.locator('#archive-index');
  await page.keyboard.press('ArrowRight');
  await expect(index).toHaveAttribute('data-domain', 'sine');

  await expect(page.locator('.sine-exhibit')).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('.sine-cta')).toContainText('Acessar Registro Corporativo');
  await expect(page.locator('.sine-branch-card[data-branch="entropy"]')).toContainText('S-RD · PESQUISA');
  await expect(page.locator('.sine-branch-card[data-branch="hourglass"]')).toContainText('HourGlass');
  await expect(page.locator('.sine-branch-card[data-branch="clepsydra"]')).toContainText('RESTRITO · CUSTÓDIA');
  await expect(page.getByRole('button', { name: 'Mostrar História' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mostrar Personagens' })).toBeVisible();

  await page.screenshot({ path: 'test-results/sine-review/sine-mobile-ptbr.png', fullPage: true });
});
