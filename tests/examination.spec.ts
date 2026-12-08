import { expect, test } from './browser';
import { build } from 'vite';
import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Sample the actual boxes, including the panel's top border and visible text blocks.
function territoryGeometry(caption: Element) {
  const live = '.examination-content:not([inert])';
  const elements = caption.querySelectorAll([
    'h1', 'h3', '.character-rank', '.examination-reading', live,
    ...['.overview-particulars > .personal-particulars > div:first-child dt', '.archival-insignia', '.examination-passage h4',
      '.examination-passage p'].map(selector => live + ' ' + selector),
  ].join(','));
  const box = caption.getBoundingClientRect();
  return { left: box.left, right: box.right,
    error: Math.max(...Array.from(elements, el => Math.abs(el.getBoundingClientRect().left - box.left))) };
}

const viewports = [[1440, 900], [2400, 900], [390, 844]];

test('ultrawide examination keeps a height-sized hero and a bounded, keyboard-accessible reading surface', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/?lang=en#/characters/alithia-wonderwall');
  const hero = page.locator('.character-exhibit .scene-art');
  const caption = page.locator('.character-caption');
  await expect(hero).toHaveCSS('object-fit', 'cover');
  await hero.evaluate((image: HTMLImageElement) => image.decode());
  const original = await hero.elementHandle();

  for (const [width, height] of [[2560, 1080], [5120, 1440]]) {
    await page.setViewportSize({ width, height });
    await expect(hero).toHaveCSS('object-fit', 'contain');
    await expect(hero).toHaveCSS('mask-repeat', 'no-repeat');
    const image = await hero.evaluate(async (element: HTMLImageElement) => {
      await element.decode();
      const style = getComputedStyle(element);
      return {
        height: element.clientHeight,
        width: element.clientWidth,
        fullHeightWidth: element.clientHeight * element.naturalWidth / element.naturalHeight,
        maskWidth: parseFloat(style.maskSize),
        maskPosition: style.maskPosition,
        focalPoint: style.objectPosition,
      };
    });
    expect(image.height).toBe(height);
    expect(image.width).toBeGreaterThanOrEqual(image.fullHeightWidth);
    expect(image.width).toBeLessThan(image.fullHeightWidth * 1.1);
    expect(Math.abs(image.maskWidth - image.fullHeightWidth)).toBeLessThan(2);
    expect(image.maskPosition).toBe(image.focalPoint);
    const bounds = (await caption.boundingBox())!;
    expect(bounds.width).toBeLessThan(800);
    if (width === 5120) expect(width - bounds.x - bounds.width).toBeGreaterThan(850);
  }
  expect(await hero.evaluate((element, initial) => element === initial, original)).toBe(true);

  await page.setViewportSize({ width: 1366, height: 350 });
  const overview = page.getByRole('tab', { name: 'Overview' });
  const relations = page.getByRole('tab', { name: 'Relations' });
  await overview.focus();
  await page.keyboard.press('End');
  await expect(relations).toHaveAttribute('aria-selected', 'true');
  await expect(relations).toBeFocused();
  await expect(relations).toBeInViewport();
  const reader = page.getByRole('tabpanel');
  await reader.focus();
  await page.keyboard.press('End');
  await expect.poll(() => reader.evaluate(element => {
    const scroll = element.closest('.character-caption[data-scroll-all]') ?? element;
    return scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop;
  })).toBeLessThanOrEqual(1);

  const dossier = page.getByRole('link', { name: 'Complete Dossier' });
  await dossier.click();
  const close = page.getByRole('link', { name: 'Close Dossier' });
  await expect(close).toBeFocused();
  await expect(page.locator('.dossier-scroll article')).toBeVisible();
  await close.press('Enter');
  await expect(relations).toHaveAttribute('aria-selected', 'true');
  await expect(dossier).toBeFocused();

  const registry = page.getByRole('button', { name: 'Characters', exact: true });
  await registry.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(registry).toBeFocused();
});

test('six standard facts precede optional personal details and independent capabilities', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [locale, viewport, labels, extra, control] of [
    ['en', { width: 1440, height: 900 },
      ['Age in IY 1568', 'Born', 'Birthplace', 'Height', 'Residence', 'Nationality'],
      ['Apparent age', 'Occupation', 'Birth name'], 'More details'],
    ['pt-br', { width: 390, height: 844 },
      ['Idade no AI 1568', 'Nascimento', 'Naturalidade', 'Altura', 'Residência', 'Nacionalidade'],
      ['Idade aparente', 'Ocupação', 'Nome de nascimento'], 'Mais detalhes'],
  ] as const) {
    await page.setViewportSize(viewport);
    await page.goto('/?lang=' + locale + '#/characters/alithia-wonderwall');
    const panel = page.getByRole('tabpanel');
    const standard = panel.locator('.overview-particulars > .personal-particulars dt');
    const details = panel.locator('.overview-details');
    const toggle = details.locator('summary');
    const additional = details.locator('dl');
    const capabilities = panel.getByRole('list', { name: 'Redactory' });
    await expect(standard).toHaveText([...labels]);
    await expect(toggle).toHaveText(control);
    await expect(additional).toBeHidden();
    await expect(capabilities).toBeVisible();

    await toggle.press('Enter');
    await expect(toggle).toBeFocused();
    await expect(additional).toBeVisible();
    await expect(additional.locator('dt')).toHaveText([...extra]);
    const capabilityList = await capabilities.elementHandle();
    expect(await details.evaluate((el, list) =>
      Boolean(list && (el.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING)), capabilityList)).toBe(true);
    await toggle.press('Space');
    await expect(additional).toBeHidden();
    await expect(standard).toHaveText([...labels]);
  }

  await page.goto('/?lang=en#/characters/emmanuel-wonderwall');
  await expect(page.getByRole('tabpanel').locator('.personal-particulars dt')).toHaveCount(6);
  await expect(page.locator('.overview-details')).toHaveCount(0);
  await expect(page.getByRole('list', { name: 'Redactory' })).toBeVisible();
});

test('standard Overview fields share columns as the reading panel resizes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/characters/emmanuel-wonderwall');
  const facts = page.locator('.overview-particulars > .personal-particulars');
  await expect(facts.locator('dt')).toHaveText(['Age in IY 1568', 'Born', 'Birthplace', 'Height', 'Residence', 'Nationality']);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, columns] of [[2400, 3], [1440, 3], [820, 2], [390, 2], [260, 1]]) {
    await page.setViewportSize({ width, height: 900 });
    const cells = await facts.locator(':scope > div').evaluateAll(elements => elements.map(element => {
      const { x, y, width } = element.getBoundingClientRect();
      const value = element.querySelector('dd')!;
      return { x, y, width, overflow: value.scrollWidth - value.clientWidth };
    }));
    const firstRow = cells.slice(0, columns);
    expect(new Set(cells.map(cell => cell.x)).size).toBe(columns);
    for (const [index, cell] of cells.entries()) {
      const track = firstRow[index % columns];
      expect(cell.x).toBeCloseTo(track.x, 1);
      expect(cell.width).toBeCloseTo(track.width, 1);
      expect(cell.y).toBeCloseTo(cells[index - index % columns].y, 1);
      expect(cell.overflow).toBeLessThanOrEqual(1);
    }
  }
});

test('classification groups follow the Overview columns as their fields and panel width change', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/characters/lenore-engelmeyer');
  const panel = page.getByRole('tabpanel');
  const standard = panel.locator('.overview-particulars > .personal-particulars > div');
  const redactory = panel.getByRole('list', { name: 'Redactory' }).locator('li');
  const bloom = panel.getByRole('list', { name: 'Bloom' }).locator('li');
  await expect(redactory).toHaveCount(6);
  await expect(bloom).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, columns] of [[1440, 3], [820, 2], [390, 2], [260, 1]]) {
    await page.setViewportSize({ width, height: 900 });
    const tracks = await standard.evaluateAll((cells, count) => cells.slice(0, count).map(cell => {
      const {left, right} = cell.getBoundingClientRect();
      return {left, right};
    }), columns);
    for (const group of [redactory, bloom]) {
      const cells = await group.evaluateAll(items => items.map(item => {
        const {left, right} = item.getBoundingClientRect();
        return {left, right, overflow: item.scrollWidth - item.clientWidth};
      }));
      for (const [index, cell] of cells.entries()) {
        expect(cell.left).toBeCloseTo(tracks[index % columns].left, 1);
        expect(cell.overflow).toBeLessThanOrEqual(1);
      }
      expect(cells.at(-1)!.right).toBeCloseTo(tracks.at(-1)!.right, 1);
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?lang=en#/characters/rouxinol-kaise');
  const anchors = panel.locator('.anchor-inscriptions > .archival-insignia');
  await expect(anchors).toHaveCount(2);
  await expect(anchors.first().locator('strong')).toHaveText(['Mirror', 'Deep Anchor', 'Stylus', 'Confirmed']);
  await expect(anchors.last().locator('strong')).toHaveText(['Threshold', 'Abyssal review pending', 'Quill', 'Confirmed']);
  const first = (await anchors.first().boundingBox())!;
  const last = (await anchors.last().boundingBox())!;
  expect(last.x).toBeCloseTo(first.x, 1);
  expect(last.width).toBeCloseTo(first.width, 1);
  expect(last.y).toBeGreaterThan(first.y + first.height);
});

test('disclosures reveal one stationary Pearl Spectrum across portraits and input modes', async ({ page }) => {
  const pearl = 'rgb(248, 247, 244)';
  const aqua = 'rgb(189, 238, 240)';
  const spectrum = /rgb\(248, 247, 244\).*rgb\(245, 233, 208\).*rgb\(205, 210, 222\).*rgb\(189, 238, 240\).*rgb\(226, 203, 239\)/;
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [id, name] of [['lenore-engelmeyer', 'Engelmeyer'], ['eclesia-wonderwall', 'Wonderwall']]) {
    await page.goto('/?lang=en#/characters/' + id);
    await page.mouse.move(0, 0);
    const heading = page.locator('.character-caption h3');
    await expect(heading).toContainText(name);
    const capability = page.locator('.examination-content:not([inert]) .archival-insignia summary').filter({ hasText: 'Redactory' });
    const edge = () => capability.evaluate(el => getComputedStyle(el, '::before').clipPath);
    await expect(heading).toHaveCSS('color', pearl);
    await expect(capability.locator('strong')).toHaveCSS('color', pearl);
    await expect.poll(edge).toBe('inset(0px 100% 0px 0px)');
    // Layout coordinates exclude the independent entrance travel of the reading panel.
    const layout = () => capability.evaluate((el: HTMLElement) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]);
    const restingLayout = await layout();
    await capability.hover();
    await expect.poll(edge).toBe('inset(0px 0% 0px 0px)');
    const reflection = await capability.evaluate(el => getComputedStyle(el, '::before').backgroundImage);
    expect(reflection).toMatch(spectrum);
    expect(await layout()).toEqual(restingLayout);
    await expect(capability.locator('strong')).toHaveCSS('color', pearl);
    await page.mouse.move(0, 0);
    await expect.poll(edge).toBe('inset(0px 100% 0px 0px)');
    await capability.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(capability).toBeFocused();
    await expect(capability).toHaveCSS('outline-color', aqua);
    await expect(capability).toHaveCSS('outline-style', 'solid');
    await expect.poll(edge).toBe('inset(0px 0% 0px 0px)');
    await page.keyboard.press('Enter');
    await expect(capability.locator('..')).toHaveAttribute('open', '');
    expect(await capability.evaluate(el => getComputedStyle(el, '::after').content)).toBe('"−"');
    await expect(capability.locator('strong')).toHaveCSS('color', pearl);
  }
});

test.describe('touch and keyboard reflection', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('a tap releases the optical edge and keyboard selection retains its focus cue', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=pt-br#/characters/eclesia-wonderwall');
    const disclosure = page.locator('.archival-insignia summary').first();
    await disclosure.tap();
    await expect(disclosure.locator('..')).toHaveAttribute('open', '');
    await expect.poll(() => disclosure.evaluate(el => getComputedStyle(el, '::before').clipPath))
      .toBe('inset(0px 100% 0px 0px)');
    await disclosure.tap();
    await expect(disclosure.locator('..')).not.toHaveAttribute('open');
    await page.getByRole('tab', { name: 'Biografia' }).tap();
    await page.keyboard.press('ArrowRight');
    const selected = page.getByRole('tab', { name: 'Habilidades' });
    await expect(selected).toHaveAttribute('aria-selected', 'true');
    await expect(selected).toBeFocused();
    await expect(selected).toHaveCSS('outline-style', 'solid');
    expect(await selected.evaluate(el => getComputedStyle(el, '::before').transitionDuration)).toBe('0s');
    await page.emulateMedia({ forcedColors: 'active' });
    const ink = await page.locator('.character-return .pearl-text').evaluate(el => {
      const style = getComputedStyle(el);
      return { fill: style.webkitTextFillColor, color: style.color };
    });
    expect(ink.fill).toBe(ink.color);
  });
});

for (const { width, height, locale } of viewports.flatMap(([width, height]) =>
  ['en', 'pt-br'].map(locale => ({ width, height, locale })))) {
  test(`both individuals retain their environment through examination at ${width}px in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const id of ['lenore-engelmeyer', 'hisui-kirasagi']) {
      const hisui = id === 'hisui-kirasagi';
      const affiliation = hisui ? ['Household service', 'Serviço doméstico'] : ['OfficeEngelmeyer Seat', 'CargoEngelmeyer Seat'];
      await page.goto('/?lang=' + locale + '#/characters/' + id);
      const hero = page.locator('.character-exhibit .scene-art');
      await expect(page.locator('.character-caption h3')).toContainText(hisui ? 'Hisui' : 'Engelmeyer');
      await expect(hero).toHaveCount(1);
      await hero.evaluate((image: HTMLImageElement) => image.decode());
      const original = await hero.elementHandle();
      const caption = page.locator('.character-exhibit .character-caption');
      const overview = await caption.evaluate(territoryGeometry);
      const name = await caption.locator('h3').elementHandle();
      const bounds = await hero.boundingBox();
      const source = await hero.evaluate((image: HTMLImageElement) => image.currentSrc);
      const affiliationPanel = page.locator('.affiliation-insignia:visible');
      await expect(affiliationPanel).toContainText(affiliation[locale === 'en' ? 0 : 1]);
      const quill = affiliationPanel.locator('img');
      if (hisui) {
        await expect(quill).toHaveCount(0);
      } else {
        await expect(quill).toBeVisible();
        await expect(quill).toHaveAttribute('src', /\/house-engelmeyer-quill-[^/]+\.svg$/);
        await quill.evaluate((image: HTMLImageElement) => image.decode());
      }
      const tabs = page.getByRole('tab');
      await tabs.first().focus();
      for (const key of ['ArrowDown', 'ArrowDown', 'End', 'Home']) await page.keyboard.press(key);
      await expect(tabs.first()).toBeFocused();
      await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
      const summary = page.locator('.examination-content:not([inert]) .archival-insignia summary').first();
      await summary.press('Enter');
      await expect(page.locator('details[open] a')).toHaveAttribute('href', '#/systems/' + (hisui ? 'bloom' : 'redactory'));
      await page.keyboard.press('Space');
      for (const [index, section] of ['overview', 'biography', 'abilities', 'relations'].entries()) {
        await tabs.nth(index).click();
        await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
        await expect(page.locator('.examination-content')).toHaveCount(1);
        await expect(page.locator('.examination-content')).toHaveCSS('opacity', '1');
        await page.mouse.move(0, 0);
        await page.evaluate(() => document.fonts.ready);
        await caption.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
        const geometry = await caption.evaluate(territoryGeometry);
        expect(geometry.error).toBeLessThanOrEqual(0.5);
        expect(Math.abs(geometry.right - overview.right)).toBeLessThanOrEqual(0.5);
        if (width > 700 && index > 0) expect(geometry.left).toBeLessThan(overview.left - 1);
        else expect(Math.abs(geometry.left - overview.left)).toBeLessThanOrEqual(0.5);
        expect(await caption.locator('h3').evaluate((el, initial) => el === initial, name)).toBe(true);
        await page.screenshot({path: `test-results/phase-v/${locale}/${id}-${width}-${section}.png`});
        expect(await hero.evaluate((el, prev) => el === prev, original)).toBe(true);
        expect(await hero.boundingBox()).toEqual(bounds);
        expect(await hero.evaluate((image: HTMLImageElement) => image.currentSrc)).toBe(source);
        expect(await page.getByRole('tabpanel').evaluate(el => el.clientHeight)).toBeGreaterThan(60);
      }
      await page.goBack();
      await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
      if (hisui) await expect(page.locator('.archival-insignia')).not.toContainText(/Anchor|Âncora/i);
    }
  });
}

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the common edge survives interrupted selections with ${reducedMotion} motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?lang=pt-br#/characters/lenore-engelmeyer');
    await page.evaluate(() => document.fonts.ready);
    const caption = page.locator('.character-exhibit .character-caption');
    const initial = await caption.evaluate(territoryGeometry);
    const tabs = page.getByRole('tab');
    for (const index of [1, 0, 2, 3, 0]) {
      await tabs.nth(index).evaluate((el: HTMLElement) => el.click());
      await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
      for (let frame = 0; frame < 3; frame++) {
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
        const current = await caption.evaluate(territoryGeometry);
        expect(current.error).toBeLessThanOrEqual(0.5);
        expect(Math.abs(current.right - initial.right)).toBeLessThanOrEqual(0.5);
      }
      if (reducedMotion === 'reduce') expect(await caption.evaluate(el => el.getAnimations().length)).toBe(0);
    }
    await expect.poll(async () => Math.abs((await caption.evaluate(territoryGeometry)).left - initial.left)).toBeLessThanOrEqual(0.5);
  });
}

test('long Unicode identities wrap within the examination and dossier reading territories', async ({page}, info) => {
  test.setTimeout(90_000);
  const root = info.outputPath('publication');
  await cp('src', path.join(root, 'src'), { recursive: true });
  await cp('index.html', path.join(root, 'index.html'));
  const characters = path.join(root, 'src/content/characters');
  const fixture = path.join(characters, 'long-identity');
  await cp(path.join(characters, 'hisui-kirasagi'), fixture, { recursive: true });
  const name = 'Íðunn D’Arçant Cósmica Łucja Zéphyrine Éléonore Ó Briain N’Diaye Çelik Żółć ' +
    'Magnúsdóttir'.repeat(7);
  const originalFeature = path.join(characters, 'lenore-engelmeyer', 'record.json');
  await writeFile(originalFeature, JSON.stringify({ ...JSON.parse(await readFile(originalFeature, 'utf8')), featured: false }));
  const record = path.join(fixture, 'record.json');
  await writeFile(record, JSON.stringify({
    ...JSON.parse(await readFile(record, 'utf8')), name, shortName: 'Íðunn', featured: true, dossier: ['en'],
  }));
  await writeFile(path.join(fixture, 'dossier.en.md'), '## Specimen\n\nStudy text.');
  const dist = path.join(root, 'dist');
  await build({ root, configFile: path.resolve('vite.config.ts'), publicDir: path.resolve('public'),
    base: '/identity/', logLevel: 'silent', build: {outDir:dist} });
  await page.route('**/identity/**', route => {
    const asset = new URL(route.request().url()).pathname.slice('/identity/'.length) || 'index.html';
    return route.fulfill({path:path.join(dist, asset)});
  });
  const caption = page.locator('.character-caption');
  const heading = caption.locator('h3');
  const dossierHeading = page.locator('.dossier-mast h1');
  function nameGeometry(el: HTMLElement) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const box = el.getBoundingClientRect();
    const lines = [...range.getClientRects()];
    return {
      wraps: new Set(lines.map(line => line.top)).size > 1,
      fitsWidth: lines.every(line => line.left >= box.left - 1 && line.right <= box.right + 1),
      fitsHeight: el.scrollHeight <= el.clientHeight + 1,
      overflow: getComputedStyle(el).overflowY,
      lastLine: lines.at(-1)!.bottom,
    };
  }
  for (const [locale, width, height] of [['en',1440,900], ['pt-br',2560,1080], ['pt-br',820,720],
    ['en',390,844], ['pt-br',390,565]] as const) {
    await page.setViewportSize({width,height});
    await page.goto('/identity/?lang=' + locale + '#/characters/long-identity/biography');
    await expect(heading).toHaveText(name);
    await page.evaluate(() => document.fonts.ready);
    const geometry = await heading.evaluate(nameGeometry);
    expect(geometry).toMatchObject({wraps:true, fitsWidth:true, fitsHeight:true, overflow:'visible'});
    const rank = (await caption.locator('.character-rank').boundingBox())!;
    const reader = page.getByRole('tabpanel');
    expect(rank.y).toBeGreaterThan(geometry.lastLine - 1);
    expect((await reader.boundingBox())!.y).toBeGreaterThan(rank.y + rank.height);
    expect((await caption.evaluate(territoryGeometry)).error).toBeLessThanOrEqual(.5);
    expect(await heading.evaluate(el => { el.scrollTop = 30; return el.scrollTop; })).toBe(0);
    if (width === 390 && height === 565) {
      await expect(caption).toHaveAttribute('data-scroll-all', '');
      await expect(reader).toHaveCSS('overflow-y', 'visible');
      await heading.hover();
      await page.mouse.wheel(0,220);
      await expect.poll(() => caption.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
      await page.getByRole('tab', {name:'Habilidades'}).click();
      await expect.poll(() => caption.evaluate(el => el.scrollTop)).toBe(0);
      await page.setViewportSize({width:1440,height:1250});
      await expect(caption).not.toHaveAttribute('data-scroll-all', '');
    }
    await page.getByRole('link', { name:/^(Complete Dossier|Dossiê completo)$/ }).click();
    await expect(dossierHeading).toHaveText(name);
    expect(await dossierHeading.evaluate(nameGeometry)).toMatchObject({fitsWidth:true, fitsHeight:true, overflow:'visible'});
    await expect(page.locator('.dossier-scroll').getByText('Study text.')).toBeVisible();
  }
  await page.setViewportSize({width:320,height:340});
  const layout = page.locator('.dossier-layout');
  const dossierText = page.locator('.dossier-scroll').getByText('Study text.');
  const close = page.getByRole('link', {name:'Fechar Dossiê'});
  const closePosition = await close.boundingBox();
  await dossierText.scrollIntoViewIfNeeded();
  await expect(dossierText).toBeInViewport();
  await expect.poll(() => layout.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  expect(await close.boundingBox()).toEqual(closePosition);

  await page.setViewportSize({ width: 390, height: 565 });
  await page.goto('/identity/?lang=en#archive-index');
  const featured = page.locator('.featured-caption');
  await expect(featured.locator('h3')).toHaveText(name);
  await page.getByRole('link', { name: 'Characters', exact: true }).click();
  await expect(caption).toHaveAttribute('data-identity-travelling', '');
  expect(await heading.evaluate(el => el.getAnimations().length)).toBe(1);
  await expect(caption).toHaveCSS('clip-path', /^inset\(/);
  await expect(caption).not.toHaveAttribute('data-identity-travelling', '');
  await expect(caption).toHaveAttribute('data-scroll-all', '');
  expect(await heading.evaluate(nameGeometry)).toMatchObject({ wraps: true, fitsWidth: true, fitsHeight: true, overflow: 'visible' });
  await page.getByRole('link', { name: 'Grand Index' }).click();
  await expect(featured).toHaveAttribute('data-identity-travelling', '');
  await expect(featured).not.toHaveAttribute('data-identity-travelling', '');
  expect(await featured.locator('h3').evaluate(nameGeometry)).toMatchObject({ wraps: true, fitsWidth: true, overflow: 'visible' });
});
