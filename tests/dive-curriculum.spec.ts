import type { Locator, Page } from '@playwright/test';
import { test, expect } from './browser';
import { diveLessonIds } from '../src/apocachynthion/dive/curriculum';

const diveRoute = '#/systems/redactory?section=dive';

for (const [locale, width, height, surface, attemptLabel] of [
  ['en', 390, 844, 'Surface', /Try to climb/],
  ['pt-br', 320, 568, 'Superfície', /Tentar subir/],
] as const) {
  test(
    'the complete Dive lesson is addressable and readable with reduced motion in ' + locale,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const base = '/?lang=' + locale + diveRoute;
      await page.goto(base);
      const dive = page.locator('[data-academy-dive]');
      const room = page.locator('.academy-room');
      const lesson = (id: string) => dive.locator('[data-dive-lesson="' + id + '"]');
      await expect(lesson('redactory')).toBeVisible();
      const pt = locale === 'pt-br';
      const techTrigger = lesson('anchor-line').getByRole('button', {
        name: pt ? /Nota técnica/i : /Is it always metal/i,
      });
      await expect(techTrigger).toHaveAttribute('aria-expanded', 'false');
      await techTrigger.click();
      await expect(techTrigger).toHaveAttribute('aria-expanded', 'true');
      await expect(lesson('anchor-line').locator('.dive-tech-drawer')).toContainText(
        pt ? 'tensão no ferro' : 'tension in iron',
      );
      await techTrigger.click();
      await expect(techTrigger).toHaveAttribute('aria-expanded', 'false');
      const log = await dive
        .locator('[data-dive-lesson]')
        .evaluateAll((sections) => sections.map((el) => el.getAttribute('data-dive-lesson')));
      expect(log).toEqual([...diveLessonIds]);
      expect(log.slice(log.indexOf('sinking'), log.indexOf('void'))).toEqual([
        'sinking',
        'drowning',
        'synchronization',
      ]);
      expect(await room.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      await expect(dive.locator('.plate')).toHaveCount(6);
      await expect(dive.locator('.paper [data-dive-lesson=shores]')).toBeAttached();
      await expect(dive.locator('.paper .dive-exit')).toBeAttached();
      await expect(dive).not.toContainText(/Dive Lock|Hold to Dive|Stratal Plumb|Sustained Instancing/i);
      await expect(dive.getByRole('tab')).toHaveCount(0);
      await expect(dive).not.toContainText(/Archive Prototype|Somatic Chamber|Garthesia Instrument/i);

      for (const [address, target] of [
        ...diveLessonIds.map((id) => [id, id]),
        ['page', 'entering'],
        ['reach', 'anchor-line'],
        ['anchor-depth', 'depth'],
        ['strike', 'entering'],
        ['release', 'entering'],
        ['instancing', 'entering'],
        ['reconfiguration', 'entering'],
        ['overreach', 'sinking'],
        ['limits', 'sinking'],
        ['reading', 'shores'],
        ['unknown', 'shores'],
      ]) {
        await page.goto(base + '&lesson=' + address);
        await expect(lesson(target).getByRole('heading').first()).toBeFocused();
      }

      await page.goto(base + '&lesson=depth');
      const depthSection = lesson('depth');
      const depthFigure = depthSection.locator('.dive-depth-figure');
      const slider = depthSection.getByRole('slider');
      await expect(slider).toHaveAttribute('aria-valuetext', 'Shallow Dive');
      await expect(depthSection.locator('.choices + .note')).toBeVisible();
      if (!pt) await expect(depthSection.locator('.note')).toContainText(/coffee.*Shallow Dive/);
      await expect(depthFigure).toHaveAttribute('data-depth-tone', 'shallow');
      await expect(dive).toHaveAttribute('data-dive-tone', 'shallow');
      await depthSection.getByRole('button', { name: /Deep Dive/ }).click();
      if (!pt) await expect(depthSection.locator('.note')).toContainText(/Thermodynamics.*coffee.*overkill/);
      await expect(slider).toHaveAttribute('aria-valuetext', 'Deep Dive');
      await expect(depthFigure).toHaveAttribute('data-depth-tone', 'deep');
      await expect(dive).toHaveAttribute('data-dive-tone', 'deep');
      await slider.press('End');
      if (!pt) await expect(depthSection.locator('.note')).toContainText(/Temperature.*coffee.*vertigo/);
      await expect(slider).toHaveAttribute('aria-valuetext', 'Abyssal Dive');
      await expect(depthFigure).toHaveAttribute('data-depth-tone', 'abyssal');
      await expect(dive).toHaveAttribute('data-dive-tone', 'abyssal');
      await slider.press('ArrowLeft');
      await slider.press('Home');
      await expect(slider).toHaveAttribute('aria-valuetext', surface);
      await expect(depthFigure).toHaveAttribute('data-depth-tone', 'surface');
      await slider.press('ArrowRight');
      await expect(slider).toHaveAttribute('aria-valuetext', 'Shallow Dive');
      await expect(depthFigure).toHaveAttribute('data-depth-tone', 'shallow');

      await page.goto(base + '&lesson=release');
      const bench = lesson('entering');

      const action = bench.locator('button.primary');
      await expect(bench.locator('.solid')).toHaveCSS('opacity', '0');
      for (const [index, label] of [
        'Enter the Dive',
        'Steady the shape',
        'Open the route',
        'Strike the nail',
        'Let go',
      ].entries()) {
        await expect(action).toHaveText(label);
        await action.press('Enter');
        if (!pt && index === 1) {
          await expect(bench.locator('.bench-story')).toContainText('between the pattern and reality');
        }
        await expect(bench.locator('.bench-art')).toHaveAttribute('data-step', String(index + 1));
        await expect(bench.locator('.solid')).toHaveCSS('opacity', index === 2 || index === 3 ? '1' : '0');
        await expect(bench.locator('.meter strong')).toHaveText(index >= 3 ? 'Nail in the wood' : 'Nail raised');
      }
      await bench.locator('a.primary').click();
      await expect(lesson('anchor-line').getByRole('heading')).toBeFocused();
      const anchor = lesson('anchor-line');
      await anchor.getByRole('button', { name: 'Whole hammer' }).click();
      await expect(anchor.locator('.note')).toContainText('Reach');
      await anchor.getByRole('button', { name: 'With help' }).click();
      await expect(anchor.locator('.note')).toContainText('BrightCrystal Point');
      await anchor.locator('.reset').click();
      await expect(anchor.getByRole('button', { name: 'Iron head' })).toHaveAttribute('aria-pressed', 'true');

      await page.goto(base + '&lesson=limits');
      const sinking = lesson('sinking');
      const sinkState = sinking.locator('[data-sinking-state]');
      const climb = sinking.getByRole('button', { name: pt ? 'Subir' : 'Climb', exact: true });
      const hammer = sinking.getByRole('button', { name: /hammer/i });
      await expect(hammer).toHaveAttribute('aria-pressed', 'true');
      await expect(sinking.locator('.note')).toContainText('John is holding the hammer');
      await climb.click();
      await expect(sinkState).toHaveAttribute('data-sinking-state', 'slipping');
      await expect(hammer).toHaveAttribute('aria-pressed', 'true');
      await expect(sinking.locator('.note')).toContainText('Still slipping');
      await hammer.click();
      await expect(hammer).toHaveAttribute('aria-pressed', 'false');
      await expect(sinkState).toHaveAttribute('data-sinking-state', 'released');
      await expect(sinking.locator('.note')).toContainText('The pull eases');
      await climb.click();
      await expect(sinkState).toHaveAttribute('data-sinking-state', 'recovered');
      await expect(sinking.locator('.note')).toContainText('Back at the surface');

      await page.goto(base + '&lesson=drowning');
      const drowning = lesson('drowning');
      const onset = drowning.locator('[data-drowning-band]');
      const contact = drowning.getByRole('status', { name: 'Contact' });
      const hostile = contact.getByText('Hostile contact');
      const stable = contact.getByText('Stable contact');
      await expect(contact.locator('button, [role="button"], [tabindex]')).toHaveCount(0);
      const call = drowning.getByRole('button', { name: 'Call Synchronizer' });
      const resurface = drowning.getByRole('button', { name: 'Resurface' });
      const note = drowning.locator('.note');
      await expect(onset).toHaveAttribute('data-drowning-band', 'deep');
      await expect(drowning.getByRole('button', { name: 'Deep', exact: true })).toHaveAttribute('aria-pressed', 'true');
      await expect(hostile).toHaveAttribute('aria-hidden', 'false');
      await expect(stable).toHaveAttribute('aria-hidden', 'true');
      await expect(resurface).toHaveCount(0);
      await expect(onset).toHaveAttribute('data-contact', 'hostile');
      await expect(note).toContainText('Something’s down here with him.');
      await expect(call).toBeEnabled();
      expect((await note.boundingBox())!.y).toBeLessThan((await hostile.boundingBox())!.y);
      await hostile.click();
      await stable.click();
      await expect(onset).toHaveAttribute('data-contact', 'hostile');
      await expect(resurface).toHaveCount(0);
      for (const name of ['Shallow', 'Deep', 'Abyssal']) {
        await drowning.getByRole('button', { name, exact: true }).click();
        await expect(onset).toHaveAttribute('data-drowning-band', name.toLowerCase());
        await expect(hostile).toHaveAttribute('aria-hidden', 'false');
        await drowning.getByRole('button', { name: attemptLabel }).click();
        await expect(onset).toHaveAttribute('data-drowning-state', 'blocked');
        await expect(note).toContainText('invisible ceiling of ice');
      }
      await call.click();
      await hostile.click();
      await stable.click();
      await expect(onset).toHaveAttribute('data-contact', 'stable');
      await expect(stable).toHaveAttribute('aria-hidden', 'false');
      await expect(resurface).toBeVisible();
      await expect(hostile).toHaveAttribute('aria-hidden', 'true');
      await expect(note).toContainText('The guide is connected');
      const explanation = drowning.locator('.contact-status + p');
      await expect(explanation).toContainText(pt ? 'Como Synchronizer, o professor de John' : 'As his Synchronizer, John’s teacher');
      await expect(explanation).toContainText(pt ? '“É por aqui que se sobe”' : '“Hey, this way is up.”');
      await expect(explanation).toContainText(pt ? 'Não há registro de recuperação completa' : 'No full recovery from Drowning has been confirmed');
      await expect(onset).toHaveAttribute('data-drowning-band', 'abyssal');
      await drowning.getByRole('button', { name: 'Deep', exact: true }).click();
      await expect(onset).toHaveAttribute('data-contact', 'stable');
      await drowning.getByRole('button', { name: attemptLabel }).click();
      await expect(note).toContainText('Still trapped');
      await resurface.click();
      await expect(resurface).toHaveAttribute('aria-pressed', 'true');
      await expect(onset).toHaveAttribute('data-drowning-state', 'resurfacing');
      await expect(note).toContainText('depends on John');
      await expect(drowning).toContainText('pull them both deeper');
      await expect(drowning).toContainText('No full recovery');
      await expect(drowning.locator('h3')).toHaveCSS('color', 'rgb(189, 238, 240)');
      await drowning.getByRole('button', { name: 'Disconnect guide' }).click();
      await expect(explanation).not.toContainText('Synchronizer');
      await expect(onset).toHaveAttribute('data-contact', 'hostile');
      await expect(resurface).toHaveCount(0);
      await drowning.getByRole('button', { name: 'Shallow', exact: true }).click();
      await drowning.locator('.reset').click();
      await expect(onset).toHaveAttribute('data-drowning-band', 'deep');
      await expect(onset).toHaveAttribute('data-drowning-state', 'trapped');
      await expect(hostile).toHaveAttribute('aria-hidden', 'false');
      await expect(note).toContainText('violently cold and heavy');
      await expect(call).toBeEnabled();

      await page.goto(base + '&lesson=synchronization');
      const sync = lesson('synchronization');
      if (!pt) await expect(sync.locator('.note')).toContainText(/Correspondence.*teacher.*slipstream/);
      await sync.getByRole('button', { name: 'Out of rhythm' }).click();
      await expect(sync.locator('.note')).toContainText('The rhythms clash');
      await sync.getByRole('button', { name: pt ? 'Inter-relação' : 'Linked' }).click();
      if (!pt) await expect(sync.locator('.note')).toContainText(/Interrelation.*teacher.*both go down/);
      await sync.getByRole('button', { name: 'Sink together' }).click();
      await expect(sync.locator('.meter')).toContainText('Both are sinking');
      await sync.getByRole('button', { name: pt ? 'Convergência' : 'Guided' }).click();
      await expect(sync.locator('[data-sync-stage]')).toHaveAttribute('data-sync-stage', 'convergence');
      if (!pt) await expect(sync.locator('.note')).toContainText(/Convergence.*teacher.*click.*climb/);
      await expect(sync.locator('.folio-glyph img')).toHaveAttribute('src', /apocachynthion-sync-convergence-/);
      await expect(sinkState).toHaveAttribute('data-sinking-state', 'recovered');

      await page.goto(base + '&lesson=shores');
      await expect(lesson('shores').getByRole('heading')).toBeFocused();
    },
  );
}

test('a direct Dive link opens below the rail after fonts settle on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en' + diveRoute + '&lesson=drowning');
  const title = page.locator('#dive-drowning');
  await expect(title).toBeFocused();
  await page.evaluate(async () => { await document.fonts.ready; });
  const rail = (await page.locator('.redactory-rail').boundingBox())!;
  expect((await title.boundingBox())!.y).toBeGreaterThan(rail.y + rail.height);
  await expect(page.locator('.folio-drowning .note .mono')).toBeInViewport();
});

async function drag(page: Page, stage: Locator, from: number, to: number) {
  await stage.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = (await stage.boundingBox())!;
  const x = box.x + box.width * 0.5;
  await page.mouse.move(x, box.y + box.height * from);
  await page.mouse.down();
  await page.mouse.move(x, box.y + box.height * to, { steps: 10 });
  await page.mouse.up();
}

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test('the Dive advances one click at a time and supports dragging at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/?lang=en' + diveRoute);
    await page.getByRole('link', { name: 'Scroll to descend' }).click();
    const bench = page.locator('.folio-entering');
    await expect(bench.getByRole('heading')).toBeFocused();

    const next = bench.locator('button.primary');
    await expect(bench.locator('.solid')).toHaveCSS('opacity', '0');
    await expect(bench.locator('.outline')).toHaveCount(0);
    await next.click();
    await expect(bench.locator('.outline')).toBeVisible();
    await expect(bench.locator('.solid')).toHaveCSS('opacity', '0');
    await next.click();
    await expect(bench.locator('.blueprint')).toBeVisible();
    await expect(bench.locator('.solid')).toHaveCSS('opacity', '0');
    await next.press('Space');
    await expect(bench.locator('.solid')).toHaveCSS('opacity', '1');
    await expect(bench.locator('.meter strong')).toHaveText('Nail raised');
    await next.click();
    await expect(bench.locator('.meter strong')).toHaveText('Nail in the wood');
    await expect(bench.locator('.solid')).toHaveCSS('opacity', '1');
    await next.click();
    await expect(bench.locator('.solid')).toHaveCSS('opacity', '0');
    await expect(bench.locator('.meter strong')).toHaveText('Nail in the wood');
    await expect(bench.locator('.bench-story')).toContainText('The nail stays put');
    await bench.locator('.reset').click();
    await expect(bench.locator('.meter strong')).toHaveText('Nail raised');
    await expect(next).toHaveText('Enter the Dive');
    await expect(bench.locator('.outline')).toHaveCount(0);
    const depth = page.locator('.folio-depth');
    await drag(page, depth.locator('.stage'), 0.26, 0.84);
    await expect(depth.locator('.note .mono')).toHaveText('Temperature');
    await depth.locator('.reset').click();
    await expect(depth.locator('.note .mono')).toHaveText('Thermal diffusion');

    const sink = page.locator('.folio-sinking');
    await drag(page, sink.locator('.stage'), 0.82, 0.15);
    await expect(sink.locator('.note')).toContainText('Still slipping');
    const release = sink.getByRole('button', { name: 'Release the hammer' });
    await release.click();
    await drag(page, sink.locator('.stage'), 0.82, 0.15);
    await expect(sink.locator('.note')).toContainText('Back at the surface');
    await sink.locator('.reset').click();
    await expect(sink.locator('.stage')).toHaveAttribute('data-sinking-state', 'drifting');
    await expect(release).toHaveAttribute('aria-pressed', 'true');

    const sync = page.locator('.folio-synchronization');
    await sync.getByRole('button', { name: 'Linked' }).click();
    await drag(page, sync.locator('.stage'), 0.45, 0.83);
    await expect(sync.locator('.meter')).toContainText('Both are sinking');
    await sync.locator('.reset').click();
    await expect(sync.locator('.stage')).toHaveAttribute('data-sync-stage', 'correspondence');

    const drown = page.locator('.folio-drowning');
    await drag(page, drown.locator('.stage'), 0.54, 0.15);
    await expect(drown.locator('.stage')).toHaveAttribute('data-drowning-state', 'blocked');
    await drown.getByRole('button', { name: 'Call Synchronizer' }).click();
    await drown.getByRole('button', { name: 'Resurface' }).click();
    await expect(drown.locator('.stage')).toHaveAttribute('data-drowning-state', 'resurfacing');
    await expect(drown.locator('h3')).toHaveCSS('color', 'rgb(189, 238, 240)');
    await drown.locator('.reset').click();
    await expect(drown.locator('.stage')).toHaveAttribute('data-contact', 'hostile');
    expect(errors).toEqual([]);
  });
}
