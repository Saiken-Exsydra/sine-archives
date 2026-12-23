import { expect, test } from './browser';

const route = '/?lang=en#/history/wvs-fleet';
const line = ['black-basilica', 'black-choir', 'black-reliquary', 'black-sepulcher'];
const compact = ['transept', 'belfry', 'procession', 'cloister', 'vesper', 'mercy-nave', 'sacristy', 'ossuary'];
const counts = [6, 6, 12, 12, 10, 4, 4, 2];

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(`Black Cores traces both keys through Opening and solo closure at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route + '/black-cores');
    const study = page.getByRole('region', { name: 'SaintGlass opening sequence' });
    const stations = study.locator('.w-station');
    const button = (name: string) => study.getByRole('button', { name, exact: true });
    const caption = study.locator('#opening-caption');
    const vault = study.locator('.w-vault');
    const vessel = page.locator('.w-embodiment');
    await expect(stations).toHaveCount(7);
    await expect(vault).toHaveAttribute('data-unlocked', 'false');
    await expect(study.locator('.w-threads:visible')).toHaveCount(1);
    await stations.first().focus();
    await page.keyboard.press('Enter');
    await expect(caption).toContainText('Lord-Captain initiates');
    await button('Next stage').click();
    await expect(caption).toContainText('Vicar of Victoria confirms');
    await expect(study.locator('.w-station[data-lit="true"]')).toHaveCount(2);
    await stations.nth(2).click();
    await expect(caption).toContainText('Clepsydra witnesses');
    await expect(vault).toHaveAttribute('data-unlocked', 'false');
    await button('Next stage').click();
    await expect(vault).toHaveAttribute('data-unlocked', 'true');
    await expect(vessel).toHaveAttribute('data-mode', 'Section');
    await button('Next stage').click();
    await expect(caption).toContainText('angelic aperture');
    await button('Next stage').click();
    await expect(vessel.locator('.w-linked-station').first()).toBeVisible();
    await expect(vessel).toHaveAttribute('data-open', 'false');
    await button('Next stage').click();
    await expect(caption).toContainText('Divine Vessel');
    await expect(vessel.locator('#layer-domain-fx')).toHaveCSS('opacity', '1');
    await button('Close Core').click();
    await expect(caption).toContainText('Lord-Captain alone');
    await expect(vault).toHaveAttribute('data-unlocked', 'false');
    await expect(vessel.locator('.w-linked-station')).toHaveCount(0);
    await stations.last().click();
    await page.getByRole('button', { name: 'Black Sepulcher' }).click();
    await expect(vessel.locator('.w-ice')).toBeVisible();
    await expect(study.locator('[aria-current="step"]')).toHaveCount(0);
    await expect(vault).toHaveAttribute('data-unlocked', 'false');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`WVS recognition, layers and all twelve plates at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    const stage = page.locator('.w-exam');
    const core = stage.locator('.w-core-switch');
    const button = (name: string) => stage.getByRole('button', { name, exact: true });
    await expect(stage).toHaveAttribute('data-vessel', line[0]);
    await expect(page.locator('.w-list a')).toHaveCount(12);
    const outlines = new Set<string>();
    for (const id of [...line, ...compact]) {
      await page.locator(`.w-list a[href$="/${id}"]`).click();
      await expect(stage).toHaveAttribute('data-vessel', id);
      await expect(stage.locator('.w-blueprint')).toBeVisible();
      await expect(stage.locator('.w-keel')).toHaveCount(1);
      outlines.add((await stage.locator('.w-keel').getAttribute('d')) ?? '');
      const black = line.includes(id);
      await expect(stage.locator('.w-blueprint > g[id]')).toHaveCount(black ? 6 : 4);
      await expect(core).toHaveCount(black ? 1 : 0);
      if (black) {
        await core.click();
        await expect(stage).toHaveAttribute('data-open', 'true');
        await expect(stage.locator('#layer-domain-fx')).toHaveCSS('opacity', '1');
        await core.click();
        await expect(stage.locator('#layer-domain-fx')).toHaveCSS('opacity', '0');
      } else {
        await expect(stage.locator('.w-designation')).toContainText(counts[compact.indexOf(id)] + ' active hulls');
      }
      await button('Section').click();
      await expect(stage.locator('.w-inside')).toHaveCSS('opacity', '1');
      await button('Systems').click();
      await expect(stage.locator('.w-target')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    expect(outlines.size).toBe(12);
    await button('Compare').click();
    await expect(stage.locator('.w-comparison a')).toHaveCount(12);
    await stage.locator('.w-comparison a').first().click();
    await button('60/40 Authority').click();
    await expect(stage.locator('#layer-sine-hull')).toHaveCSS('opacity', '0.18');
    await button('~40% · SiNE').click();
    await expect(stage.locator('#layer-sine-hull')).toHaveCSS('opacity', '1');
    await expect(stage.locator('#layer-domain-fx')).toHaveCSS('opacity', '0');
    await expect(stage.locator('.w-authorities')).toContainText('no naval command');
    await button('Dossier ↗').click();
    await expect(page.getByRole('dialog')).toContainText('Never invoked');
    await page.keyboard.press('Escape');
    await expect(button('Dossier ↗')).toBeFocused();
    expect(errors).toEqual([]);
  });
}

test('SaintGlass witnesses both keys before unlock and cancels cleanly on a hull switch', async ({ page }) => {
  await page.goto(route + '/black-sepulcher');
  const core = page.locator('.w-core-switch');
  await expect(page.locator('.w-ice')).toBeVisible();
  await core.click();
  const phase = page.locator('.w-verification h2');
  await expect(phase).toHaveText('Lord-Captain initiates');
  await expect(phase).toHaveText('Vicar of Victoria confirms');
  await expect(phase).toHaveText('Clepsydra witnesses');
  await expect(page.locator('.w-vault')).toHaveAttribute('data-unlocked', 'false');
  await expect(page.locator('.w-vault')).toHaveAttribute('data-unlocked', 'true');
  await expect(phase).toHaveText('Angelic aperture opens');
  await expect(core).toHaveAttribute('aria-pressed', 'true', { timeout: 8000 });
  await core.click();
  await core.click();
  await page.keyboard.press('Escape');
  await expect(phase).toHaveCount(0);
  await core.click();
  await page.locator('.w-list a[href$="vesper"]').click();
  await expect(page.locator('.w-exam')).toHaveAttribute('data-vessel', 'vesper');
  await expect(page.locator('#layer-black-core')).toHaveCount(0);
});

test('Correspondence, Canonization and the two independent command chains', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=pt-br#/history/wvs-fleet/black-choir');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await expect(page.locator('.w-atlas')).toHaveAttribute('lang', 'en');
  await button('Systems').click();
  await button('Acoustic return').click();
  await expect(page.locator('.w-instrument')).toContainText('900 kilometres');
  await button('Winterwake').click();
  await expect(page.locator('.w-instrument')).toContainText('Quench');
  await page.locator('.w-list a[href$="reliquary"]').click();
  await button('Systems').click();
  await page.locator('.w-core-switch').click();
  await expect(page.locator('.w-instrument h2')).toHaveText('Canonization');
  await button('Optical watch').click();
  await expect(page.locator('.w-instrument h2')).toHaveText('Unresolved extent');
  await page.locator('.w-rail a[href$="convergence"]').click();
  await button('IVS · 288').click();
  await expect(page.locator('.w-pair')).toContainText('60 active hulls');
  await button('Commitment').click();
  await button('Target committed ↗').click();
  await expect(page.locator('.w-operation h2')).toHaveText('Destruction');
  await expect(page.locator('.w-rail nav .pearl-text')).toHaveText([
    'Fleet',
    'Victorian Rite',
    'Black Cores',
    'Convergence',
  ]);
  await page.locator('.w-chapter footer a').last().click();
  await expect(page.locator('.w-exam')).toHaveAttribute('data-vessel', 'black-basilica');
});
