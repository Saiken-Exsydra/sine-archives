import { resolveDiveLesson, type DiveLessonId } from './apocachynthion/dive/curriculum';
import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { SystemId } from './content';
import { archiveView, type ArchiveView } from './infinite-index/archiveRoutes';
import { fleetRoute, type FleetView } from './wvs/routes';
import { terminalRoute, type TerminalView } from './clepsydra/routes';
import { sineRoute, type SineView } from './sine/routes';

export const academyPath = '/systems/redactory';
export const divinationPath = '/systems/divination';
export const divinationViews = ['threshold', 'vessel', 'constellations', 'covenant'] as const;
export type DivinationView = typeof divinationViews[number];
export const bloomPath = '/systems/bloom';
export const bloomFlowersPath = `${bloomPath}?section=flowers`;
export const shoresPath = '/systems/shores';
export const shoresChapters = ['margin', 'crossing', 'paths'] as const;
export type ShoresView = 'coast' | typeof shoresChapters[number];
export { systemsArchivePath } from './infinite-index/archiveRoutes';
export const divePath = `${academyPath}?section=dive`;
const diveLessonPath = divePath + '&lesson=';
export { diveLessonIds, type DiveLessonId } from './apocachynthion/dive/curriculum';

export type AcademyView = 'threshold' | 'dive' | 'instruments' | 'library' | 'book' | DiveLessonId;
export type BloomView = 'threshold' | 'garden' | 'flowers' | 'elementals' | 'lineages';

export type Location = { terminal?: TerminalView; fleet?: FleetView; sine?: SineView; publicationId?: string; characterId?: string; historyEventId?: string; historyEraId?: string; section?: string; domain?: 'characters' | 'history' | 'sine'; home: boolean; system: SystemId | null; anchor: boolean; valid: boolean; academy?: AcademyView; divination?: DivinationView; bloom?: BloomView; systemsArchive?: ArchiveView; shores?: ShoresView };
export function parseLocation(hash: string): Location {
  // A dossier can carry one document-local heading inside its hash route.
  const routeHash = hash.replace(/(\/dossier)\?heading=[^#]*$/, '$1');
  const path = routeHash.replace(/^#/, '').replace(/\/$/, '') || '/';
  if (path === '/' || path === 'archive-index' || path === '/soundtracks') return { home: true, system: null, anchor: false, valid: true };
  const character = path.match(/^\/characters(?:\/([a-z0-9-]+)(?:\/([a-z]+))?)?$/);
  if (character) return { domain: 'characters', characterId: character[1], section: character[2], home: false, system: null, anchor: false, valid: true };
  const terminal = terminalRoute(path);
  // Keep published Clepsydra URLs while returning to its SiNE branch in the Grand Index.
  if (terminal) return { domain: 'sine', terminal, home: false, system: null, anchor: false, valid: true };
  const fleet = fleetRoute(path);
  if (fleet) return { domain: 'history', fleet, home: false, system: null, anchor: false, valid: true };
  const sine = sineRoute(path);
  if (sine) return { domain: 'sine', sine, home: false, system: null, anchor: false, valid: true };
  const history = path.match(/^\/history(?:\/([a-z0-9-]+))?(?:\?era=([a-z0-9-]+))?$/);
  if (history) return { domain: 'history', historyEventId: history[1], historyEraId: history[2], home: false, system: null, anchor: false, valid: true };
  if (path === '/systems') return { home: false, system: null, anchor: false, valid: true };
  const shores = path === shoresPath ? 'coast' : shoresChapters.find(chapter => path === shoresPath + '/' + chapter);
  if (shores) return { home: false, system: null, anchor: false, valid: true, shores };
  const divination = path === divinationPath ? 'threshold' : divinationViews.find(view => path === divinationPath + '/' + view);
  if (divination) return { home: false, system: 'divination', anchor: false, valid: true, divination };
  const bloom = path === bloomPath || path === `${bloomPath}/threshold` ? 'threshold'
    : path === `${bloomPath}/garden` ? 'garden'
    : path === bloomFlowersPath || path === `${bloomPath}/flowers` ? 'flowers'
    : path === `${bloomPath}/elementals` ? 'elementals'
    : path === `${bloomPath}/lineages` ? 'lineages'
    : undefined;
  if (bloom) return { home: false, system: 'bloom', anchor: false, valid: true, bloom };
  const systemsArchive = archiveView(path);
  if (systemsArchive) return { home: false, system: null, anchor: false, valid: true, systemsArchive };
  const publication = path.match(/^\/systems\/redactory\/library\/([a-z0-9-]+)(?:\?heading=[^#]*)?$/);
  if (publication) return { home: false, system: 'redactory', anchor: false, valid: true, academy: 'library', publicationId: publication[1] };
  const academy = path === academyPath ? 'threshold' : path === divePath ? 'dive'
    : path === `${academyPath}/instruments` ? 'instruments'
    : path === `${academyPath}/library` ? 'library'
    : path === `${academyPath}/book` ? 'book'
    : path.startsWith(diveLessonPath) ? resolveDiveLesson(path.slice(diveLessonPath.length)) : undefined;
  if (academy) return { home: false, system: 'redactory', anchor: false, valid: true, academy };
  if (path === `${academyPath}/anchor`) return { home: false, system: 'redactory', anchor: true, valid: true };
  return { home: false, system: null, anchor: false, valid: false };
}
export function useLocation(beforeChange: () => void) {
  const prepare = useRef(beforeChange);
  useLayoutEffect(() => { prepare.current = beforeChange; });
  const subscribe = useCallback((callback: () => void) => {
    const changed = () => { prepare.current(); callback(); };
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);
  return parseLocation(useSyncExternalStore(subscribe, () => window.location.hash, () => '#/'));
}
