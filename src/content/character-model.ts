import type { Locale } from '../content';
import type { AssetId } from '../images/publication';

export const publicationId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const proseSections = ['biography', 'abilities', 'relations'] as const;
export type ProseSection = typeof proseSections[number];
export type Language = 'en' | 'pt-BR';
export type Localized = string | { en: string; 'pt-BR': string };
export type Copy = Record<Locale, string>;
export interface Passage { title?: string; text: string; link?: { href: string; label: string } }
export type DossierLoader = () => Promise<string>;
export type OverviewFact = [label: Copy, value: Copy];

export interface DatedAge {
  lunarYears: number;
  asOfImperialYear: number;
  approximate?: boolean;
}
export type PublishedAge =
  | DatedAge
  | { status: 'undefined' }
  | { wording: Localized; asOfImperialYear?: number };

export interface HeightData {
  cm: number | [number, number];
  approximate?: boolean;
  context?: Localized;
}

export interface AnchorData {
  type: string;
  depth?: string;
  reading?: Localized;
  rank?: string;
}

export type CapabilityProfile =
  | {
      kind: 'redactory';
      anchors?: AnchorData[];
      tradition?: Localized;
      rank?: string;
      training?: Localized;
      mark?: number | 'open';
      reach?: Localized;
      status?: Localized;
      restrictions?: Localized;
    }
  | {
      kind: 'divination';
      classification: Localized;
      alignment?: Localized;
      domain?: Localized;
      manifestation?: Localized;
      seraphicLine?: Localized;
      constellation?: Localized;
      fragmentClassification?: Localized;
      fusionStatus?: Localized;
    }
  | {
      kind: 'bloom';
      classification?: Localized;
      inheritance?: Localized;
      expression?: Localized;
      succession?: Localized;
      lineage?: Localized;
    }
  | {
      kind: 'elemental';
      classification: Localized;
      domain?: Localized;
      authority?: Localized;
      expression?: Localized;
      state?: Localized;
    }
  | {
      kind: 'continuity';
      classification: Localized;
      principle?: Localized;
      abilities?: Localized[];
    }
  | {
      kind: 'exceptional';
      classification: Localized;
      assessment?: Localized;
      expression?: Localized;
      state?: Localized;
    };

export interface Institution {
  name: Localized;
  category: 'house' | 'company' | 'religious' | 'household' | 'other';
  parent?: string;
  emblem?: AssetId;
  record?: string;
}

export type SymbolRecord = { name: Localized; insignia?: AssetId };
export type ClassificationGroup = 'systems' | 'anchorTypes' | 'anchorDepths' | 'redactorRanks'
  | 'anchorEmblems' | 'redactorMarks' | 'reachNotations' | 'other';

export interface CharacterOverviewData {
  referenceImperialYear?: number;
  age?: PublishedAge;
  livedAge?: DatedAge;
  apparentAge?: Localized;
  birth?: {
    imperialYear: number;
    date?: Localized;
    approximate?: boolean;
    kind?: 'creation';
  };
  ageContext?: Localized;
  livedAgeContext?: Localized;
  birthplace?: Localized;
  origin?: Localized;
  creator?: Localized;
  height?: HeightData;
  residence?: Localized | Localized[];
  location?: Localized;
  nationality?: Localized[];
  occupation?: Localized;
  birthName?: Localized;
  formerName?: Localized;
  formalName?: Localized;
  aliases?: Localized[];
  state?: Localized;
}

export interface CharacterRecordData {
  name: string;
  shortName: string;
  designation: Localized;
  summary: Localized;
  hero: string;
  portrait: string;
  focal?: string;
  mobileFocal?: string;
  portraitFocal?: string;
  order?: number;
  featured?: boolean;
  overview: CharacterOverviewData;
  affiliations?: {
    institution: string;
    kind: 'membership' | 'blood-lineage' | 'family' | 'office' | 'service' | 'employment' | 'association' | 'former-service';
    branch?: Localized;
    role?: Localized;
    primary?: boolean;
  }[];
  relationships?: { character: string; kind: string }[];
  classifications?: {
    profiles?: CapabilityProfile[];
  };
  dossier?: ['en'];
  anomaly?: 'singularity';
}

export type Character = Omit<CharacterRecordData, 'hero' | 'portrait' | 'overview' | 'designation' | 'summary' | 'dossier'> & {
  id: string;
  art: AssetId;
  portrait: AssetId;
  designation: Copy;
  summary: Copy;
  facts: CharacterOverviewData;
  overview: { standard: OverviewFact[]; details: OverviewFact[] };
  dossier?: DossierLoader;
  peekProse: (section: ProseSection, locale: Locale) => Passage[] | undefined;
  loadProse: (section: ProseSection, locale: Locale) => Promise<Passage[]>;
};

const systemRoutes = ['redactory', 'divination', 'bloom'] as const;
const copy = (en: string, pt: string): Copy => ({ en, 'pt-br': pt });

export function localize(value: Localized): Copy {
  return typeof value === 'string' ? copy(value, value) : copy(value.en, value['pt-BR']);
}

export function localizeList(values: Localized[]): Copy {
  const entries = values.map(localize);
  return copy(
    new Intl.ListFormat('en').format(entries.map(value => value.en)),
    new Intl.ListFormat('pt-BR').format(entries.map(value => value['pt-br'])),
  );
}

export function fail(file: string, message: string): never {
  throw new Error(`${file}: ${message}`);
}

export function readPassages(raw: string | undefined, file: string): Passage[] {
  if (!raw?.trim()) fail(file, 'Missing or empty prose');
  const passages: Passage[] = [];
  let title: string | undefined;
  for (const block of raw.trim().split(/\r?\n[\t ]*\r?\n(?:[\t ]*\r?\n)*/)) {
    const link = /^\[([^\]\n]+)\]\(#\/systems\/([a-z-]+)\)$/.exec(block.trim());
    if (link) {
      const previous = passages.at(-1);
      if (title || !previous || previous.link || !systemRoutes.some(id => id === link[2])) {
        fail(file, 'Place one link to a published system after its paragraph');
      }
      previous.link = { label: link[1], href: '#/systems/' + link[2] };
      continue;
    }
    const heading = /^##[\t ]+(\S[^\r\n]*)(?:\r?\n|$)/.exec(block);
    if (heading) {
      if (title) fail(file, 'Give each heading a paragraph');
      title = heading[1].trim();
    }
    const paragraph = block.slice(heading?.[0].length ?? 0).trim();
    if (!paragraph && heading) continue;
    const invalidBlock = /^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|\x60{3}|~~~|>|<|!?(?:\[.*\]\())/m;
    if (!paragraph || invalidBlock.test(paragraph)) {
      fail(file, 'Use paragraphs, optional ## headings, and standalone system links');
    }
    passages.push({ title, text: paragraph.replace(/\s*\r?\n\s*/g, ' ') });
    title = undefined;
  }
  if (title) fail(file, 'Give each heading a paragraph');
  return passages;
}

export function overviewFacts(overview: CharacterOverviewData): Character['overview'] {
  const { age, livedAge, birth, birthplace, referenceImperialYear, height, residence, nationality, aliases } = overview;
  const unknown = copy('Unknown', 'Sem registro');
  const enNumber = new Intl.NumberFormat('en');
  const ptNumber = new Intl.NumberFormat('pt-BR');
  const asOf = (label: Copy, year?: number) => year === undefined ? label
    : copy(`${label.en} in IY ${year}`, `${label['pt-br']} no AI ${year}`);
  const years = ({ lunarYears, approximate }: DatedAge, qualification?: Localized) => {
    const prefix = approximate ? 'c. ' : '';
    const context = qualification === undefined ? undefined : localize(qualification);
    return copy(`${prefix}${enNumber.format(lunarYears)} lunar years` + (context ? ` (${context.en})` : ''),
      `${prefix}${ptNumber.format(lunarYears)} anos lunares` + (context ? ` (${context['pt-br']})` : ''));
  };
  const ageLabel = livedAge ? copy('Chronological age', 'Idade cronológica') : copy('Age', 'Idade');
  let ageFact: OverviewFact = [ageLabel, unknown];
  if (age) {
    ageFact = 'status' in age ? [ageLabel, copy('Undefined', 'Indefinida')]
      : [asOf(ageLabel, age.asOfImperialYear), 'wording' in age ? localize(age.wording) : years(age, overview.ageContext)];
  }
  const birthLabel = birth?.kind === 'creation' ? copy('Created', 'Criação') : copy('Born', 'Nascimento');
  let birthValue = unknown;
  if (birth) {
    const prefix = birth.approximate ? 'c. ' : '';
    birthValue = birth.date ? localize(birth.date) : copy(`${prefix}IY ${birth.imperialYear}`, `${prefix}AI ${birth.imperialYear}`);
  }
  const cm = height?.cm;
  let heightValue = unknown;
  if (cm !== undefined) {
    const prefix = height?.approximate ? 'c. ' : '';
    const measure = (format: Intl.NumberFormat) =>
      `${prefix}${(Array.isArray(cm) ? cm : [cm]).map(value => format.format(value)).join('–')} cm`;
    const context = height?.context && localize(height.context);
    heightValue = copy(
      measure(enNumber) + (context ? ` (${context.en})` : ''),
      measure(ptNumber) + (context ? ` (${context['pt-br']})` : ''),
    );
  }
  const residenceValue = Array.isArray(residence) ? localizeList(residence) : residence ? localize(residence) : unknown;
  const standard: OverviewFact[] = [
    ageFact,
    [birthLabel, birthValue],
    [copy('Birthplace', 'Naturalidade'), birthplace ? localize(birthplace) : unknown],
    [copy('Height', 'Altura'), heightValue],
    [copy('Residence', 'Residência'), residenceValue],
    [copy('Nationality', 'Nacionalidade'), nationality ? localizeList(nationality) : unknown],
  ];

  const details: OverviewFact[] = [];
  const addDetail = (label: Copy, value: Localized | undefined) => {
    if (value !== undefined) details.push([label, localize(value)]);
  };
  if (referenceImperialYear !== undefined) details.push([
    copy('Record date', 'Data do registro'), copy(`IY ${referenceImperialYear}`, `AI ${referenceImperialYear}`),
  ]);
  if (livedAge) details.push([asOf(copy('Lived age', 'Idade vivida'), livedAge.asOfImperialYear), years(livedAge, overview.livedAgeContext)]);
  addDetail(copy('Apparent age', 'Idade aparente'), overview.apparentAge);
  addDetail(copy('Origin', 'Origem'), overview.origin);
  addDetail(copy('Creator', 'Criação por'), overview.creator);
  addDetail(copy('Location', 'Localização'), overview.location);
  addDetail(copy('Occupation', 'Ocupação'), overview.occupation);
  addDetail(copy('Birth name', 'Nome de nascimento'), overview.birthName);
  addDetail(copy('Former name', 'Nome anterior'), overview.formerName);
  addDetail(copy('Formal name', 'Nome formal'), overview.formalName);
  if (aliases) details.push([copy('Aliases', 'Nomes alternativos'), localizeList(aliases)]);
  addDetail(copy('State', 'Estado'), overview.state);
  return { standard, details };
}

function parseJson<T>(raw: string | undefined, file: string): T {
  if (raw === undefined) fail(file, 'Missing required file');
  return JSON.parse(raw.replace(/^\uFEFF/, '')) as T;
}

export function loadBrowserCharacters(
  files: Record<string, string>,
  proseLoaders: Partial<Record<string, () => Promise<string>>>,
  dossiers: Partial<Record<string, DossierLoader>>,
) {
  const rawInstitutions = parseJson<Record<string, Omit<Institution, 'emblem'> & { emblem?: AssetId }>>(
    files['./institutions.json'], './institutions.json',
  );
  const institutions = new Map<string, Institution>(Object.entries(rawInstitutions));

  const rawClassifications = parseJson<Record<ClassificationGroup, Record<string, SymbolRecord>>>(
    files['./classifications.json'], './classifications.json',
  );
  const insignia = new Map<ClassificationGroup, ReadonlyMap<string, SymbolRecord>>();
  for (const group of Object.keys(rawClassifications) as ClassificationGroup[]) {
    insignia.set(group, new Map(Object.entries(rawClassifications[group])));
  }

  const proseCache = new Map<string, Passage[]>();
  const prosePending = new Map<string, Promise<Passage[]>>();
  const directory = /^\.\/characters\/([^/]+)\/record\.json$/;
  const characters: Character[] = [];

  for (const [file, raw] of Object.entries(files)) {
    const match = directory.exec(file);
    if (!match) continue;
    const id = match[1];
    const folder = './characters/' + id;
    const { hero, portrait, designation, summary, dossier: _dossier, overview, ...record } = parseJson<CharacterRecordData>(raw, file);
    const keyFor = (section: ProseSection, locale: Locale) => `${folder}/${section}.${locale === 'pt-br' ? 'pt-BR' : 'en'}.md`;
    const peekProse = (section: ProseSection, locale: Locale) => proseCache.get(keyFor(section, locale));
    const loadProse = (section: ProseSection, locale: Locale) => {
      const article = keyFor(section, locale);
      const cached = proseCache.get(article);
      if (cached) return Promise.resolve(cached);
      const pending = prosePending.get(article);
      if (pending) return pending;
      const loader = proseLoaders[article];
      if (!loader) return Promise.reject(new Error(`${article}: Missing prose loader`));
      const promise = loader().then(content => {
        const passages = readPassages(content, article);
        proseCache.set(article, passages);
        prosePending.delete(article);
        return passages;
      });
      prosePending.set(article, promise);
      return promise;
    };
    characters.push({
      ...record,
      id,
      art: hero as AssetId,
      portrait: portrait as AssetId,
      designation: localize(designation),
      summary: localize(summary),
      facts: overview,
      overview: overviewFacts(overview),
      dossier: dossiers[folder + '/dossier.en.md'],
      peekProse,
      loadProse,
    });
  }

  characters.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.id.localeCompare(b.id, 'en'));
  const featuredCharacter = characters.find(character => character.featured) ?? characters[0];
  return { characters, featuredCharacter, institutions, insignia };
}
