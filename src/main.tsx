import { lazy, StrictMode, Suspense, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { ArchiveHome } from './landing/ArchiveHome';
import { rememberVisit } from './landing/sequence';
import { MotionProvider } from './motion/system';
import { characterRoute } from './grand-index/characters';
import { DomainPage } from './grand-index/DomainPage';
import { getAppHash, subscribeToAppHash } from './apocachynthion/passage';
import { parseLocation } from './navigation';
import { useLocale } from './site';
import { SoundProvider } from './soundtracks/Playback';
import { SoundtrackToggle } from './soundtracks/SoundtrackControl';
import { Soundtracks } from './soundtracks/Soundtracks';
import './styles.css';

import SystemsEntrance from './apocachynthion/SystemsEntrance';
const Systems = lazy(() => import('./Systems'));
function App() {
  const hash = useSyncExternalStore(subscribeToAppHash, getAppHash);
  const locale = useLocale();
  const { home, domain, characterId, section, valid, system, academy, publicationId, systemsArchive, placeholder } = parseLocation(hash);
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
    : domain ? <DomainPage domain={domain} />
    : <Suspense fallback={<main aria-busy="true" />}>{academy || (valid && !system)
      ? <SystemsEntrance academy={academy} publicationId={publicationId} archive={systemsArchive} placeholder={placeholder} /> : <Systems fromHome={visitedEntrance.current} />}</Suspense>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><MotionProvider><SoundProvider><App /><SoundtrackToggle floating /><Soundtracks /></SoundProvider></MotionProvider></StrictMode>);
