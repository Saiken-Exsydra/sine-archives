import { test, expect } from './browser';
import path from 'node:path';

const review = 'test-results/react-review/';

test('the gallery can jump backwards and forwards without repeating the current character', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/?lang=en#archive-index');
  const gallery = page.locator('.character-exhibit[data-rotating]');
  const entry = gallery.locator('.character-domain a');
  const initial = await entry.getAttribute('href');
  const meter = gallery.locator('.featured-caption .featured-meter');
  const [position, total] = (await meter.innerText()).split('·')[1].split('/').map(Number);
  await page.evaluate(() => { Math.random = () => 0.999999; });
  await page.clock.fastForward(8000);
  await expect.poll(async () => Number((await meter.innerText()).split('·')[1].split('/')[0]))
    .toBe(position === 1 ? total : position - 1);
  await page.evaluate(() => { Math.random = () => 0; });
  await page.clock.fastForward(8000);
  await expect(entry).toHaveAttribute('href', initial!);
});

test('the gallery replaces the name in place and moves it when the record opens', async ({ page }) => {
  await page.goto('/?lang=en#archive-index');
  const entry = page.getByRole('link', { name: 'Characters', exact: true });
  const caption = page.locator('.featured-caption');
  const initial = await entry.getAttribute('href');
  await expect(entry).not.toHaveAttribute('href', initial!, { timeout: 12000 });
  const next = await entry.getAttribute('href');
  expect(await caption.getAttribute('data-identity-travelling')).toBeNull();
  const name = await caption.locator('h3').innerText();
  await entry.click();
  expect(new URL(page.url()).hash).toBe(next);
  const examination = page.locator('.character-caption');
  await expect(examination.locator('h3')).toHaveText(name);
  await expect(examination).toHaveAttribute('data-identity-travelling', '');
});

test('retiring the old ultrawide gallery scene leaves the finished dissolve visually identical', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1080 });
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    const waitForGallery = new Promise<void>(resolve => {
      document.addEventListener('release-gallery', () => resolve(), { once: true });
    });
    HTMLImageElement.prototype.decode = async function () {
      await decode.call(this);
      if (this.matches('.character-artwork + .character-artwork > .scene-art')) await waitForGallery;
    };
  });
  await page.goto('/?lang=en#archive-index');
  const art = page.locator('.character-exhibit .scene-art');
  await expect(art).toHaveCount(2, { timeout: 12_000 });
  const next = await art.last().getAttribute('data-portrait');
  await expect.poll(() => art.last().evaluate((image: HTMLImageElement) =>
    image.complete && image.naturalWidth > 0
  )).toBe(true);
  const incoming = art.last().locator('..');
  await expect(incoming).toHaveCSS('background-color', 'rgb(16, 17, 21)');
  expect(await incoming.evaluate(layer => getComputedStyle(layer, '::before').content)).toBe('none');

  // Hold both scenes at the fade's endpoint and compare the image with and without the old scene.
  const endpoint = await page.addStyleTag({ content: '.character-artwork + .character-artwork { opacity: 1 !important; }' });
  const clip = { x: 0, y: 216, width: 2560, height: 120 };
  const withOutgoing = await page.screenshot({ clip });
  const outgoing = art.first().locator('..');
  await outgoing.evaluate(layer => { layer.style.visibility = 'hidden'; });
  const withoutOutgoing = await page.screenshot({ clip });
  expect(withOutgoing.equals(withoutOutgoing)).toBe(true);

  await outgoing.evaluate(layer => layer.style.removeProperty('visibility'));
  await endpoint.evaluate(style => (style as Element).remove());
  await page.evaluate(() => document.dispatchEvent(new Event('release-gallery')));
  await expect(art).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Characters', exact: true })).toHaveAttribute('href', '#/characters/' + next);
});

test('the threshold follows a changing featured selection and opens the decoded portrait', async ({ page }, info) => {
  const { build } = await import('vite');
  const base = '/featured-fixture/';
  const outDir = info.outputPath('featured');
  const result = await build({
    base, logLevel: 'silent', publicDir: false,
    build: { outDir, cssCodeSplit: false, rollupOptions: { input: path.resolve('tests/fixtures/featured.tsx') } },
  });
  const bundle = Array.isArray(result) ? result[0] : result;
  if (!('output' in bundle)) throw new Error('Expected RollupOutput');
  const output = bundle.output;
  const entryFile = output.find(asset => asset.type === 'chunk' && asset.isEntry)!.fileName;
  const stylesheet = output.find(asset => asset.fileName.endsWith('.css'))!.fileName;
  await page.route('**' + base + '**', route => {
    const asset = new URL(route.request().url()).pathname.slice(base.length);
    if (!asset) return route.fulfill({ contentType: 'text/html', body: `<!doctype html>
      <link rel="stylesheet" href="${stylesheet}"><script type="module" src="${entryFile}"></script>` });
    return route.fulfill({ path: path.resolve(asset.startsWith('media/') ? 'public' : outDir, asset) });
  });
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    let release!: () => void;
    const waitForHisui = new Promise<void>(resolve => { release = resolve; });
    document.addEventListener('release-hisui', release);
    HTMLImageElement.prototype.decode = async function () {
      await decode.call(this);
      if (this.currentSrc.includes('hisui-kirasagi-hero')) await waitForHisui;
    };
  });
  await page.goto(base + '?lang=en#archive-index');
  const select = (id: string) => page.evaluate(feature => {
    window.dispatchEvent(new CustomEvent('fixture:feature', { detail: feature }));
  }, id);
  const art = page.locator('.character-exhibit .scene-art');
  const featured = page.locator('.featured-caption');
  const examination = page.locator('.character-caption');
  const entry = page.getByRole('link', { name: 'Characters', exact: true });
  const back = page.getByRole('link', { name: 'Grand Index' });

  await expect(entry).toHaveAttribute('href', '#/characters/lenore-engelmeyer');
  await select('hisui-kirasagi');
  await expect(art).toHaveCount(2);
  await expect(featured.locator('h3')).toHaveText('Le’nore Voren Engelmeyer');
  await expect(featured).not.toHaveAttribute('data-identity-travelling', '');
  await entry.click();
  await expect(page).toHaveURL(/lenore-engelmeyer$/);
  await expect(examination).toHaveAttribute('data-identity-travelling', '');
  await page.evaluate(() => document.dispatchEvent(new Event('release-hisui')));
  await expect(art).toHaveCount(1);

  await back.click();
  await expect(featured.locator('h3')).toHaveText('Hisui Kirasagi');
  await expect(art).toHaveCount(1);
  await expect(art).toHaveAttribute('src', /hisui-kirasagi-hero/);
  await expect(entry).toHaveAttribute('href', '#/characters/hisui-kirasagi');
  const original = await art.elementHandle();
  await entry.click();
  await expect(page).toHaveURL(/hisui-kirasagi$/);
  await expect(examination).toHaveAttribute('data-identity-travelling', '');
  expect(await art.evaluate((image, previous) => image === previous, original)).toBe(true);
  await back.click();
  await expect(featured).toHaveAttribute('data-identity-travelling', '');
  await expect(featured.locator('h3')).toHaveText('Hisui Kirasagi');
  expect(await art.evaluate((image, previous) => image === previous, original)).toBe(true);
});

test('the featured name and artwork stay continuous across the threshold', async ({ page }) => {
  await page.setViewportSize({ width: 2400, height: 960 });
  await page.goto('/?lang=en#archive-index');
  await page.evaluate(() => document.fonts.ready);
  const exhibit = page.locator('.character-exhibit');
  const art = exhibit.locator('.scene-art');
  await art.evaluate((element: HTMLImageElement) => element.decode());
  await expect.poll(() => art.evaluate(el => el.getBoundingClientRect().top)).toBe(0);
  const original = await art.elementHandle();
  const initialCrop = await art.evaluate(el => getComputedStyle(el).objectPosition);
  const initialBox = await art.boundingBox();
  const entry = page.getByRole('link', { name: 'Characters', exact: true });
  const back = page.getByRole('link', { name: 'Grand Index' });
  const featured = exhibit.locator('.featured-caption');
  const examination = exhibit.locator('.character-caption');
  const firstWord = (caption: typeof featured) => caption.locator('h3 span').first();
  const start = (await firstWord(featured).boundingBox())!;
  const trigger = page.getByRole('button', { name: 'Characters', exact: true });
  await expect(trigger).toHaveCount(0);
  await entry.focus();
  await page.keyboard.press('Enter');
  const entrance = await trigger.evaluate(button => {
    const travel = button.getAnimations().find(animation =>
      animation instanceof CSSTransition && animation.transitionProperty === 'translate')!;
    const timing = travel.effect!.getComputedTiming();
    const delay = Number(timing.delay ?? 0);
    const duration = Number(timing.duration ?? 0);
    const elapsed = travel.currentTime;
    const topAt = (time: number) => {
      travel.currentTime = time;
      return button.getBoundingClientRect().top;
    };
    const start = topAt(0);
    const middle = topAt(delay + duration / 3);
    const end = topAt(delay + duration - 1);
    travel.currentTime = elapsed;
    return { start, middle, end, floor: button.closest('.character-exhibit')!.getBoundingClientRect().bottom };
  });
  expect(entrance.start).toBeGreaterThanOrEqual(entrance.floor - 1);
  expect(entrance.middle).toBeLessThan(entrance.floor - 24);
  expect(entrance.middle).toBeGreaterThan(entrance.end + 8);
  await expect(examination).toHaveAttribute('data-identity-travelling', '');
  await expect(examination.locator('h3[aria-level="1"]')).toBeFocused();
  await expect(exhibit.locator('.character-domain')).toHaveAttribute('inert', '');
  await page.waitForFunction(() => {
    const word = document.querySelector('.character-caption h3 span');
    return Number(word?.getAnimations()[0]?.currentTime) > 115;
  });
  const crossing = (await firstWord(examination).boundingBox())!;
  await page.screenshot({ path: review + 'threshold-open.png' });
  await expect(examination).not.toHaveAttribute('data-identity-travelling', '');
  const end = (await firstWord(examination).boundingBox())!;
  expect(crossing.x).toBeGreaterThan(start.x);
  expect(crossing.x).toBeLessThan(end.x);
  expect(crossing.y).toBeGreaterThan(end.y);
  expect(crossing.y).toBeLessThan(start.y);
  expect(await art.evaluate((el, node) => el === node, original)).toBe(true);
  expect(await art.boundingBox()).toEqual(initialBox);
  await expect(art).toHaveCSS('object-position', initialCrop);

  await back.click();
  await expect(featured).toHaveAttribute('data-identity-travelling', '');
  await expect(featured).toHaveCSS('overflow-y', 'visible');
  await expect(page.locator('#archive-index')).toBeFocused();
  await expect(examination).toHaveAttribute('inert', '');
  await page.waitForFunction(() => {
    const word = document.querySelector('.featured-caption h3 span');
    return Number(word?.getAnimations()[0]?.currentTime) > 115;
  });
  await page.screenshot({ path: review + 'threshold-return.png' });
  expect(await art.boundingBox()).toEqual(initialBox);
  await page.goBack();
  await expect(examination).toHaveAttribute('data-identity-travelling', '');
  await page.goForward();
  await expect(exhibit).toHaveAttribute('data-expanded', 'false');
  await expect(featured).not.toHaveAttribute('data-identity-travelling', '');
  await expect(entry).toBeVisible();
  expect((await firstWord(featured).boundingBox())?.x).toBeCloseTo(start.x);
  expect(await art.evaluate((el, node) => el === node, original)).toBe(true);
});

test('a returning visitor sees the previous subject until the featured hero is decoded', async ({ page }) => {
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    let release!: () => void;
    const waitForFeatured = new Promise<void>(resolve => { release = resolve; });
    document.addEventListener('release-featured', release);
    HTMLImageElement.prototype.decode = async function () {
      await decode.call(this);
      if (this.currentSrc.includes('lenore-engelmeyer-hero')) await waitForFeatured;
    };
  });
  await page.goto('/#/characters/hisui-kirasagi');
  await page.getByRole('link', { name: 'Grand Index' }).click();
  const exhibit = page.locator('.character-exhibit');
  await expect(exhibit).toHaveAttribute('data-featured-pending', 'true');
  await expect(exhibit.locator('.character-identity h3')).toHaveText('Hisui Kirasagi');
  await expect(exhibit.locator('.character-identity h3')).toHaveCSS('opacity', '1');
  await expect(exhibit.locator('.featured-identity h3')).toHaveCSS('opacity', '0');
  await expect(exhibit.locator('.scene-art').first().locator('..')).toHaveCSS('opacity', '1');
  await page.evaluate(() => document.dispatchEvent(new Event('release-featured')));
  await expect(exhibit).toHaveAttribute('data-featured-handoff', 'true');
  await page.screenshot({ path: review + 'threshold-featured-handoff.png' });
  await expect(exhibit.locator('.scene-art')).toHaveCount(1);
  await expect(exhibit.locator('.scene-art')).toHaveAttribute('src', /lenore-engelmeyer-hero/);
  await expect(page.getByRole('heading', { name: 'Le’nore Voren Engelmeyer' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hisui Kirasagi' })).toHaveCount(0);
});

test('Portuguese phone routes settle immediately in reduced motion and on direct visits', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?lang=pt-br#/characters/lenore-engelmeyer');
  await expect(page.locator('.character-caption')).not.toHaveAttribute('data-identity-travelling', '');
  await expect(page.getByRole('tabpanel')).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('link', { name: 'Grande índice' }).click();
  await expect(page.locator('.featured-caption')).not.toHaveAttribute('data-identity-travelling', '');
  await expect(page.locator('.character-exhibit')).toHaveAttribute('data-expanded', 'false');
  await page.getByRole('link', { name: 'Personagens', exact: true }).click();
  await expect(page.locator('.character-caption')).not.toHaveAttribute('data-identity-travelling', '');
  const trigger = page.getByRole('button', { name: 'Personagens', exact: true });
  await expect(trigger).toHaveCSS('opacity', '1');
  await expect(trigger).toHaveCSS('translate', 'none');
  await page.screenshot({ path: review + 'threshold-phone-reduced.png' });
  await page.setViewportSize({ width: 320, height: 680 });
  const back = (await page.getByRole('link', { name: 'Grande índice' }).boundingBox())!;
  const tools = (await page.locator('.examination-tools .masthead-controls').boundingBox())!;
  expect(back.x + back.width).toBeLessThan(tools.x);
});
