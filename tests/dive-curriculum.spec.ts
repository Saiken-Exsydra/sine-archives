import type { Locator } from '@playwright/test';
import { test, expect } from './browser';
import { diveLessonIds } from '../src/apocachynthion/dive/curriculum';

const diveRoute = '#/systems/redactory?section=dive';

for (const [locale, width, height, surface, stage, climbLabel, attemptLabel] of [
  ['en', 390, 844, 'Surface', 'Illustration stage', /Hold or drag up to climb/, /Attempt ascent/],
  ['pt-br', 320, 568, 'Superfície', 'Etapa da ilustração', /Segure ou arraste para subir/, /Tentar subir/],
] as const) {
  test('the complete Dive lesson is addressable and readable with reduced motion in ' + locale, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const base = '/?lang=' + locale + diveRoute;
    await page.goto(base);
    const dive = page.locator('[data-academy-dive]');
    const room = page.locator('.academy-room');
    const lesson = (id: string) => dive.locator('[data-dive-lesson="' + id + '"]');
    await expect(lesson('redactory')).toBeVisible();
    const pt = locale === 'pt-br';
    const techTrigger = lesson('anchor-line').getByRole('button', { name: pt ? /Nota técnica/i : /Technical Note/i });
    await expect(techTrigger).toHaveAttribute('aria-expanded', 'false');
    await techTrigger.click();
    await expect(techTrigger).toHaveAttribute('aria-expanded', 'true');
    await expect(lesson('anchor-line').locator('.dive-tech-drawer')).toContainText(pt ? 'tensão no ferro' : 'Ferrous Tension');
    await techTrigger.click();
    await expect(techTrigger).toHaveAttribute('aria-expanded', 'false');
    const log = await dive.locator('[data-dive-lesson]').evaluateAll(sections => sections.map(el => el.getAttribute('data-dive-lesson')));
    expect(log).toEqual([...diveLessonIds]);
    expect(await room.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await expect(dive.locator('.dive-sequence--scroll')).toHaveCount(0);

    for (const [address, target] of [
      ...diveLessonIds.map(id => [id, id]), ['page', 'entering'], ['anchor-depth', 'depth'],
      ['instancing', 'release'], ['reconfiguration', 'release'], ['overreach', 'limits'],
      ['reading', 'shores'], ['unknown', 'shores'],
    ]) {
      await page.goto(base + '&lesson=' + address);
      await expect(lesson(target).getByRole('heading').first()).toBeFocused();
    }

    await page.goto(base + '&lesson=depth');
    const depthSection = lesson('depth');
    const depthFigure = depthSection.locator('.dive-depth-figure');
    const slider = depthSection.getByRole('slider');
    await expect(slider).toHaveAttribute('aria-valuetext', 'Shallow Dive');
    await expect(depthFigure).toHaveAttribute('data-depth-tone', 'shallow');
    await expect(dive).toHaveAttribute('data-dive-tone', 'shallow');
    await depthSection.getByRole('button', { name: /Deep Dive/ }).click();
    await expect(slider).toHaveAttribute('aria-valuetext', 'Deep Dive');
    await expect(depthFigure).toHaveAttribute('data-depth-tone', 'deep');
    await expect(dive).toHaveAttribute('data-dive-tone', 'deep');
    await slider.press('End');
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
    const workbench = dive.locator('.dive-workbench');
    const hammer = workbench.locator('[data-workbench-hammer]');
    const nail = workbench.locator('.hammer-nail');
    await expect(hammer).toHaveCSS('opacity', '1');
    const seated = await nail.evaluate(el => getComputedStyle(el).transform);
    await workbench.getByRole('combobox', { name: stage }).selectOption('1');
    await expect(hammer).toHaveCSS('opacity', '0');
    await expect(nail).toHaveCSS('transform', seated);

    await page.goto(base + '&lesson=limits');
    const sinkingStudy = dive.locator('.dive-sinking-study');
    await expect(sinkingStudy).toHaveAttribute('data-sinking-state', 'drifting');
    await expect(sinkingStudy).toHaveAttribute('data-sync-stage', 'correspondence');
    await sinkingStudy.getByRole('button', { name: pt ? /Convergência/ : /Convergence/ }).click();
    await expect(sinkingStudy).toHaveAttribute('data-sync-stage', 'convergence');
    await expect(sinkingStudy.locator('.sync-notation-readout')).toContainText(pt ? 'eixo de contato' : 'contact axis');
    await sinkingStudy.getByRole('button', { name: climbLabel }).click();
    await expect(sinkingStudy).toHaveAttribute('data-sinking-state', 'recovered');

    await page.goto(base + '&lesson=drowning');
    const drowningStudy = dive.locator('.dive-drowning-study');
    await expect(drowningStudy).toHaveAttribute('data-drowning-band', 'deep');
    await expect(drowningStudy).toHaveAttribute('data-drowning-state', 'trapped');
    await drowningStudy.getByRole('button', { name: 'SHALLOW' }).click();
    await expect(drowningStudy).toHaveAttribute('data-drowning-band', 'shallow');
    await drowningStudy.getByRole('button', { name: 'DEEP' }).click();
    await expect(drowningStudy).toHaveAttribute('data-drowning-band', 'deep');
    await drowningStudy.getByRole('button', { name: attemptLabel }).click();
    await expect(drowningStudy).toHaveAttribute('data-drowning-state', 'blocked');

    await page.goto(base + '&lesson=shores');
    await expect(lesson('shores').getByRole('heading')).toBeFocused();
  });
}

async function showBeat(beat: Locator, withinBeat: number, readingLine: number) {
  await beat.evaluate((element, { withinBeat, readingLine }) => {
    const scroller = element.closest<HTMLElement>('.academy-room')!;
    const bounds = element.getBoundingClientRect();
    scroller.scrollTop += bounds.top - scroller.getBoundingClientRect().top
      - scroller.clientHeight * readingLine + bounds.height * withinBeat;
  }, { withinBeat, readingLine });
}

for (const [width, height, line] of [[1440, 900, .49], [390, 844, .72]]) {
  test('native scroll advances and reverses the workbench illustrations at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/?lang=en' + diveRoute + '&lesson=routing');
    const manifestation = page.locator('.dive-manifestation');
    const stages = manifestation.locator('.dive-beats li');
    const current = manifestation.locator('[data-sequence-stage]');
    await expect(stages).toHaveCount(5);
    for (const index of [4, 2, 0, 4]) {
      await showBeat(stages.nth(index), .72, line);
      await expect(current).toHaveAttribute('data-sequence-stage', String(index));
      await expect(manifestation.getByRole('img')).toBeInViewport({ ratio: .98 });
      const solid = manifestation.locator('.hammer-metal').locator('..');
      await expect(solid).toHaveCSS('opacity', index === 4 ? '1' : '0');
    }

    const workbench = page.locator('.dive-workbench');
    const hammer = workbench.locator('[data-workbench-hammer]');
    const nail = workbench.locator('.hammer-nail');
    const strike = workbench.locator('[data-dive-lesson=strike]');
    const release = workbench.locator('[data-dive-lesson=release]');
    await showBeat(strike, .08, line);
    await expect(nail).toHaveCSS('transform', 'none');
    await showBeat(strike, .75, line);
    await expect(nail).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 57)');
    await expect(hammer).toHaveCSS('opacity', '1');
    await showBeat(release, .75, line);
    await expect(hammer).toHaveCSS('opacity', '0');
    await expect(nail).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 57)');
    await showBeat(strike, .08, line);
    await expect(hammer).toHaveCSS('opacity', '1');
    await expect(nail).toHaveCSS('transform', 'none');
    expect(errors).toEqual([]);
  });
}
