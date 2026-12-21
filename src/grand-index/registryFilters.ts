import type { Locale } from '../content';
import { localize } from '../content/character-model';
import { institutions, type Character } from '../content/characters';

type RegistryFilter = {
  id: string;
  label: string;
  match: (person: Character) => boolean;
};

const groups: RegistryFilter[] = [
  { id: 'all', label: 'All', match: () => true },
  ...Object.entries({
    'house-wonderwall': 'House Wonderwall',
    'house-engelmeyer': 'House Engelmeyer',
    obsidian: 'Obsidian',
    sine: 'SiNE',
  }).map(([id, label]) => ({
    id, label,
    match: (person: Character) => Boolean(person.affiliations?.some(({ institution }) =>
      institution === id || institutions.get(institution)?.parent === id)),
  })),
  ...Object.entries({ redactory: 'Redactory', divination: 'Divination', bloom: 'Bloom' }).map(([id, label]) => ({
    id, label,
    match: (person: Character) => Boolean(person.classifications?.profiles?.some(profile => profile.kind === id)),
  })),
  { id: 'singularity', label: 'Singularity', match: person => person.anomaly === 'singularity' },
];

export function buildRegistryFilters(collection: readonly Character[], locale: Locale) {
  return groups.map(group => {
    const institution = institutions.get(group.id);
    const label = institution ? localize(institution.name)[locale]
      : locale === 'pt-br' && group.id === 'singularity' ? 'Singularidade' : group.label;
    return { ...group, label, count: collection.filter(group.match).length };
  })
    .filter(group => group.id === 'all' || group.count > 0);
}
