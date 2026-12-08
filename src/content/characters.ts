import { loadBrowserCharacters } from './character-model';

const records = import.meta.glob<string>([
  './characters/*/record.json',
  './institutions.json',
  './classifications.json',
], { query: '?raw', import: 'default', eager: true });
const prose = import.meta.glob<string>('./characters/*/{biography,abilities,relations}.{en,pt-BR}.md', {
  query: '?raw', import: 'default',
});
const dossiers = import.meta.glob<string>('./characters/*/dossier.en.md', { query: '?raw', import: 'default' });

export const { characters, featuredCharacter, institutions, insignia } = loadBrowserCharacters(records, prose, dossiers);
export type { Character } from './character-model';
