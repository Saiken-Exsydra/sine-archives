import { useSyncExternalStore, type RefObject } from 'react';
import { foundationalId, libraryPath, publications } from '../../content/library';
import { divePath } from '../../navigation';
import { useLocale } from '../../site';
import { AcademyFigure } from '../illustrations/AcademyFigure';
import { DiveDepthFigure } from '../illustrations/DiveDepth';
import { DiveOutcomesFigure } from '../illustrations/DiveOutcomes';
import { AssignmentDrawing, ManifestationDrawing, StrikeDrawing } from './hammer-drawings';
import { ScrollSequence, StillSequence } from './IllustratedSequence';
import { lessonCopy } from './lesson-copy';

const narrowLayout = window.matchMedia('(max-width: 760px)');
function subscribeToLayout(update: () => void) {
  narrowLayout.addEventListener('change', update);
  return () => narrowLayout.removeEventListener('change', update);
}

export function JohnDive({ title, scrollCue, surface, reduced }: {
  title: string;
  scrollCue: string;
  surface: RefObject<HTMLDivElement | null>;
  reduced: boolean;
}) {
  const locale = useLocale();
  const text = lessonCopy[locale];
  const narrow = useSyncExternalStore(subscribeToLayout, () => narrowLayout.matches);
  const Sequence = reduced ? StillSequence : ScrollSequence;
  const foundational = publications.find(entry => entry.id === foundationalId && entry.editions[locale]);

  return <article className="dive-lesson" aria-labelledby="dive-assignment">
    <section className="dive-entry dive-frame">
      <div className="dive-entry-grid">
        <div className="dive-intro dive-prose">
          <h2 className="dive-eyebrow" id="academy-dive-title" tabIndex={-1}>{title}</h2>
          <div data-dive-lesson="redactory">
            <h3 id="dive-assignment" className="dive-display dive-display--opening" tabIndex={-1}>{text.exercise}</h3>
            <p>{text.assignment}</p>
            <p>{text.redactory}</p>
          </div>
        </div>
        <AcademyFigure title={text.benchTitle} caption={text.benchCaption} className="dive-bench-figure">
          <div className="dive-bench-drawing">
            <AssignmentDrawing label={text.benchTitle} description={text.benchDescription} />
            <span aria-hidden="true" className="dive-bench-nail">{text.nail}</span>
            <span aria-hidden="true" className="dive-bench-wood">{text.wood}</span>
          </div>
        </AcademyFigure>
        <div className="dive-anchor dive-prose" data-dive-lesson="anchor-line">
          <h4 tabIndex={-1}>{text.anchorTitle}</h4>
          <p>{text.anchor}</p>
        </div>
      </div>
      <div className="dive-surface-approach" data-dive-light=".09" aria-hidden="true" />
      <a className="dive-cue pearl-interaction" href={'#' + divePath + '&lesson=entering'} data-academy-section="entering">
        <span className="pearl-text">{scrollCue}</span><span className="academy-arrow" aria-hidden="true" />
      </a>
    </section>

    <section className="dive-entry-water dive-frame" data-dive-lesson="entering" data-dive-light=".46">
      <div className="dive-prose">
        <h3 className="dive-display" tabIndex={-1}>{text.enteringTitle}</h3>
        <p>{text.entering}</p>
        <p>{text.metaphor}</p>
      </div>
    </section>

    <section className="dive-depth dive-frame dive-passage" data-dive-lesson="depth" data-dive-light=".72">
      <div className="dive-prose">
        <h3 className="dive-display" tabIndex={-1}>{text.depthTitle}</h3>
        <p>{text.depth}</p>
        <p>{text.depthExample}</p>
      </div>
      <DiveDepthFigure />
    </section>

    <section className="dive-manifestation dive-frame dive-passage" data-dive-lesson="routing" data-dive-light=".8">
      <h3 className="dive-display" tabIndex={-1}>{text.manifestTitle}</h3>
      <Sequence surface={surface} narrow={narrow} beats={text.manifest} title={text.manifestFigure}
        caption={text.manifestCaption} stageLabel={text.stage}
        drawing={position => <ManifestationDrawing position={position} label={text.manifestFigure} description={text.manifestDescription} />} />
    </section>

    <section className="dive-workbench dive-frame dive-passage" data-dive-light=".8">
      <h3 className="dive-display">{text.workTitle}</h3>
      <Sequence surface={surface} narrow={narrow} title={text.workFigure} stageLabel={text.stage}
        beats={[{ ...text.work[0], lesson: 'strike' }, { ...text.work[1], lesson: 'release' }]}
        drawing={position => <StrikeDrawing position={position} label={text.workFigure} description={text.workDescription} />} />
    </section>

    <section className="dive-return dive-frame" data-dive-lesson="return" data-dive-light=".36">
      <div className="dive-prose">
        <h3 className="dive-display" tabIndex={-1}>{text.returnTitle}</h3>
        <p>{text.return}</p>
        <p className="dive-complete" data-dive-light="0">{text.complete}</p>
      </div>
    </section>

    <section className="dive-safety" data-dive-lesson="limits">
      <div className="dive-frame">
        <div className="dive-prose">
          <h3 className="dive-display" tabIndex={-1}>{text.limitsTitle}</h3>
          <p>{text.limits}</p>
        </div>
        <DiveOutcomesFigure lesson />
        <p className="dive-note">{text.help}</p>
      </div>
    </section>

    <section className="dive-reading dive-frame dive-passage" data-dive-lesson="reading">
      <div className="dive-prose">
        <h3 className="dive-display" tabIndex={-1}>{text.readingTitle}</h3>
        {foundational && <p>{text.reading}</p>}
      </div>
      <div className="dive-reading-links">
        {foundational && <a className="pearl-interaction" href={'#' + libraryPath + '/' + foundational.id}>
          <span className="pearl-text">{text.openIndex}</span><span className="academy-arrow" aria-hidden="true" />
        </a>}
        <a className="pearl-interaction" href={'#' + libraryPath}>
          <span className="pearl-text">{text.library}</span><span className="academy-arrow" aria-hidden="true" />
        </a>
      </div>
    </section>
  </article>;
}
