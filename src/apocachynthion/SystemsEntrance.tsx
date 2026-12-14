import { lazy, useLayoutEffect, useRef, useState } from 'react';
import { prepareImage } from '../images/publication';
import { ShoresEntry } from '../eroding-folio/Shoreline';
import { ArchiveEntry } from '../infinite-index/ArchiveEntry';
import { ErodingFolioIndex } from '../eroding-folio/ErodingFolioIndex';
import { LoadedBloom, loadBloom } from '../bloom/loadBloom';
import type { AcademyView, BloomView } from '../navigation';
import { LoadedAcademy, loadAcademy } from './loadAcademy';
import './SystemsEntrance.css';

// Cold visits suspend. A preloaded room must render synchronously for the view-transition snapshot.
const LazyAcademy = lazy(async () => ({ default: await loadAcademy() }));
const LazyBloom = lazy(async () => ({ default: await loadBloom() }));

export default function SystemsEntrance({ academy, bloom, publicationId, archive, placeholder }: {
  academy?: AcademyView;
  bloom?: BloomView;
  publicationId?: string;
  archive?: boolean;
  placeholder?: 'divination' | 'shores';
}) {
  const AcademyRoom = LoadedAcademy ?? LazyAcademy;
  const BloomRoom = LoadedBloom ?? LazyBloom;
  const destination = placeholder ?? (archive ? 'archive' : academy ? 'redactory' : bloom ? 'bloom' : undefined);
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
    {bloom && <BloomRoom view={bloom} />}
    {placeholder === 'shores' ? <ShoresEntry /> : (archive || placeholder) && <ArchiveEntry subject={placeholder} />}
  </div>;
}
