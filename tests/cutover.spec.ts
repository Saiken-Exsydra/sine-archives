import { readFile } from 'node:fs/promises';
import { test, expect } from './browser';

let redirects: Map<string, string>;

test.beforeAll(async () => {
  const file = await readFile('dist/_redirects', 'utf8');
  redirects = new Map(file.trim().split('\n').map(line => {
    const [source, target, status] = line.split(' ');
    expect(status).toBe('302');
    return [source, target];
  }));
});

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

function redirectTarget(path: string) {
  const destination = redirects.get(path);
  if (!destination) throw new Error('Missing production redirect for ' + path);
  return destination;
}

test('the production build carries both forms of each archived page address', async () => {
  const { shared, en, 'pt-br': pt } = JSON.parse(await readFile('tools/cutover/astro-routes.json', 'utf8'));
  const english = [...shared, ...en].filter(path => path !== '/');
  const portuguese = [...shared, ...pt].map(path => ('/pt-br' + path).replace(/\/$/, ''));
  expect(redirects.size).toBe(2 * (english.length + portuguese.length));
  for (const [lang, paths] of [['en', english], ['pt-br', portuguese]] as const) {
    for (const path of paths) {
      const destination = redirects.get(path);
      expect(destination, path).toMatch(new RegExp('^/\\?lang=' + lang + '#/'));
      expect(redirects.get(path + '/')).toBe(destination);
    }
  }
  expect(redirects.has('/')).toBe(false);
  expect(redirects.has('/search-index.json')).toBe(false);
});

test('English and Portuguese bookmarks open the matching dossier and Academy publication', async ({ page }) => {
  await page.goto(redirectTarget('/pt-br/characters/lenore-engelmeyer/codex/'));
  await expect(page).toHaveURL('/?lang=pt-br#/characters/lenore-engelmeyer/dossier');
  const dossier = page.locator('.dossier-surface:not([inert])');
  await expect(dossier).toBeVisible();
  await expect(dossier.locator('.dossier-mast')).toContainText('Texto em inglês');

  await page.goto(redirectTarget('/systems/redactory/index-theorem/'));
  await expect(page).toHaveURL('/?lang=en#/systems/redactory/library/index-theorem');
  await expect(page.getByRole('article', { name: 'The Index Theorem', exact: true })).toBeVisible();
});

test('unmigrated links show a localized status page with a working return link', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(redirectTarget('/characters/aesis'));
  await expect(page).toHaveURL('/?lang=en#/pending/characters');
  await expect(page.getByRole('heading', { name: 'Work in Progress' })).toBeFocused();
  await expect(page.getByText('Characters', { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('cutover-desktop.png') });
  await page.getByRole('link', { name: 'Open Characters' }).press('Enter');
  await expect(page).toHaveURL('/?lang=en#/characters');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(redirectTarget('/pt-br/places/map/'));
  await expect(page).toHaveURL('/?lang=pt-br#/pending/places');
  await expect(page.getByRole('heading', { name: 'Em desenvolvimento' })).toBeFocused();
  await expect(page.getByText('Lugares', { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('cutover-phone.png') });
  await page.getByRole('link', { name: 'Voltar ao Grande Índice' }).click();
  await expect(page).toHaveURL('/?lang=pt-br#archive-index');
});

test('an unknown URL has a 404 recovery page with both language links', async ({ page }) => {
  await page.route('**/missing-legacy-page/', route => route.fulfill({ status: 404, path: 'dist/404.html' }));
  const response = await page.goto('/missing-legacy-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Grande Índice' }).click();
  await expect(page).toHaveURL('/?lang=pt-br#archive-index');
});
