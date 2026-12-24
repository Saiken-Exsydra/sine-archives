import { useMemo, type ReactNode } from 'react';
import { Cover } from './Cover';
import { DraftingBench } from './DraftingBench';
import { AnchorLesson } from './AnchorLesson';
import { createPrintCache, FolioContext } from './Folio';
import { DepthLesson } from './DepthLesson';
import { Drowning, Sinking, Synchronization } from './ReturnPlates';
import { EndOfDive } from './EndOfDive';
import './folio.css';

export function JohnDive({
  title,
  scrollCue,
  reduced,
  active,
  returnLink,
}: {
  title: string;
  scrollCue: string;
  reduced: boolean;
  active: boolean;
  returnLink: ReactNode;
}) {
  const getPrint = useMemo(createPrintCache, []);
  return (
    <article className="dive-lesson" aria-labelledby="academy-dive-title">
      <FolioContext.Provider value={{ active, reduced, getPrint }}>
        <div className="dive-folio" data-reduced={reduced}>
          <Cover title={title} scrollCue={scrollCue} />
          <div className="paper">
            {['left', 'right'].map((side) => (
              <svg key={side} className={'corner ' + side} aria-hidden="true" viewBox="0 0 90 90">
                <path
                  d="M0 90V0H90M0 54 54 0M10 85V10H85M0 34 34 0M0 0 36 36M4 63 25 42 42 42 42 25 63 4"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.2"
                />
                <path d="M29 36 36 29 43 36 36 43Z" fill="currentColor" />
              </svg>
            ))}
            <DraftingBench />
            <AnchorLesson />
            <DepthLesson />
            <Sinking />
            <Drowning />
            <Synchronization />
            <EndOfDive returnLink={returnLink} />
          </div>
        </div>
      </FolioContext.Provider>
    </article>
  );
}
