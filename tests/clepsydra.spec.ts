import { expect, test } from './browser';

const route = '/?lang=en#/history/clepsydra';
const paths = ['', '/glasswatchers', '/glassthreaders', '/glass-sink', '/crystallink', '/glass-sink/crystallink'];
const titles = ['Clepsydra', 'GlassWatcher', 'GlassThreader', 'Glass Sink', 'CrystalLink', 'CrystalLink'];

test('Clepsydra explains the two kinds of glass and demonstrates a warning at both Sinks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  const readout = page.locator('.cp-readout');
  const register = readout.locator('.cp-register');
  await expect(register.locator('.cp-count')).toHaveText(['09', '09', '16']);
  await expect(register.locator('img')).toHaveCount(0);
  await expect(register.locator('small')).toHaveText([
    'Watch Terra from orbit · Built by SiNE',
    'Connect ground stations · Built by Precursors',
    'Anchor links underground · Built by Precursors',
  ]);
  for (const summary of await register.locator('small').all()) await expect(summary).toBeVisible();
  const watchLink = register.getByRole('link', { name: /GlassWatchers/ });
  await page.locator('#reading').focus();
  await page.keyboard.press('Tab');
  await expect(watchLink).toBeFocused();
  await expect(page.locator('[data-body].cp-glasswatchers').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-body].cp-glassthreaders').first()).toHaveCSS('opacity', '0.2');
  await page.keyboard.press('Enter');
  const facts = readout.locator('dd');
  await expect(facts).toHaveText(['SiNE', 'White glass', 'Lens Officers']);
  await expect(readout).toContainText('nine white-glass satellites');
  await expect(readout).toContainText('GlassThreaders');
  await expect(page.locator('.cp-observation')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.cp-observation')).toHaveCSS('opacity', '1');
  await readout.getByRole('link', { name: 'Relay the warning via GlassThreaders' }).press('Enter');
  await expect(facts).toHaveText(['Precursors', 'Black glass', '3–4 Threads']);
  await expect(readout).toContainText('Live Thread');
  await expect(readout).toContainText('SOE-001');
  await expect(readout).toContainText('Callings');
  const warning = page.locator('.cp-endpoint .cp-message');
  await expect(warning).toHaveCount(0);
  await page.getByRole('button', { name: 'Open Thread' }).press('Space');
  await expect(warning).toHaveText(['STORM WARNING', 'STORM WARNING']);
  await expect(page.locator('.cp-feedback')).toContainText('same instant');
  await page.getByRole('button', { name: 'Close Thread' }).press('Space');
  await expect(warning).toHaveCount(0);
  await readout.getByRole('link', { name: 'Step inside a Glass Sink' }).press('Enter');
  await expect(facts).toHaveText(['Precursors', 'Black glass', '15 of 16']);
  await expect(readout).toContainText('permanent Live Thread');
});

test('CrystalLink shows the wait, the instant exchange and the next reply on both projections', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route + '/glass-sink');
  await expect(page.locator('.cp-readout')).toContainText('30 to 40 minutes');
  await expect(page.locator('.cp-readout')).toContainText('quarantines human relays');
  await page.getByRole('link', { name: 'See how CrystalLink uses Sinks' }).press('Enter');
  await expect(page).toHaveURL(/glass-sink\/crystallink$/);
  const readout = page.locator('.cp-readout');
  await expect(readout).toContainText('Letters take hours');
  await expect(readout).toContainText('paid messaging network');
  await expect(readout).toContainText('Evanote');
  await expect(readout).toContainText('public booths');
  await expect(readout).toContainText('one person or office');
  await expect(readout).toContainText('Every five minutes');
  await expect(readout).toContainText('instantly in both directions');
  await expect(readout).toContainText('Live Thread stays open');
  await expect(readout).toContainText('SOE-001');
  await expect(page.getByRole('group', { name: 'Access levels' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Play example' })).toHaveCount(0);
  const diagram = page.locator('.cp-exchange:visible');
  const example = page.locator('.cp-example');
  for (const [time, south, north, state] of [
    ['09:03', 'Queued', 'Waiting', 'false'],
    ['09:05', 'Sent', 'Received', 'true'],
    ['09:07', 'Waiting', 'Queued', 'false'],
    ['09:10', 'Received', 'Sent', 'true'],
  ]) {
    const choice = example.getByRole('button', { name: new RegExp(time) });
    await choice.press('Space');
    if (time === '09:05') await page.getByText('View from orbit').click();
    await expect(choice).toHaveAttribute('aria-pressed', 'true');
    await expect(diagram).toHaveAttribute('data-open', state);
    await expect(diagram.locator('.cp-clock')).toHaveText(time);
    await expect(diagram).toContainText(state === 'true' ? 'Batch exchange' : 'Batch queued');
    await expect(diagram.locator('[data-place="south"]')).toContainText(south);
    await expect(diagram.locator('[data-place="north"]')).toContainText(north);
    await expect(diagram.locator('[data-place] .cp-carrier')).toHaveCount(2);
    await expect(diagram.locator('.cp-resonance')).toHaveCount(2);
  }
  await expect(example).toContainText('seven minutes');
  await expect(example).toContainText('09:15');
});

test('CrystalLink playback respects pause and manual selection', async ({ page }) => {
  await page.clock.install();
  await page.goto(route + '/crystallink');
  const time = page.locator('[data-layer="network"] .cp-clock');
  await page.getByRole('button', { name: 'Play example' }).click();
  await page.clock.fastForward(5600);
  await expect(time).toHaveText('09:05');
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await page.clock.fastForward(6000);
  await expect(time).toHaveText('09:05');
  await page.getByRole('button', { name: 'Resume motion' }).click();
  await page.clock.fastForward(5600);
  await expect(time).toHaveText('09:07');
  await page.getByRole('button', { name: /09:10/ }).click();
  await page.clock.fastForward(6000);
  await expect(time).toHaveText('09:10');
  await page.getByRole('button', { name: 'Play example' }).click();
  await page.clock.fastForward(5600);
  await expect(time).toHaveText('09:03');
});

test('Clepsydra selects each platform family and follows the two Sinks into CrystalLink', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const scene = page.locator('.cp-plate');
  const nav = page.getByRole('navigation', { name: 'Orbital & Lattice Telemetry' });
  const watchers = scene.locator('.cp-glasswatchers .cp-platform');
  const threaders = scene.locator('.cp-glassthreaders .cp-platform');
  const toggle = page.getByRole('switch', { name: 'CrystalLink Network' });
  await expect(watchers).toHaveCount(9);
  await expect(threaders).toHaveCount(9);
  await watchers.nth(4).click();
  await expect(page).toHaveURL(/clepsydra\/glasswatchers$/);
  await page.getByRole('button', { name: 'Close Lens' }).click();
  await expect(scene.locator('.cp-observation')).toHaveCSS('opacity', '0');
  await toggle.click();
  await expect(page).toHaveURL(/clepsydra\/crystallink$/);
  await toggle.click();
  await expect(page).toHaveURL(/clepsydra\/glasswatchers$/);
  await page.getByRole('button', { name: 'Open Lens' }).click();
  await expect(scene.locator('.cp-observation')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'GoldenGlass' }).click();
  await expect(page.locator('.cp-doctrine')).toContainText('shared eye');
  await nav.getByText('Terra Orbit').click();
  await threaders.nth(2).click();
  await expect(page.locator('.cp-doctrine')).toContainText('Links multiple Threaders');
  await page.getByRole('button', { name: 'Open Thread' }).click();
  await expect(scene.locator('[data-trace="true"] .cp-resonance')).toHaveCount(2);
  await expect(scene.locator('[data-layer="pair"] .cp-carrier')).toHaveCount(0);
  await scene.locator('.cp-endpoint').last().click();
  await expect(page.getByRole('heading', { name: 'Glass Sink' })).toBeVisible();
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/glass-sink\/crystallink$/);
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeFocused();
  await expect(scene.locator('[data-layer="groundLink"] .cp-carrier')).toHaveCount(2);
  await page.getByText('View from orbit').click();
  await expect(page).toHaveURL(/clepsydra\/crystallink$/);
  await toggle.click();
  await expect(page).toHaveURL(/clepsydra$/);
  await scene.locator('.cp-site').click();
  await expect(page).toHaveURL(/clepsydra\/glass-sink$/);
  await page.goBack();
  await expect(nav.getByRole('link', { name: 'Terra Orbit' })).toHaveAttribute('aria-current', 'page');
  await expect(scene.locator('.cp-section-canvas')).toBeHidden();
  await page.goForward();
  await expect(nav.getByRole('link', { name: 'Glass Sink' })).toHaveAttribute('aria-current', 'page');
});

test('both orbital populations disappear behind Terra and emerge on the far side', async ({ page }) => {
  const epoch = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: epoch });
  await page.goto(route);
  const scene = page.locator('.cp-plate');
  await expect(scene).toBeVisible();
  await page.clock.pauseAt(new Date(+epoch + 15000));
  await page.clock.runFor(64);
  const contacts = scene.locator('[data-body]').filter({
    has: page.locator('[aria-label="GlassWatcher 6"], [aria-label="GlassThreader 8"]'),
  });
  const positions = () => contacts.evaluateAll(nodes => nodes.map(node => {
    const anchor = node.querySelector<SVGAElement>('a')!;
    return anchor.transform.baseVal.getItem(0).matrix.e;
  }).sort((a, b) => a - b));
  // Use the same capped steps as the visible scene. A single large clock
  // jump is deliberately discarded on return from a background tab.
  const advance = async () => {
    for (let step = 0; step < 65; step++) await page.clock.fastForward(100);
  };
  await expect(contacts).toHaveCount(2);
  await expect(contacts.first()).toHaveAttribute('clip-path', 'url(#cp-limb)');
  const before = await positions();
  await advance();
  await expect(contacts.first()).toBeHidden();
  await expect(contacts.last()).toBeHidden();
  await advance();
  await expect(contacts.first()).toBeVisible();
  await expect(contacts.last()).toBeVisible();
  const after = await positions();
  expect(after[0]).toBeLessThan(0);
  expect(after[1]).toBeGreaterThan(0);
  expect(after).not.toEqual(before);
  await expect(scene.locator('.cp-platform')).toHaveCount(18);
});

for (const [family, label] of [
  ['glasswatchers', 'GlassWatcher 1'], ['glassthreaders', 'GlassThreader 5'],
]) {
  test(`the camera follows ${label} through approach and keeps Terra moving beneath it`, async ({ page }) => {
    const epoch = new Date('2026-01-01T12:00:00Z');
    await page.clock.install({ time: epoch });
    await page.goto(route);
    const scene = page.locator('.cp-plate');
    await expect(scene).toBeVisible();
    await page.clock.pauseAt(new Date(+epoch + 15000));
    await page.clock.runFor(64);
    const contact = scene.locator(`[aria-label="${label}"]`);
    const layer = scene.locator(`[data-layer="${family}"]`);
    const { id, x, y } = await contact.evaluate(node => {
      const m = (node as SVGGraphicsElement).getScreenCTM()!;
      return { id: node.parentElement!.getAttribute('data-body')!, x: m.e, y: m.f };
    });
    const step = async (n: number) => {
      for (let i = 0; i < n; i++) await page.clock.fastForward(50);
    };
    const scale = () => layer.evaluate(node => {
      const group = node as SVGGraphicsElement;
      return group.getScreenCTM()!.a / group.ownerSVGElement!.getScreenCTM()!.a;
    });
    await page.mouse.click(x, y);
    await expect(scene).toHaveAttribute('data-moving', 'true');
    await expect(layer).toHaveAttribute('data-platform', id);
    await step(6);
    const start = await scale();
    expect(start).toBeGreaterThan(0);
    await step(15);
    expect(await scale()).toBeGreaterThan(start);
    expect(await scale()).toBeLessThan(1);
    await step(22);
    await expect(scene).toHaveAttribute('data-moving', 'false');
    expect(await scale()).toBeCloseTo(1);

    const sample = () => scene.evaluate(el => {
      const canvas = el.querySelector<HTMLCanvasElement>('.cp-globe canvas')!;
      const patch = canvas.getContext('2d')!.getImageData(310, 88, 40, 40);
      return {
        terrain: patch.data.reduce((sum, channel) => sum + channel, 0),
        geometry: el.querySelector('.cp-selectable .cp-hardware')?.getAttribute('transform'),
        horizon: el.querySelector<HTMLElement>('[data-layer="world"]')!.style.transform,
      };
    });
    const acquired = await sample();
    await step(14);
    const tracking = await sample();
    expect(tracking.terrain).not.toBe(acquired.terrain);
    expect(tracking.geometry).not.toBe(acquired.geometry);
    expect(tracking.horizon).not.toBe(acquired.horizon);
    await page.getByRole('button', { name: 'Pause motion' }).click();
    await step(2);
    const paused = await sample();
    await step(8);
    expect(await sample()).toEqual(paused);
    await page.getByRole('button', { name: 'Resume motion' }).click();
    await step(8);
    expect((await sample()).geometry).not.toBe(paused.geometry);
  });
}

test('the camera holds either selected rim through the dive and reverses on Back', async ({ page }) => {
  await page.goto(route + '/glassthreaders');
  const scene = page.locator('.cp-plate');
  await page.getByRole('button', { name: 'Open Thread' }).click();
  for (const index of [1, 0]) {
    const endpoint = scene.locator('.cp-endpoint').nth(index);
    const preview = endpoint.locator('.cp-rim');
    const initial = await preview.evaluate(rim => (rim as SVGGraphicsElement).getScreenCTM()!.a);
    await endpoint.click();
    await expect(scene).toHaveAttribute('data-moving', 'true');
    const match = await preview.evaluate(async (rim, scale) => {
      const core = document.querySelector<SVGGElement>('[data-layer="section"] .cp-rim')!;
      const origin = rim as SVGGraphicsElement;
      while (origin.getScreenCTM()!.a < scale * 1.15) await new Promise(requestAnimationFrame);
      const a = origin.getScreenCTM()!, b = core.getScreenCTM()!;
      return { offset: Math.hypot(a.e - b.e, a.f - b.f), scaleError: Math.abs(a.a - b.a) };
    }, initial);
    expect(match.offset).toBeLessThan(.1);
    expect(match.scaleError).toBeLessThan(.001);
    if (index === 1) {
      await page.goBack();
      await expect(scene).toHaveAttribute('data-moving', 'false');
      await expect(scene.locator('[data-layer="pair"]')).toHaveCSS('opacity', '1');
      await expect(scene.locator('[data-trace="true"] .cp-resonance')).toHaveCount(2);
    }
  }
  await expect(scene).toHaveAttribute('data-moving', 'false');
  await expect(scene.locator('[data-layer="section"]')).toHaveCSS('opacity', '1');
});

test('the Sink dive reaches the intact surface before the section opens and keeps orbiting', async ({ page }) => {
  const epoch = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: epoch });
  await page.goto(route);
  const scene = page.locator('.cp-plate');
  const drawing = scene.locator('.cp-section-canvas');
  const labels = scene.locator('[data-layer="section"] .cp-caption');
  await expect(scene).toBeVisible();
  await page.clock.pauseAt(new Date(+epoch + 15000));
  await page.clock.runFor(64);
  const advance = async (steps: number) => {
    for (let i = 0; i < steps; i++) await page.clock.fastForward(100);
  };
  const sample = () => drawing.evaluate(node => {
    const canvas = node as HTMLCanvasElement;
    const area = canvas.getContext('2d')!.getImageData(canvas.width * .35, canvas.height * .13,
      canvas.width * .3, canvas.height * .46);
    return area.data.reduce((sum, channel) => sum + channel, 0);
  });
  const point = await scene.locator('.cp-site').boundingBox();
  await page.mouse.click(point!.x + point!.width / 2, point!.y + point!.height / 2);
  await expect(scene).toHaveAttribute('data-moving', 'true');
  await advance(24);
  await expect(scene.locator('[data-layer="world"]')).toBeHidden();
  await expect(drawing).toBeVisible();
  await expect(labels).toHaveCSS('opacity', '0');
  const surface = await sample();
  expect(surface).toBeGreaterThan(0);
  await advance(24);
  await expect(scene).toHaveAttribute('data-moving', 'false');
  await expect(labels).toHaveCSS('opacity', '1');
  const open = await sample();
  expect(open).not.toBe(surface);
  await advance(8);
  expect(await sample()).not.toBe(open);

  await page.getByRole('button', { name: 'Pause motion' }).click();
  const paused = await sample();
  await advance(6);
  expect(await sample()).toBe(paused);
  const bounds = await drawing.boundingBox();
  const y = bounds!.y + bounds!.height / 2;
  await page.mouse.move(bounds!.x + bounds!.width * .3, y);
  await page.mouse.down();
  await page.mouse.move(bounds!.x + bounds!.width * .7, y, { steps: 5 });
  await page.mouse.up();
  const rotated = await sample();
  expect(rotated).not.toBe(paused);
  await advance(6);
  expect(await sample()).toBe(rotated);
  const toggle = page.getByRole('switch', { name: 'CrystalLink Network' });
  await toggle.click();
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  expect(await sample()).toBe(rotated);
});

test('Clepsydra keeps the camera mounted across interruptions, motion changes and priority selection', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(route);
  const scene = page.locator('.cp-plate');
  const canvas = await scene.locator('.cp-globe canvas').elementHandle();
  const nav = page.locator('.cp-header nav');
  const marker = scene.locator('.cp-site');
  const start = await marker.getAttribute('transform');
  await expect(marker).not.toHaveAttribute('transform', start!);
  await nav.getByText('GlassThreaders').click();
  await expect(scene).toHaveAttribute('data-moving', 'true');
  await nav.getByText('Glass Sink').click();
  await page.goBack();
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await expect(scene).toHaveAttribute('data-moving', 'false');
  await expect(scene.locator('[data-layer="glassthreaders"]')).toHaveCSS('opacity', '1');
  const access = page.getByRole('region', { name: 'Access levels' });
  await expect(access).toContainText('Used for every Watcher scan and Threader link');
  for (const [name, mode, lens, thread] of [
    ['WhiteGlass', 'Mediated', 'curated reports', 'permanent Live Thread'],
    ['GoldenGlass', 'Special authority', 'shared eye', 'Links multiple Threaders'],
    ['SaintGlass', 'Church seal', 'sealed orbital observation', 'seals the record'],
    ['BlackGlass', 'Direct', 'raw orbital view', 'without mediating or recording'],
  ]) {
    const priority = access.getByRole('button', { name });
    await priority.click();
    await expect(priority).toHaveAttribute('aria-pressed', 'true');
    await expect(priority).toContainText(mode);
    await expect(access.locator('.cp-doctrine strong')).toHaveText(['White-glass Watchers', 'Black-glass Threaders']);
    await expect(access.locator('.cp-doctrine p')).toContainText([lens, thread]);
    await expect(page.locator('.cp-facts dd').nth(1)).toHaveText('Black glass');
  }
  await page.getByRole('button', { name: 'Resume motion' }).click();
  await nav.getByText('GlassWatchers').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(scene).toHaveAttribute('data-moving', 'false');
  await expect(scene.locator('[data-layer="glasswatchers"]')).toHaveCSS('opacity', '1');
  expect(await canvas?.evaluate(el => el.isConnected)).toBe(true);
  await page.getByRole('link', { name: /Grand Index/ }).click();
  await expect(page.locator('[data-terminal-entry]:not([inert] *)')).toBeFocused();
  expect(await canvas?.evaluate(el => el.isConnected)).toBe(false);
});

test('Clepsydra deep links keep the English reading and fit narrow screens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [index, path] of paths.entries()) {
    await page.goto(route.replace('lang=en', 'lang=pt-br') + path);
    await expect(page.getByRole('heading', { name: titles[index], exact: true })).toBeVisible();
    await expect(page.locator('.cp-terminal')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.cp-plate')).toHaveAttribute('data-moving', 'false');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});
