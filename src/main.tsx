import { lazy, StrictMode, Suspense, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { ArchiveHome } from './landing/ArchiveHome';
import { rememberVisit } from './landing/sequence';
import { MotionProvider } from './motion/system';
import { characterRoute } from './grand-index/characters';
import { HistoryPage } from './history/HistoryPage';
import { getAppHash, getTurningBranch, subscribeToAppHash } from './systems/passage';
import { SixLeaves } from './grand-index/SixLeaves';
import { loadCorporateRecord, loadTerminal } from './sine/loadBranch';
import { loadNavalAtlas } from './wvs/loadAtlas';
import { parseLocation } from './navigation';
import { useLocale } from './site';
import { SoundProvider } from './soundtracks/Playback';
import { Soundtracks } from './soundtracks/Soundtracks';
import { SiNECircularEmblem } from './chrome/SiNECircularEmblem';
import { SiNEViewportFrame } from './chrome/SiNEViewportFrame';
import './styles.css';
import './chrome/tokens.css';
import './grand-index/pearl-interaction.css';
import './chrome/toggles.css';

import SystemsEntrance from './systems/SystemsEntrance';
const SystemsFallback = lazy(() => import('./systems/SystemsFallback'));
const NavalAtlas = lazy(loadNavalAtlas);
const TelemetryTerminal = lazy(loadTerminal);
const CorporateRecord = lazy(loadCorporateRecord);

// The fan stays mounted while the route beneath it changes.
function BranchPassage() {
  const branch = useSyncExternalStore(subscribeToAppHash, getTurningBranch);
  return branch ? <SixLeaves branch={branch} /> : null;
}

function App() {
  const hash = useSyncExternalStore(subscribeToAppHash, getAppHash);
  const locale = useLocale();
  const { home, domain, fleet, terminal, sine, characterId, historyEventId, historyEraId, section, valid, system, academy, divination, bloom, publicationId, systemsArchive, shores } = parseLocation(hash);
  const returnDomain = useRef('characters');
  const visitedEntrance = useRef(home);
  const hasLeft = useRef(!home);
  useLayoutEffect(() => {
    if (home || (!domain && valid && !system && !systemsArchive)) visitedEntrance.current = true;
    if (home) document.title = 'SiNE Archives';
    else { returnDomain.current = domain ?? 'systems'; hasLeft.current = true; rememberVisit(); }
  }, [home, domain, valid, system, systemsArchive]);
  useLayoutEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const character = domain === 'characters' ? characterRoute(characterId, section) : undefined;
  return home || domain === 'characters' ? <ArchiveHome character={character} atIndex={hash === '#archive-index' || Boolean(character)} returning={hasLeft.current} returnDomain={returnDomain.current} />
    : domain === 'history' && !fleet && !terminal ? <HistoryPage eventId={historyEventId} eraId={historyEraId} />
    : <Suspense fallback={
        <main className="sine-calibration-fallback" aria-busy="true">
          <div className="sine-calibration-inner">
            <SiNECircularEmblem mode="loading" size={40} decorative />
            <span className="sine-calibration-label">{locale === 'pt-br' ? 'CALIBRANDO // ARCHIVE' : 'CALIBRATING // ARCHIVE'}</span>
          </div>
        </main>
      }>{sine || terminal ? <div className="sine-page">
        {terminal ? <TelemetryTerminal view={terminal} /> : <CorporateRecord view={sine!} />}
      </div> : fleet ? <NavalAtlas view={fleet} /> : academy || divination || bloom || (valid && !system)
      ? <SystemsEntrance academy={academy} divination={divination} bloom={bloom} publicationId={publicationId} archive={systemsArchive} shores={shores} /> : <SystemsFallback fromHome={visitedEntrance.current} />}</Suspense>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><MotionProvider><SoundProvider><App /><Soundtracks /><SiNEViewportFrame /><BranchPassage /></SoundProvider></MotionProvider></StrictMode>);
