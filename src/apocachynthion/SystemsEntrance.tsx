import { use, useLayoutEffect, useRef, useState } from 'react';
import { prepareImage } from '../images/publication';
import { ArchiveEntry } from '../infinite-index/ArchiveEntry';
import { Atlas } from '../infinite-index/atlas';
import { LoadedBloom, loadBloom } from '../bloom/loadBloom';
import type { AcademyView, BloomView } from '../navigation';
import { LoadedAcademy, loadAcademy } from './loadAcademy';

function AcademyRoom(props: { view: AcademyView; publicationId?: string }) {
  const Academy = LoadedAcademy ?? use(loadAcademy());
  return <Academy {...props} />;
}

function BloomRoom(props: { view: BloomView }) {
  const Bloom = LoadedBloom ?? use(loadBloom());
  return <Bloom {...props} />;
}

export default function SystemsEntrance({ academy, bloom, publicationId, archive, placeholder }: {
  academy?: AcademyView;
  bloom?: BloomView;
  publicationId?: string;
  archive?: boolean;
  placeholder?: 'divination';
}) {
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
    window.scrollTo(0, indexScroll.current);
    const remember = () => { indexScroll.current = window.scrollY; };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [index]);

  return <div className="academy-family">
    {(index || hasIndex) && <div ref={indexSurface} hidden={!index}>
      <Atlas published active={index} returnFocus={returnFocus.current} />
    </div>}
    {academy && <AcademyRoom view={academy} publicationId={publicationId} />}
    {bloom && <BloomRoom view={bloom} />}
    {(archive || placeholder) && <ArchiveEntry subject={placeholder} />}
  </div>;
}
