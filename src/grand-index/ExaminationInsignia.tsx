import { SiNECircularEmblem } from '../chrome/SiNECircularEmblem';
import type { Locale, SystemId } from '../content';
import { anchorExcerpts, systemSummaries } from '../content/system-excerpts';
import { insignia, institutions, type Character } from '../content/characters';
import { localize, localizeList, type ClassificationGroup, type Localized } from '../content/character-model';
import { PublicationImage, PublicationSymbol, type AssetId } from '../images/publication';

type Affiliation = NonNullable<Character['affiliations']>[number];

export function SymbolImage({ asset, size }: { asset: AssetId; size: number }) {
  return <PublicationImage key={asset} asset={asset} alt="" sizes={size + 'px'} fit="contain"
    style={{ width: size, height: size }} onError={event => { event.currentTarget.hidden = true; }}/>;
}

export function AffiliationInsignia({ affiliation, locale }: { affiliation: Affiliation; locale: Locale }) {
  const entry = institutions.get(affiliation.institution);
  if (!entry) return null;
  const pt = locale === 'pt-br';
  const kind = {
    'blood-lineage': pt ? 'Linhagem de sangue' : 'Blood lineage',
    membership: pt ? 'Membro' : 'Member',
    family: pt ? 'Família' : 'Family',
    office: pt ? 'Cargo' : 'Office',
    service: entry.category === 'household'
      ? (pt ? 'Serviço doméstico' : 'Household service') : (pt ? 'Serviço' : 'Service'),
    employment: pt ? 'Vínculo empregatício' : 'Employment',
    association: pt ? 'Associação' : 'Association',
    'former-service': pt ? 'Serviço anterior' : 'Former service',
  }[affiliation.kind];
  const name = localize(entry.name)[locale];
  const { role, branch } = affiliation;
  return <div className="affiliation-insignia">
    {affiliation.institution === 'sine' ? <SiNECircularEmblem mode="seal" size={44} decorative /> : entry.emblem && <SymbolImage asset={entry.emblem} size={56}/>}
    <div>
      <span className="exam-label">{kind}</span><strong>{role ? localize(role)[locale] : name}</strong>
      {role && affiliation.kind !== 'office' && <small>{name}</small>}
      {branch && <small>{localize(branch)[locale]}</small>}
    </div>
  </div>;
}

type Inscription = { key: string; label: string; value: string; asset?: AssetId; pending?: boolean; detail?: string; href?: string };
type Profile = NonNullable<NonNullable<Character['classifications']>['profiles']>[number];
type RedactoryProfile = Extract<Profile, { kind: 'redactory' }>;

function symbol(group: ClassificationGroup, id: string | undefined, label: string, locale: Locale,
  detail?: string, href?: string): Inscription | undefined {
  const entry = id && insignia.get(group)?.get(id);
  if (entry) return { key: [group, id, label].join('-'), label, value: localize(entry.name)[locale],
    asset: entry.insignia, detail, href };
}

const profileNames = {
  redactory: 'Redactory',
  divination: { en: 'Divination', 'pt-BR': 'Divinação' },
  bloom: 'Bloom',
  elemental: 'Elemental',
  continuity: { en: 'Continuity', 'pt-BR': 'Continuidade' },
  exceptional: { en: 'Exceptional capability', 'pt-BR': 'Capacidade excepcional' },
} satisfies Record<Profile['kind'], Localized>;

const profileFields = {
  classification: { en: 'Classification', 'pt-BR': 'Classificação' },
  alignment: { en: 'Alignment', 'pt-BR': 'Alinhamento' },
  domain: { en: 'Domain', 'pt-BR': 'Domínio' },
  manifestation: { en: 'Manifestation', 'pt-BR': 'Manifestação' },
  seraphicLine: { en: 'Seraphic line', 'pt-BR': 'Linhagem seráfica' },
  constellation: { en: 'Constellation', 'pt-BR': 'Constelação' },
  fragmentClassification: { en: 'Fragment classification', 'pt-BR': 'Classificação do fragmento' },
  fusionStatus: { en: 'Fusion status', 'pt-BR': 'Estado da fusão' },
  inheritance: { en: 'Inheritance', 'pt-BR': 'Herança' },
  expression: { en: 'Expression', 'pt-BR': 'Expressão' },
  succession: { en: 'Succession', 'pt-BR': 'Sucessão' },
  lineage: { en: 'Lineage', 'pt-BR': 'Linhagem' },
  authority: { en: 'Authority', 'pt-BR': 'Autoridade' },
  state: { en: 'State', 'pt-BR': 'Estado' },
  principle: { en: 'Principle', 'pt-BR': 'Princípio' },
  abilities: { en: 'Core abilities', 'pt-BR': 'Habilidades centrais' },
  assessment: { en: 'Assessment', 'pt-BR': 'Avaliação' },
} satisfies Record<string, Localized>;

function capabilitySystem(kind: Profile['kind'], locale: Locale): Inscription {
  const name = localize(profileNames[kind])[locale];
  const label = locale === 'pt-br' ? 'Capacidade' : 'Capability';
  const summary = Object.hasOwn(systemSummaries, kind) ? systemSummaries[kind as SystemId][locale] : undefined;
  return symbol('systems', kind, label, locale, summary, summary && '#/systems/' + kind)
    ?? { key: kind, label, value: name };
}

function RedactoryInscription({ profile, locale }: { profile: RedactoryProfile; locale: Locale }) {
  const pt = locale === 'pt-br';
  const definition = anchorExcerpts[locale];
  const href = '#/systems/redactory/anchor';
  const rank = (id?: string) => symbol('redactorRanks', id, pt ? 'Posto de Redactor' : 'Redactor rank', locale);
  const add = (key: string, en: string, br: string, value?: Localized, asset?: AssetId): Inscription | undefined =>
    value === undefined ? undefined : { key, asset, label: pt ? br : en, value: localize(value)[locale] };
  const reach = profile.reach && localize(profile.reach).en.toLowerCase().match(/\b(bound|near|working|wide|unmoored)\b/)?.[0];
  const anchorRows = (profile.anchors ?? []).map(anchor => {
    const type = symbol('anchorTypes', anchor.type, pt ? 'Tipo de Anchor' : 'Anchor type', locale, definition.definition, href);
    const depth = symbol('anchorDepths', anchor.depth, pt ? 'Profundidade da Anchor' : 'Anchor depth', locale, definition.depth, href);
    if (type && anchor.depth) type.asset = insignia.get('anchorEmblems')?.get(anchor.depth)?.insignia;
    if (anchor.depth === 'abyssal-review-pending') {
      if (type) type.pending = true;
      if (depth) depth.pending = true;
    }
    return [type, depth, rank(anchor.rank), add('reading', 'Anchor reading', 'Leitura da Anchor', anchor.reading)]
      .filter(item => item !== undefined);
  });
  const multiAnchor = anchorRows.length > 1;
  const rows = [
    capabilitySystem('redactory', locale),
    ...(multiAnchor ? [] : anchorRows.flat()),
    add('tradition', 'Tradition', 'Tradição', profile.tradition),
    rank(profile.rank),
    add('training', 'Training', 'Formação', profile.training),
    add('mark', 'Mark', 'Mark', profile.mark === 'open' ? 'Open Mark' : profile.mark?.toString(),
      insignia.get('redactorMarks')?.get(String(profile.mark))?.insignia),
    add('reach', 'Reach', 'Alcance', profile.reach, reach ? insignia.get('reachNotations')?.get(reach)?.insignia : undefined),
    add('status', 'Registry status', 'Situação no registro', profile.status),
    add('restrictions', 'Restrictions', 'Restrições', profile.restrictions),
  ].filter(item => item !== undefined);
  return <><Inscriptions rows={rows} label="Redactory" locale={locale}/>
    {multiAnchor && <div className="anchor-inscriptions">{anchorRows.map(group =>
      <Inscriptions key={group[0].key} rows={group} label={group[0].value} locale={locale}/>)}</div>}</>;
}

function CapabilityInscription({ profile, locale }: { profile: Profile; locale: Locale }) {
  if (profile.kind === 'redactory') return <RedactoryInscription profile={profile} locale={locale}/>;
  const rows = [capabilitySystem(profile.kind, locale)];
  for (const key of Object.keys(profileFields) as (keyof typeof profileFields)[]) {
    const value = (profile as Partial<Record<typeof key, Localized | Localized[]>>)[key];
    if (value === undefined) continue;
    rows.push({
      key,
      label: localize(profileFields[key])[locale],
      value: (Array.isArray(value) ? localizeList(value) : localize(value))[locale],
    });
  }
  return <Inscriptions rows={rows} label={rows[0].value} locale={locale}/>;
}

export function ArchivalInsignia({ character, locale }: { character: Character; locale: Locale }) {
  const profiles = character.classifications?.profiles;
  if (!profiles?.length) return null;
  return <div className="capability-profiles">
    {profiles.map((profile, index) => <CapabilityInscription key={index} profile={profile} locale={locale}/>)}
  </div>;
}

function Inscriptions({ rows, label, locale }: { rows: Inscription[]; label: string; locale: Locale }) {
  if (!rows.length) return null;
  return <ul className="archival-insignia" aria-label={label}>
    {rows.map(({ key, label, value, asset, pending, detail, href }) => {
      const identity = <span>
        <small className="exam-label">{label}{asset && <span aria-hidden="true" className={pending ? 'insignia-pending' : undefined}>
          <PublicationSymbol key={asset} asset={asset} size={18}/>
        </span>}</small><strong>{value}</strong>
      </span>;
      return <li key={key}>{detail ? <details><summary className="pearl-interaction">{identity}</summary><p>{detail}</p>
        {href && <a className="system-reference pearl-interaction pearl-text" href={href}>{locale === 'pt-br' ? 'Consultar registro' : 'Read record'} ↗</a>}
      </details> : <div>{identity}</div>}</li>;
    })}
  </ul>;
}
