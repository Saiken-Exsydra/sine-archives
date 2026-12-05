import { resolveDiveLesson, type DiveLessonId } from './apocachynthion/dive/curriculum';
import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { SystemId } from './content';

export const academyPath = '/systems/redactory';
export const systemsArchivePath = '/systems/archive';
export const divePath = `${academyPath}?section=dive`;
const diveLessonPath = divePath + '&lesson=';
export { diveLessonIds, type DiveLessonId } from './apocachynthion/dive/curriculum';

export type AcademyView = 'threshold' | 'dive' | 'instruments' | 'library' | DiveLessonId;

export type Location = { publicationId?: string; characterId?: string; section?: string; domain?: 'characters' | 'history'; home: boolean; system: SystemId | null; anchor: boolean; valid: boolean; academy?: AcademyView; systemsArchive?: true; placeholder?: 'divination' | 'bloom' };
export function parseLocation(hash: string): Location {
  // A dossier can carry one document-local heading inside its hash route.
  const routeHash = hash.replace(/(\/dossier)\?heading=[^#]*$/, '$1');
  const path = routeHash.replace(/^#/, '').replace(/\/$/, '') || '/';
  if (path === '/' || path === 'archive-index' || path === '/soundtracks') return { home: true, system: null, anchor: false, valid: true };
  const character = path.match(/^\/characters(?:\/([a-z0-9-]+)(?:\/([a-z]+))?)?$/);
  if (character) return { domain: 'characters', characterId: character[1], section: character[2], home: false, system: null, anchor: false, valid: true };
  if (path === '/history') return { domain: 'history', home: false, system: null, anchor: false, valid: true };
  if (path === '/systems') return { home: false, system: null, anchor: false, valid: true };
  if (path === '/systems/divination/threshold' || path === '/systems/bloom/threshold') return { home: false, system: null, anchor: false, valid: true, placeholder: path.includes('/divination/') ? 'divination' : 'bloom' };
  if (path === systemsArchivePath) return { home: false, system: null, anchor: false, valid: true, systemsArchive: true };
  const publication = path.match(/^\/systems\/redactory\/library\/([a-z0-9-]+)(?:\?heading=[^#]*)?$/);
  if (publication) return { home: false, system: 'redactory', anchor: false, valid: true, academy: 'library', publicationId: publication[1] };
  const academy = path === academyPath ? 'threshold' : path === divePath ? 'dive'
    : path === `${academyPath}/instruments` ? 'instruments' : path === `${academyPath}/library` ? 'library'
    : path.startsWith(diveLessonPath) ? resolveDiveLesson(path.slice(diveLessonPath.length)) : undefined;
  if (academy) return { home: false, system: 'redactory', anchor: false, valid: true, academy };
  const match = path.match(/^\/systems\/(redactory|divination|bloom)(\/anchor)?$/);
  if (!match || (match[2] && match[1] !== 'redactory')) return { home: false, system: null, anchor: false, valid: false };
  return { home: false, system: match[1] as SystemId, anchor: Boolean(match[2]), valid: true };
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
