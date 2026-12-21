import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { usePublishFrameState } from '../chrome/frameState';
import { SiNECircularEmblem } from '../chrome/SiNECircularEmblem';
import { SymbolImage } from './ExaminationInsignia';
import { SiNEFileTab, SiNEDiamond, SiNERecordSeal, SiNERegistrationMark } from '../chrome/markers';
import { characterPosition, characterRefCode, characterNumber, filedImperialYear, primaryAffiliationSummary, parseFocalPoint } from './recordMeta';
import { useLocale } from '../site';
import { imageProps, imageReady } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { parseLocation } from '../navigation';
import { characterHref, characters, featuredCharacter, type Character, type CharacterRoute } from './characters';
import { IndividualRegistry, dismissRegistry, openRegistry, selectRegistryCharacter, useRegistryOpen, type RegistryPosition } from './IndividualRegistry';
import { ExaminationNavigation, ExaminationReading } from './Examination';
import { DossierSurface } from './DossierSurface';
import { SingularityDossier } from './SingularityDossier';
import { CharacterName, CharacterThreshold } from './CharacterThreshold';
import './characters.css';
import './examination.css';
import './dossier.css';
import './singularity.css';
import './examination-wide.css';

const registryPreloads = new Set([...characters.slice(0, 3), ...characters.slice(-3)]);
const wideExamination = '(min-width: 1000px) and (min-aspect-ratio: 2/1)';
const tallDesktop = '(min-width: 701px) and (max-aspect-ratio: 16/9)';

const rotationMs = 8000;

function useCharacterGallery(active: boolean) {
  const [index, setIndex] = useState(() => characters.indexOf(featuredCharacter));
  const [rotating, setRotating] = useState(false);
  useEffect(() => {
    if (!active || characters.length < 2) return;
    let timer: number | undefined;
    const schedule = () => {
      window.clearInterval(timer);
      setRotating(!document.hidden);
      if (document.hidden) return;
      timer = window.setInterval(() => {
        // A nonzero offset gives every other character the same chance.
        const offset = 1 + Math.floor(Math.random() * (characters.length - 1));
        setIndex(current => (current + offset) % characters.length);
      }, rotationMs);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      document.removeEventListener('visibilitychange', schedule);
      window.clearInterval(timer);
    };
  }, [active]);
  return { person: characters[index], rotating: active && rotating };
}

function FeaturedCaption({ character, hidden = false, outgoing = false, unavailable }: {
  character: Character; hidden?: boolean; outgoing?: boolean; unavailable?: string;
}) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const affiliation = primaryAffiliationSummary(character, locale);
  const { paddedIndex, paddedTotal } = characterPosition(character, characters);
  return <div className={outgoing ? "featured-panel outgoing-caption" : "featured-panel featured-caption"} inert={hidden || outgoing} aria-hidden={hidden || outgoing}
      tabIndex={outgoing ? undefined : 0} role={outgoing ? undefined : "region"} aria-labelledby={outgoing ? undefined : "featured-individual"}>
      <div className="featured-meter mark-meta index-chrome" aria-hidden="true">
        <span />Nº {characterNumber(character, characters)} · {paddedIndex} / {paddedTotal}
      </div>
      <p className="catalog-label index-chrome" id={outgoing ? undefined : "featured-individual"}>{pt ? 'Pessoa em destaque' : 'Featured individual'}</p>
      <div className="featured-identity">
        <CharacterName name={character.name}/>
        <p className="featured-rank" data-identity-travel>{character.designation[locale]}</p>
        {affiliation && <span className="featured-institution index-chrome mark-meta" aria-hidden="true">
          {affiliation.emblem === 'sine' ? <SiNECircularEmblem mode="seal" decorative size={12} />
            : affiliation.emblem && <SymbolImage asset={affiliation.emblem} size={16} />}
          {affiliation.label}
        </span>}
        {unavailable && <p role="status">{unavailable}</p>}
      </div>
      <p className="character-summary index-chrome">{character.summary[locale]}</p>
    </div>;
}

export function CharactersShowcase({ active, route, featured }: { active: boolean; href: string; route?: CharacterRoute; featured?: Character }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const expanded = Boolean(route);
  const open = useRegistryOpen();
  const reduced = useMotionPreference();
  const trigger = useRef<HTMLButtonElement>(null);
  const registryPosition = useRef<RegistryPosition | null>(null);
  const registryReveal = useRef<string[] | undefined>(undefined);
  const [selection, setSelection] = useState<{ person: Character; reveal: () => string[] | undefined }>();
  const [anticipated, setAnticipated] = useState<Character>();
  const [failedPreloads, setFailedPreloads] = useState<ReadonlySet<Character['art']>>(() => new Set());
  const intended = open ? selection : undefined;
  const rotation = useCharacterGallery(active && !expanded && !featured);
  const requested = intended?.person ?? route?.character ?? featured ?? rotation.person;
  useLayoutEffect(() => {
    if (open) registryReveal.current = undefined;
    else {
      setSelection(undefined);
      setAnticipated(undefined);
    }
  }, [open]);
  const requestedSection = intended ? 'overview' : route?.section ?? 'overview';
  const [presentation, setPresentation] = useState<{
    character: CharacterRoute['character']; previous?: CharacterRoute['character']; failed?: boolean;
  }>(() => ({ character: requested }));
  const { character, previous, failed } = presentation;
  // Back during a fade can restore the still-mounted, already decoded environment.
  if (!intended && previous === requested) setPresentation({ character: requested });
  const pending = character !== requested;
  const [view, setView] = useState({ expanded, returning: false });
  const featuredHandoff = !expanded && view.returning && (pending || Boolean(previous));
  if (view.expanded !== expanded || (view.returning && !featuredHandoff)) {
    setView({ expanded, returning: !expanded && view.expanded && pending });
  }
  const featuredPending = featuredHandoff && pending;
  const [fadingTo, setFadingTo] = useState<Character>();
  const gallery = !expanded && !featuredHandoff && !reduced;
  const fadingOut = gallery && pending && fadingTo === requested;
  const fadingIn = gallery && !pending && Boolean(previous);
  const images = useRef(new Map<string, HTMLImageElement>());
  const lastSection = useRef(requestedSection);
  const section = pending || !expanded ? lastSection.current : requestedSection;
  useLayoutEffect(() => { lastSection.current = section; }, [section]);
  useLayoutEffect(() => {
    const incoming = images.current.get(requested.id);
    if (!pending || !incoming) return;
    const controller = new AbortController();
    let swapTimer: number | undefined;
    function settle(unavailable: boolean) {
      if (controller.signal.aborted || (!expanded && parseLocation(location.hash).domain === 'characters')) return;
      const reveal = intended && !unavailable && !reduced ? intended.reveal() : undefined;
      if (intended) {
        registryReveal.current = reveal;
        if (!selectRegistryCharacter(characterHref(intended.person.id))) {
          registryReveal.current = undefined;
          return;
        }
      }
      setPresentation({ character: requested, failed: unavailable,
        previous: reveal || failed || unavailable ? undefined : character });
    }
    imageReady(incoming, controller.signal).then(() => {
      if (controller.signal.aborted) return;
      if (!gallery || failed) { settle(false); return; }
      setFadingTo(requested);
      swapTimer = window.setTimeout(() => settle(false), motionTokens.selection * 1000);
    }, () => settle(true));
    return () => {
      controller.abort();
      window.clearTimeout(swapTimer);
      setFadingTo(undefined);
    };
  }, [requested, character, failed, pending, intended, expanded, reduced, gallery]);
  const title = useRef<HTMLHeadingElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const identity = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const territory = caption.current;
    const heading = identity.current;
    if (!territory || !heading) return;
    // Keep a usable reading area when the identity takes up most of the viewport.
    const update = () => territory.toggleAttribute('data-scroll-all', territory.clientHeight - heading.offsetHeight < 112);
    const resize = new ResizeObserver(update);
    resize.observe(territory);
    resize.observe(heading);
    update();
    return () => {
      resize.disconnect();
      territory.removeAttribute('data-scroll-all');
    };
  }, []);
  useLayoutEffect(() => {
    if (expanded) document.title = character.name + ' · SiNE Archives';
  }, [character, expanded]);
  useLayoutEffect(() => {
    if (expanded) title.current?.focus({ preventScroll: true });
  }, [expanded]);
  const edition = character.dossier;
  const singularity = character.anomaly === 'singularity';
  const dossier = Boolean(route?.dossier && (edition || singularity) && !pending);
  const dossierEntry = useRef<HTMLAnchorElement>(null);
  const dossierClose = useRef<HTMLAnchorElement>(null);
  const wasReading = useRef(false);
  useLayoutEffect(() => {
    if (route?.dossier && !pending && !edition && !singularity) {
      history.replaceState(null, '', characterHref(character.id, section));
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    if (dossier) dossierClose.current?.focus({ preventScroll: true });
    else if (wasReading.current && route) {
      const target = dossierEntry.current ?? title.current;
      target?.focus({ preventScroll: true });
    }
    wasReading.current = dossier;
  }, [dossier, route?.dossier, pending, edition, singularity, character.id, section]);
  const domain = pt ? 'Personagens' : 'Characters';
  const examined = featuredHandoff && previous ? previous : character;
  const number = characterNumber(examined, characters);
  const { paddedIndex, paddedTotal } = characterPosition(examined, characters);
  const year = filedImperialYear(examined);
  usePublishFrameState(expanded && !dossier ? {
    focal: parseFocalPoint(examined.focal),
    sideLabel: singularity
      ? (pt ? 'DIVERGÊNCIA NO ÍNDICE — SEM REGISTRO' : 'INDEX DISCREPANCY — UNINDEXED')
      : (pt ? 'REGISTRO DE INDIVÍDUOS — FICHA ' : 'REGISTRY OF INDIVIDUALS — FILE ') + number,
    statusOverride: singularity ? (pt ? 'ANOMALIA // SINGULARIDADE' : 'ANOMALY // SINGULARITY') : undefined,
  } : active && !expanded ? { focal: parseFocalPoint(character.focal) } : undefined);
  const unavailable = pt ? 'Ilustração indisponível.' : 'Artwork unavailable.';
  const layers: Character[] = [];
  if (previous && previous !== requested) layers.push(previous);
  if (!failed) layers.push(character);
  if (pending) layers.push(requested);
  const shown = new Set(layers);
  if (expanded) {
    // Keep the exact responsive element mounted when its layer becomes visible.
    const staged = new Set([character.art, ...layers.map(person => person.art)]);
    for (const person of anticipated ? [...registryPreloads, anticipated] : registryPreloads) {
      if (staged.has(person.art) || failedPreloads.has(person.art)) continue;
      staged.add(person.art);
      layers.push(person);
    }
  }
  return <CharacterThreshold className="exhibition character-exhibit" expanded={expanded} reduced={reduced}
    subject={dossier || featuredHandoff || (expanded && pending) ? undefined : character.id}
    data-anomaly={examined.anomaly}
    data-rotating={rotation.rotating ? '' : undefined}
    style={{ '--gallery-cycle': rotationMs + 'ms' } as CSSProperties}
    data-gallery-fade={fadingOut ? 'out' : fadingIn ? 'in' : undefined}
    data-dossier={dossier} data-section={section} data-registry={open && expanded}
    data-featured-pending={featuredPending} data-featured-handoff={featuredHandoff}>
    {layers.map(person => {
      const hidden = !shown.has(person);
      const fetchPriority = !hidden && expanded ? 'high' : hidden && person !== anticipated ? 'low' : 'auto';
      const image = imageProps(person.art, '100vw', '');
      const ratio = image.width / image.height;
      return <m.div key={person.id} hidden={hidden} className="character-artwork" aria-hidden="true"
          style={{ '--art-ratio': ratio } as CSSProperties}
          initial={false} animate={{ opacity: pending && person === requested && !fadingOut ? 0 : 1 }}
          transition={{ duration: reduced || registryReveal.current || (pending && person === requested && !fadingOut) ? 0 : fadingOut || fadingIn ? motionTokens.settle : motionTokens.selection, ease: motionTokens.ease }}
          onAnimationComplete={() => {
            if (person === character && previous) setPresentation(current =>
              current === presentation ? { character } : current);
          }}>
        <img hidden={hidden} className={hidden ? undefined : 'scene-art'}
          data-portrait={hidden ? undefined : person.id} {...image}
          sizes={`${wideExamination} ${ratio * 100}dvh, ${tallDesktop} ${ratio * 100}dvh, ${image.sizes}`}
          ref={image => {
            if (!image) return;
            images.current.set(person.id, image);
            return () => { images.current.delete(person.id); };
          }}
          loading={expanded || pending ? 'eager' : 'lazy'} fetchPriority={fetchPriority}
          style={{ '--focal': person.focal ?? 'center', '--mobile-focal': person.mobileFocal ?? person.focal ?? 'center' } as CSSProperties}
          onError={() => {
            if (hidden) setFailedPreloads(assets => new Set([...assets, person.art]));
            else if (person === character) setPresentation({ character, failed: true });
          }}/>
      </m.div>;
    })}
    <div className="character-lighting" aria-hidden="true"/>
    <ExaminationNavigation inert={!expanded || dossier} entryRef={dossierEntry} character={examined} section={section} locale={locale}/>
    <div className="character-caption" ref={caption} inert={!expanded || dossier} aria-hidden={!expanded || dossier}>
      <div className="examination-ghost-file examination-chrome" aria-hidden="true">
        <SiNERegistrationMark variant="crop" />
        <span className="examination-plate-caption mark-note">{pt ? 'Prancha' : 'Plate'} {number}-A · {pt ? 'Ilustração do Archive' : 'Archive illustration'}</span>
        <SiNERecordSeal ring={pt ? 'REGISTRO DE INDIVÍDUOS' : 'REGISTRY OF INDIVIDUALS'} className="examination-seal" />
      </div>
      <div className="character-identity" ref={identity}>
        <div className="examination-file-strip examination-chrome mark-meta" aria-hidden="true">
          {singularity ? <><s>IND-{number}</s><SiNEDiamond />{pt ? 'Anomalia · Singularidade' : 'Anomaly · Singularity'}</> : <>
            <span>{characterRefCode(examined)}</span><SiNEDiamond />
            <span>Nº {number} · {paddedIndex} / {paddedTotal}</span><SiNEDiamond />
            <span>{pt ? 'PT-BR' : 'EN'} ed.</span>
            {year !== undefined && <span className="file-year">{pt ? 'Registro em AI' : 'Filed IY'} {year}</span>}
          </>}
        </div>
        <CharacterName name={examined.name} titleRef={title}/>
        <p className="character-rank" data-identity-travel>{examined.designation[locale]}</p>
        {expanded && failed && <p role="status">{unavailable}</p>}
      </div>
      <ExaminationReading active={expanded} character={examined} section={section} locale={locale}/>
    </div>
    {fadingIn && previous && <FeaturedCaption character={previous} outgoing/>}
    <FeaturedCaption character={character} hidden={expanded || featuredPending}
      unavailable={!expanded && !featuredPending && failed ? unavailable : undefined}/>
    <h2 className="character-domain index-chrome" inert={expanded} aria-hidden={expanded}>
      <SiNEFileTab>
        <a className="pearl-interaction" href={characterHref(character.id)}>
          <span className="pearl-text">{domain}</span>
          <span aria-hidden="true">↗</span>
        </a>
        <span className="file-tab-meta mark-meta" aria-hidden="true">SINE-REG-001 · {pt ? 'Abrir registro' : 'Open registry'}</span>
      </SiNEFileTab>
    </h2>
    <AnimatePresence initial={false}>
      {dossier && singularity && <SingularityDossier key={character.id} character={character} section={section} locale={locale}
        closeRef={dossierClose}/>}
      {dossier && !singularity && edition && <DossierSurface key={character.id} character={character} section={section} locale={locale}
        load={edition} closeRef={dossierClose}/>}
    </AnimatePresence>
    <button inert={!expanded || dossier} aria-hidden={!expanded || dossier} ref={trigger} className="registry-trigger examination-chrome pearl-interaction" aria-haspopup="dialog" aria-expanded={open && expanded}
      onClick={openRegistry}>
      <span className="registry-threshold-mark">
        <i aria-hidden="true"/><span className="pearl-text">{domain}</span>
        <small className="registry-count mark-meta" aria-hidden="true">{characters.length} {pt ? 'registros' : 'records'}</small>
      </span>
    </button>
    <AnimatePresence custom={registryReveal.current} onExitComplete={() => {
      registryReveal.current = undefined;
      trigger.current?.focus({ preventScroll: true });
    }}>
      {route && open && <IndividualRegistry key="registry" current={character} pending={intended?.person} position={registryPosition}
        onFilterChange={() => setSelection(undefined)}
        onAnticipate={person => { if (!registryPreloads.has(person)) setAnticipated(person); }}
        onSelect={(person, reveal) => {
          if (person === character) { setSelection(undefined); dismissRegistry(); return; }
          setSelection(current => current?.person === person ? current : { person, reveal });
        }}/>}
    </AnimatePresence>
  </CharacterThreshold>;
}
