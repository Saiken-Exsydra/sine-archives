import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { localUrl, runningCheckout } from './local-server.mjs';

// Compare the same resting route and local delivery environment across phases.
if (!await runningCheckout(process.cwd())) throw new Error('Start this checkout on port 5174.');
const label = process.argv[2] ?? 'latest';
const pageKind = process.argv[3] ?? 'systems';
const routes = {
  systems: '?lang=en#/systems',
  nacre: 'studies/infinite-index/?study=nacre&lang=en',
  'nacre-still': 'studies/infinite-index/?study=nacre&lang=en&still=1',
};
if (!Object.hasOwn(routes, pageKind)) throw new Error('Choose systems, nacre, or nacre-still.');
if (!/^[a-z0-9-]+$/.test(label)) throw new Error('Use a lowercase run name with letters, numbers or hyphens.');
const output = join('test-results', 'infinite-index', label);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
const playbackChecks = [];
async function measurePlayback(page, name) {
  const observed = await page.evaluate(async () => {
    const tracks = () => [...document.querySelectorAll('.nacre-track')].flatMap(el => el.getAnimations());
    const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
    const pause = document.querySelector('.nacre-switch');
    const started = performance.now();
    pause.click();
    await nextFrame();
    await nextFrame();
    const pauseTwoFramesMs = performance.now() - started;
    if (!tracks().every(animation => animation.playState === 'paused')) throw Error('Pause failed');
    pause.click();
    await nextFrame();
    // Exercise the visibility listener in isolated headless Chromium.
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    try {
      document.dispatchEvent(new Event('visibilitychange'));
      await nextFrame();
      await nextFrame();
      const before = tracks().map(animation => animation.currentTime);
      await new Promise(resolve => setTimeout(resolve, 600));
      const after = tracks().map(animation => animation.currentTime);
      if (!['.nacre-starlight', '.nacre-signal', '.nacre-inner', '.nacre-outer'].every(selector =>
        document.querySelector(selector)?.getAnimations().length) || after.length !== before.length) {
        throw Error('Missing ambient tracks');
      }
      return { pauseTwoFramesMs, hiddenClockDeltaMs: Math.max(...after.map((time,i) => Math.abs(time-before[i]))) };
    } finally {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }
  });
  if (observed.hiddenClockDeltaMs > 1) throw Error('Hidden motion advanced');
  playbackChecks.push({ name, ...observed });
}
try {
  for (const [name, width, height, deviceScaleFactor] of [
    ['desktop', 1440, 900, 1], ['phone', 390, 844, 2],
  ]) {
    for (let run = 1; run <= 3; run++) {
      const context = await browser.newContext({
        viewport: { width, height }, deviceScaleFactor, reducedMotion: 'no-preference',
        hasTouch: name === 'phone', isMobile: name === 'phone',
      });
      try {
        const page = await context.newPage();
        const session = await context.newCDPSession(page);
        await session.send('Performance.enable');
        await page.goto(localUrl + routes[pageKind]);
        await page.locator('main h1').first().waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);
        const readTaskTime = async () => (await session.send('Performance.getMetrics'))
          .metrics.find(metric => metric.name === 'TaskDuration').value;
        const startTasks = await readTaskTime();
        const timings = await page.evaluate(() => new Promise(resolve => {
          const gaps = [];
          let start, last;
          function sample(now) {
            if (last !== undefined) gaps.push(now - last);
            start ??= now;
            last = now;
            if (now - start < 3000) return requestAnimationFrame(sample);
            gaps.sort((a, b) => a - b);
            const navigation = performance.getEntriesByType('navigation')[0];
            resolve({
              loadMs: navigation.loadEventEnd, samples: gaps.length,
              frameP95Ms: gaps[Math.ceil(gaps.length * .95) - 1],
              gapsOver33Ms: gaps.filter(ms => ms > 33.4).length,
              sampleMs: now - start,
            });
          }
          requestAnimationFrame(sample);
        }));
        results.push({ name, run, width, height, deviceScaleFactor, ...timings,
          taskMs: (await readTaskTime() - startTasks) * 1000 });
        if (run === 1) await page.screenshot({ path: join(output, name + '.png'), scale: 'css' });
        if (run === 1 && pageKind === 'nacre') await measurePlayback(page, name);
      } finally {
        await context.close();
      }
    }
  }
  const report = { pageKind, browser: browser.version(), node: process.version, results, playbackChecks };
  await writeFile(join(output, 'measurements.json'), JSON.stringify(report, null, 2));
  console.table(results);
} finally {
  await browser.close();
}
