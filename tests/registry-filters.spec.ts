import { test, expect } from './browser';
import { readdir, readFile } from 'node:fs/promises';
import type { CharacterRecordData } from '../src/content/character-model';

async function records() {
  const root = 'src/content/characters';
  return Promise.all((await readdir(root)).map(async id => {
    const data: CharacterRecordData = JSON.parse(await readFile(root + '/' + id + '/record.json', 'utf8'));
    return { id, ...data };
  }));
}

for (const width of [1440, 390]) {
  test('Registry filters preserve record order, keyboard browsing and focus at ' + width, async ({ page }) => {
    const people = (await records()).sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.id.localeCompare(b.id));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=en#/characters/lenore-engelmeyer');
    const trigger = page.locator('.registry-trigger');
    await trigger.click();
    const dialog = page.locator('.individual-registry');
    const group = dialog.getByRole('group', { name: 'Filter individuals' });
    const cards = dialog.locator('.registry-portrait');
    const track = dialog.locator('.registry-track');
    const all = group.getByRole('button', { name: 'All · ' + people.length });
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(cards.first()).toBeFocused();
    await expect(dialog.locator('.registry-counters')).toContainText('Dossiers filed ' +
      people.filter(p => p.dossier).length + ' / ' + people.length);
    const groups: Record<string, (p: typeof people[number]) => boolean> = {
      'House Wonderwall': p => !!p.affiliations?.some(a =>
        ['house-wonderwall', 'yalara-household', 'wonderwall-cadet-household'].includes(a.institution)),
      'House Engelmeyer': p => !!p.affiliations?.some(a => a.institution === 'house-engelmeyer'),
      Obsidian: p => !!p.affiliations?.some(a => a.institution === 'obsidian'),
      SiNE: p => !!p.affiliations?.some(a => a.institution === 'sine'),
      Singularity: p => p.anomaly === 'singularity',
      Redactory: p => !!p.classifications?.profiles?.some(a => a.kind === 'redactory'),
      Bloom: p => !!p.classifications?.profiles?.some(a => a.kind === 'bloom'),
      Divination: p => !!p.classifications?.profiles?.some(a => a.kind === 'divination'),
    };
    await track.evaluate(el => { el.scrollTop = el.scrollHeight; });
    for (const [name, match] of Object.entries(groups)) {
      const ids = people.filter(match).map(person => '#/characters/' + person.id);
      const button = group.getByRole('button', { name: name + ' · ' + ids.length });
      await button.click();
      await expect(button).toBeFocused();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(dialog.locator('.registry-status')).toContainText('Showing ' + ids.length + ' / ' + people.length);
      expect(await cards.evaluateAll(nodes => nodes.map(el => el.getAttribute('href')))).toEqual(ids);
      expect(await track.evaluate(el => [el.scrollTop, el.scrollWidth - el.clientWidth])).toEqual([0, 0]);
    }
    await cards.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(cards.nth(1)).toBeFocused();
    const href = await cards.nth(1).getAttribute('href');
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    expect(new URL(page.url()).hash).toBe(href);
    await trigger.click();
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await expect(cards).toHaveCount(people.length);
    await expect(dialog.locator('.registry-portrait[aria-current]')).toBeFocused();
    expect(await track.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  });
}
