import type { Locale } from '../content';
import { shortSlug } from '../chrome/telemetry';
import { insignia, institutions, type Character } from '../content/characters';
import { localize } from '../content/character-model';

export function characterPosition(person: Character, collection: readonly Character[]) {
  const index = collection.findIndex(entry => entry.id === person.id) + 1;
  const total = collection.length;
  return { index, total, paddedIndex: String(index).padStart(2, '0'), paddedTotal: String(total).padStart(2, '0') };
}

export function characterNumber(person: Character, collection: readonly Character[]) {
  return String(person.order ?? characterPosition(person, collection).index).padStart(3, '0');
}

export function characterSerial(person: Character, collection: readonly Character[]) {
  return 'IND-' + characterNumber(person, collection);
}

export function characterRefCode(person: Character) {
  return 'SINE-IND-' + shortSlug(person.id);
}

export function filedImperialYear({ facts }: Character) {
  const { age, livedAge, referenceImperialYear } = facts;
  return (age && 'asOfImperialYear' in age ? age.asOfImperialYear : undefined)
    ?? referenceImperialYear ?? livedAge?.asOfImperialYear;
}

export function parseFocalPoint(focal = 'center') {
  const parts = focal.trim().toLowerCase().split(/\s+/);
  if (/^(top|bottom)$/.test(parts[0]) || /^(left|right)$/.test(parts[1])) {
    parts.reverse();
    if (parts.length === 1) parts.unshift('center');
  }
  const percent = (token = 'center') => {
    if (/^(left|top)$/.test(token)) return 0;
    if (/^(right|bottom)$/.test(token)) return 100;
    if (/^\d+(\.\d+)?%$/.test(token)) return Math.min(100, parseFloat(token));
    return 50;
  };
  return { x: percent(parts[0]), y: percent(parts[1]) };
}

export function primaryAffiliationSummary(person: Character, locale: Locale) {
  const primary = person.affiliations?.find(entry => entry.primary);
  if (!primary) return;
  const institution = institutions.get(primary.institution);
  if (!institution) return;
  const parent = institution.parent ? institutions.get(institution.parent) : undefined;
  const name = localize(institution.name)[locale];
  const label = name.replace(/^House |^Casa |^Ardeatan |^Linhagem ardeatana | lineage$| Pharmaceuticals$| Farmacêutica$/g, '').replace(/ household$/, ' HH.');
  const emblem = primary.institution === 'sine' ? 'sine' as const : institution.emblem ?? parent?.emblem;
  return { label: label.toUpperCase(), emblem };
}

export function capabilitySystemEmblems(person: Character) {
  const systems = insignia.get('systems');
  const assets = person.classifications?.profiles?.map(profile => systems?.get(profile.kind)?.insignia);
  return [...new Set(assets?.filter(asset => asset !== undefined))];
}
