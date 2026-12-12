import { z } from 'zod/mini';
import type { Locale } from '../content';
import type { AssetId } from '../images/publication';
import {
  fail,
  localize,
  localizeList,
  overviewFacts,
  proseSections,
  publicationId,
  readPassages,
  type Character,
  type ClassificationGroup,
  type DossierLoader,
  type Institution,
  type Language,
  type Localized,
  type Passage,
  type ProseSection,
  type SymbolRecord,
} from './character-model.ts';

export { localize, localizeList, proseSections, publicationId };
export type { Character, Localized };

const text = z.string().check(z.trim(), z.minLength(1));
const slug = z.string().check(z.regex(publicationId, 'Use a lowercase hyphenated identifier'));
const count = z.int().check(z.nonnegative());
const parseOptions = { error: z.locales.en().localeError };
const localized = z.union([text, z.strictObject({ en: text, 'pt-BR': text })]);
const localizedList = z.array(localized).check(z.minLength(1));
const positive = z.number().check(z.positive());
const datedAge = z.strictObject({
  lunarYears: z.number().check(z.nonnegative()),
  asOfImperialYear: z.int(),
  approximate: z.optional(z.boolean()),
});
const publishedAge = z.union([datedAge, z.strictObject({ status: z.literal('undefined') }),
  z.strictObject({ wording: localized, asOfImperialYear: z.optional(z.int()) })]);
const height = z.strictObject({
  cm: z.union([positive, z.tuple([positive, positive])]),
  approximate: z.optional(z.boolean()),
  context: z.optional(localized),
});
const mark = z.union([count, z.literal('open')]);
const anchor = z.strictObject({
  type: slug,
  depth: z.optional(slug),
  reading: z.optional(localized),
  rank: z.optional(slug),
});
const capabilityProfiles = z.array(z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('redactory'),
    anchors: z.optional(z.array(anchor).check(z.minLength(1))),
    tradition: z.optional(localized),
    rank: z.optional(slug),
    training: z.optional(localized),
    mark: z.optional(mark),
    reach: z.optional(localized),
    status: z.optional(localized),
    restrictions: z.optional(localized),
  }),
  z.strictObject({
    kind: z.literal('divination'),
    classification: localized,
    alignment: z.optional(localized),
    domain: z.optional(localized),
    manifestation: z.optional(localized),
    seraphicLine: z.optional(localized),
    constellation: z.optional(localized),
    fragmentClassification: z.optional(localized),
    fusionStatus: z.optional(localized),
  }),
  z.strictObject({
    kind: z.literal('bloom'),
    classification: z.optional(localized),
    inheritance: z.optional(localized),
    expression: z.optional(localized),
    succession: z.optional(localized),
    lineage: z.optional(localized),
  }),
  z.strictObject({
    kind: z.literal('elemental'),
    classification: localized,
    domain: z.optional(localized),
    authority: z.optional(localized),
    expression: z.optional(localized),
    state: z.optional(localized),
  }),
  z.strictObject({
    kind: z.literal('continuity'),
    classification: localized,
    principle: z.optional(localized),
    abilities: z.optional(localizedList),
  }),
  z.strictObject({
    kind: z.literal('exceptional'),
    classification: localized,
    assessment: z.optional(localized),
    expression: z.optional(localized),
    state: z.optional(localized),
  }),
]));

const institution = z.strictObject({
  name: localized,
  category: z.enum(['house', 'company', 'religious', 'household', 'other']),
  parent: z.optional(slug),
  emblem: z.optional(slug),
  record: z.optional(slug),
});
const symbolGroup = z.record(slug, z.strictObject({ name: localized, insignia: z.optional(slug) }));
const classificationRegistry = z.strictObject({
  systems: symbolGroup,
  anchorTypes: symbolGroup,
  anchorDepths: symbolGroup,
  redactorRanks: symbolGroup,
  anchorEmblems: z.optional(symbolGroup),
  redactorMarks: z.optional(symbolGroup),
  reachNotations: z.optional(symbolGroup),
  other: symbolGroup,
});
const characterRecord = z.strictObject({
  name: text,
  shortName: text,
  designation: localized,
  summary: localized,
  hero: slug,
  portrait: slug,
  focal: z.optional(text),
  mobileFocal: z.optional(text),
  portraitFocal: z.optional(text),
  order: z.optional(count),
  featured: z.optional(z.boolean()),
  overview: z.strictObject({
    referenceImperialYear: z.optional(z.int()),
    age: z.optional(publishedAge),
    livedAge: z.optional(datedAge),
    apparentAge: z.optional(localized),
    birth: z.optional(z.strictObject({
      imperialYear: z.int(),
      date: z.optional(localized),
      approximate: z.optional(z.boolean()),
      kind: z.optional(z.literal('creation')),
    })),
    ageContext: z.optional(localized),
    livedAgeContext: z.optional(localized),
    birthplace: z.optional(localized),
    origin: z.optional(localized),
    creator: z.optional(localized),
    height: z.optional(height),
    residence: z.optional(z.union([localized, localizedList])),
    location: z.optional(localized),
    nationality: z.optional(localizedList),
    occupation: z.optional(localized),
    birthName: z.optional(localized),
    formerName: z.optional(localized),
    formalName: z.optional(localized),
    aliases: z.optional(localizedList),
    state: z.optional(localized),
  }),
  affiliations: z.optional(z.array(z.strictObject({
    institution: slug,
    kind: z.enum(['membership', 'blood-lineage', 'family', 'office', 'service', 'employment', 'association', 'former-service']),
    branch: z.optional(localized),
    role: z.optional(localized),
    primary: z.optional(z.boolean()),
  }))),
  relationships: z.optional(z.array(z.strictObject({ character: slug, kind: slug }))),
  classifications: z.optional(z.strictObject({
    profiles: z.optional(capabilityProfiles),
  })),
  dossier: z.optional(z.tuple([z.literal('en')])),
  anomaly: z.optional(z.literal('singularity')),
});

export type ValidatedCharacter = Character & Record<ProseSection, Record<Locale, Passage[]>>;

function parse<T>(schema: z.ZodMiniType<T>, raw: string | undefined, file: string): T {
  if (raw === undefined) fail(file, 'Missing required file');
  let data: unknown;
  try { data = JSON.parse(raw.replace(/^\uFEFF/, '')); }
  catch { fail(file, 'Invalid JSON'); }
  const result = schema.safeParse(data, parseOptions);
  if (!result.success) {
    fail(file, result.error.issues.map(issue =>
      [issue.path.join('.'), issue.message].filter(Boolean).join(': ')).join('\n  '));
  }
  return result.data;
}

export function loadCharacterPublication(
  files: Record<string, string>,
  dossiers: Partial<Record<string, DossierLoader>>,
  assets: Record<AssetId, { profile: string }>,
) {
  function checkedAsset(id: string, profile: 'hero' | 'portrait' | 'symbol', file: string, field: string): AssetId {
    const entry = Object.hasOwn(assets, id) && assets[id as AssetId];
    if (!entry || entry.profile !== profile) fail(file, `${field} must reference a published ${profile} asset (${id})`);
    return id as AssetId;
  }

  const institutionFile = './institutions.json';
  const institutions = new Map<string, Institution>();
  for (const [id, { emblem, ...record }] of Object.entries(parse(z.record(slug, institution), files[institutionFile], institutionFile))) {
    institutions.set(id, {
      ...record,
      emblem: emblem ? checkedAsset(emblem, 'symbol', institutionFile, id + '.emblem') : undefined,
    });
  }
  for (const [id, entry] of institutions) {
    if (entry.parent && (!institutions.has(entry.parent) || entry.parent === id)) {
      fail(institutionFile, `${id}.parent must reference another registered institution (${entry.parent})`);
    }
  }
  const classificationFile = './classifications.json';
  const classifications = parse(classificationRegistry, files[classificationFile], classificationFile);
  const insignia = new Map<ClassificationGroup, ReadonlyMap<string, SymbolRecord>>();
  for (const group of Object.keys(classifications) as ClassificationGroup[]) {
    const symbols = classifications[group];
    if (!symbols) continue;
    const entries = new Map<string, SymbolRecord>();
    for (const [id, { name, insignia }] of Object.entries(symbols)) {
      entries.set(id, {
        name,
        insignia: insignia ? checkedAsset(insignia, 'symbol', classificationFile, `${group}.${id}.insignia`) : undefined,
      });
    }
    insignia.set(group, entries);
  }

  const directory = /^\.\/characters\/([^/]+)\/([^/]+)$/;
  const ids = new Set<string>();
  for (const file of [...Object.keys(files), ...Object.keys(dossiers)]) {
    const match = directory.exec(file);
    if (!match) continue;
    if (!publicationId.test(match[1])) fail(file, 'Use a lowercase hyphenated character directory name');
    ids.add(match[1]);
  }
  const characters: ValidatedCharacter[] = [];
  for (const id of ids) {
    const folder = './characters/' + id;
    const file = folder + '/record.json';
    const { hero, portrait, designation, summary, dossier, overview, ...record } = parse(characterRecord, files[file], file);
    const primary = record.affiliations?.filter(entry => entry.primary) ?? [];
    if (primary.length > 1) fail(file, 'Select at most one primary affiliation');
    for (const { institution } of record.affiliations ?? []) {
      if (!institutions.has(institution)) fail(file, `Unknown affiliation institution "${institution}"`);
    }
    for (const { character } of record.relationships ?? []) {
      if (character === id || !ids.has(character)) fail(file, `Relationship must reference another published character ("${character}")`);
    }
    if (Array.isArray(overview.height?.cm) && overview.height.cm[0] > overview.height.cm[1]) {
      fail(file, 'Height range must run from lowest to highest');
    }
    const profiles = record.classifications?.profiles;
    const redactors = profiles?.filter(profile => profile.kind === 'redactory') ?? [];
    const anchors = redactors.flatMap(profile => profile.anchors ?? []);
    for (const profile of redactors) {
      const types = profile.anchors?.map(entry => entry.type) ?? [];
      if (new Set(types).size !== types.length) fail(file, 'Redactory profile repeats an Anchor');
      if (types.length > 1 && profile.rank) fail(file, 'Put rank on each Anchor in a multi-Anchor profile');
    }
    const references = {
      anchorTypes: anchors.map(entry => entry.type),
      anchorDepths: anchors.map(entry => entry.depth),
      redactorRanks: [...redactors.map(profile => profile.rank), ...anchors.map(entry => entry.rank)],
    };
    for (const group of Object.keys(references) as (keyof typeof references)[]) {
      for (const value of references[group]) {
        if (value && !insignia.get(group)?.has(value)) fail(file, `Unknown ${group} classification "${value}"`);
      }
    }
    const document = folder + '/dossier.en.md';
    const loadDossier = dossiers[document];
    if (Boolean(loadDossier) !== Boolean(dossier)) {
      fail(document, loadDossier ? 'Declare the approved English dossier in record.json before publishing' : 'Missing declared dossier');
    }
    const read = (section: ProseSection, language: Language) => {
      const article = `${folder}/${section}.${language}.md`;
      return readPassages(files[article], article);
    };
    const proseMap = {
      biography: { en: read('biography', 'en'), 'pt-br': read('biography', 'pt-BR') },
      abilities: { en: read('abilities', 'en'), 'pt-br': read('abilities', 'pt-BR') },
      relations: { en: read('relations', 'en'), 'pt-br': read('relations', 'pt-BR') },
    };
    characters.push({
      ...record,
      id,
      art: checkedAsset(hero, 'hero', file, 'hero'),
      portrait: checkedAsset(portrait, 'portrait', file, 'portrait'),
      designation: localize(designation),
      summary: localize(summary),
      facts: overview,
      overview: overviewFacts(overview),
      ...proseMap,
      peekProse: (section, locale) => proseMap[section][locale],
      loadProse: (section, locale) => Promise.resolve(proseMap[section][locale]),
      dossier: loadDossier,
    });
  }
  characters.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.id.localeCompare(b.id, 'en'));
  const featured = characters.filter(character => character.featured);
  if (featured.length !== 1) fail('./characters', 'Set "featured": true on exactly one character record');
  return { characters, featuredCharacter: featured[0], institutions, insignia };
}
