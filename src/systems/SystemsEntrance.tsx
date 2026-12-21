import { lazy, useLayoutEffect, useRef, useState } from 'react';
import { prepareImage } from '../images/publication';
import { LoadedShores, loadShores } from '../shores/loadShores';
import { LoadedArchive, loadArchive } from '../infinite-index/loadArchive';
import type { ArchiveView } from '../infinite-index/archiveRoutes';
import { ErodingFolioIndex } from '../eroding-folio/ErodingFolioIndex';
import { LoadedBloom, loadBloom } from '../bloom/loadBloom';
import { LoadedDivination, loadDivination } from '../divination/loadDivination';
import type { AcademyView, BloomView, DivinationView, ShoresView } from '../navigation';
import { LoadedAcademy, loadAcademy } from '../apocachynthion/loadAcademy';
import './SystemsEntrance.css';

// Cold visits suspend. A preloaded room must render synchronously for the view-transition snapshot.
const LazyAcademy = lazy(async () => ({ default: await loadAcademy() }));
const LazyBloom = lazy(async () => ({ default: await loadBloom() }));
const LazyDivination = lazy(async () => ({ default: await loadDivination() }));
const LazyShores = lazy(async () => ({ default: await loadShores() }));
const LazyArchive = lazy(async () => ({ default: await loadArchive() }));

export default function SystemsEntrance({ academy, divination, bloom, publicationId, archive, shores }: {
  academy?: AcademyView;
  divination?: DivinationView;
  bloom?: BloomView;
  publicationId?: string;
  archive?: ArchiveView;
  shores?: ShoresView;
}) {
  const ArchiveEntry = LoadedArchive ?? LazyArchive;
  const AcademyRoom = LoadedAcademy ?? LazyAcademy;
  const BloomRoom = LoadedBloom ?? LazyBloom;
  const DivinationRoom = LoadedDivination ?? LazyDivination;
  const ShoresRoom = LoadedShores ?? LazyShores;
  const destination = shores ? 'shores' : archive ? 'archive' : academy ? 'redactory' : divination ? 'divination' : bloom ? 'bloom' : undefined;
  const index = !destination;
  const [hasIndex, setHasIndex] = useState(index);
  const returnFocus = useRef<typeof destination>(destination);
  const indexSurface = useRef<HTMLDivElement>(null);
  const indexScroll = useRef(0);

  useLayoutEffect(() => {
    if (destination) returnFocus.current = destination;
    if (index) setHasIndex(true);
  }, [destination, index]);

  useLayoutEffect(() => {
    if (!index) return;
    const surface = indexSurface.current!;
    const controller = new AbortController();
    if (!surface.hasAttribute('data-passage-ready')) {
      void Promise.all([
        prepareImage('apocachynthion-emblem', '240px', controller.signal),
        prepareImage('apocachynthion-emblem-monochrome', '240px', controller.signal),
        prepareImage('bloom-emblem', '240px', controller.signal),
      ]).then(() => {
        if (!controller.signal.aborted) surface.dataset.passageReady = '';
      }).catch(() => {});
    }
    return () => controller.abort();
  }, [index]);

  useLayoutEffect(() => {
    if (!index) return;
    const surface = indexSurface.current!;
    const previous = returnFocus.current && surface.querySelector<HTMLAnchorElement>(`[data-destination="${returnFocus.current}"]`);
    window.scrollTo({ top: indexScroll.current, behavior: 'instant' });
    (previous ?? surface.querySelector('h1'))?.focus({ preventScroll: true });
    previous?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const remember = () => { indexScroll.current = window.scrollY; };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [index]);

  return <div className="academy-family">
    {(index || hasIndex) && <div ref={indexSurface} hidden={!index}>
      <ErodingFolioIndex active={index} />
    </div>}
    {academy && <AcademyRoom view={academy} publicationId={publicationId} />}
    {divination && <DivinationRoom view={divination} />}
    {bloom && <BloomRoom view={bloom} />}
    {shores && <ShoresRoom view={shores} />}
    {archive && <ArchiveEntry view={archive} />}
  </div>;
}
