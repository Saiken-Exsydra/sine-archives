import { useLayoutEffect, useRef, useState } from 'react';
import { prepareImage } from '../images/publication';
import { Atlas } from '../infinite-index/atlas';
import type { AcademyView } from '../navigation';
import { Apocachynthion } from './Apocachynthion';

export default function SystemsEntrance({ academy, publicationId }: { academy?: AcademyView; publicationId?: string }) {
  const index = !academy;
  const [hasIndex, setHasIndex] = useState(index);
  const hasVisitedAcademy = useRef(Boolean(academy));
  const indexSurface = useRef<HTMLDivElement>(null);
  const indexScroll = useRef(0);

  useLayoutEffect(() => {
    if (academy) hasVisitedAcademy.current = true;
    if (index) setHasIndex(true);
  }, [academy, index]);

  useLayoutEffect(() => {
    if (!index) return;
    const surface = indexSurface.current!;
    const controller = new AbortController();
    if (!surface.hasAttribute('data-passage-ready')) {
      void prepareImage('apocachynthion-emblem', '240px', controller.signal).then(() => {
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
      <Atlas edition="nacre" published active={index} returningToRedactory={hasVisitedAcademy.current} />
    </div>}
    {academy && <Apocachynthion view={academy} publicationId={publicationId} />}
  </div>;
}
