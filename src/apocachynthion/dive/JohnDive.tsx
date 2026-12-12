import { useId, useState, useSyncExternalStore, type RefObject } from 'react';
import { divePath } from '../../navigation';
import { useLocale } from '../../site';
import { AcademyFigure } from '../illustrations/AcademyFigure';
import { DiveDepthFigure } from '../illustrations/DiveDepth';
import { DiveDrowningStudy } from '../illustrations/DiveDrowningStudy';
import { DiveSinkingStudy } from '../illustrations/DiveSinkingStudy';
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
  const [techNoteOpen, setTechNoteOpen] = useState(false);
  const techNoteId = useId();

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
          <div className="dive-tech-note" data-open={techNoteOpen}>
            <button
              type="button"
              className="dive-tech-trigger"
              aria-expanded={techNoteOpen}
              aria-controls={techNoteId}
              onClick={() => setTechNoteOpen(open => !open)}>
              <span className="dive-tech-mark" aria-hidden="true">{techNoteOpen ? '−' : '+'}</span>
              <span>{text.anchorTechTrigger}</span>
            </button>
            <div id={techNoteId} className="dive-tech-drawer" hidden={!techNoteOpen}>
              <p>{text.anchorTechNote}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="dive-surface-approach" data-dive-light=".09" data-dive-mood="0" data-dive-strata="0" aria-hidden="true" />
      <a className="dive-cue pearl-interaction" href={'#' + divePath + '&lesson=entering'} data-academy-section="entering">
        <span className="pearl-text">{scrollCue}</span><span className="academy-arrow" aria-hidden="true" />
      </a>
    </section>

    <section className="dive-entry-water dive-frame" data-dive-lesson="entering" data-dive-light=".46" data-dive-mood="0" data-dive-strata="0">
      <div className="dive-prose">
        <h3 className="dive-display" tabIndex={-1}>{text.enteringTitle}</h3>
        <p>{text.entering}</p>
        <p>{text.metaphor}</p>
      </div>
    </section>

    <section className="dive-depth dive-frame dive-passage" data-dive-lesson="depth" data-dive-light=".72" data-dive-mood="0" data-dive-strata="0">
      <div className="dive-prose">
        <h3 className="dive-display" tabIndex={-1}>{text.depthTitle}</h3>
        <p>{text.depth}</p>
        <p>{text.depthExample}</p>
      </div>
      <DiveDepthFigure />
    </section>

    <section className="dive-manifestation dive-frame dive-passage" data-dive-lesson="routing" data-dive-light=".8" data-dive-mood="0" data-dive-strata="0">
      <h3 className="dive-display" tabIndex={-1}>{text.manifestTitle}</h3>
      <Sequence surface={surface} narrow={narrow} beats={text.manifest} title={text.manifestFigure}
        caption={text.manifestCaption} stageLabel={text.stage}
        drawing={position => <ManifestationDrawing position={position} label={text.manifestFigure} description={text.manifestDescription} />} />
    </section>

    <section className="dive-workbench dive-frame dive-passage" data-dive-light=".8" data-dive-mood="0" data-dive-strata="0">
      <h3 className="dive-display">{text.workTitle}</h3>
      <Sequence surface={surface} narrow={narrow} title={text.workFigure} stageLabel={text.stage}
        beats={[{ ...text.work[0], lesson: 'strike' }, { ...text.work[1], lesson: 'release' }]}
        drawing={position => <StrikeDrawing position={position} label={text.workFigure} description={text.workDescription} />} />
    </section>

    <section className="dive-return dive-frame" data-dive-lesson="return" data-dive-light=".84" data-dive-mood=".22" data-dive-strata="0">
      <div className="dive-prose">
        <h3 className="dive-display" tabIndex={-1}>{text.returnTitle}</h3>
        <p>{text.return}</p>
        <p className="dive-complete">{text.complete}</p>
      </div>
    </section>

    <section className="dive-sinking-zone dive-frame dive-passage" data-dive-lesson="limits" data-dive-light=".88" data-dive-mood="1" data-dive-strata="0">
      <div className="dive-sinking-grid">
        <div className="dive-sinking-copy">
          <div className="dive-prose">
            <h3 className="dive-display" tabIndex={-1}>{text.limitsTitle}</h3>
            <p>{text.limits}</p>
          </div>
          <div className="dive-sinking-detail dive-prose" data-dive-lesson="sinking">
            <h4 tabIndex={-1}>{text.sinkingTitle}</h4>
            <p>{text.sinking}</p>
          </div>
        </div>
        <div className="dive-sinking-visual">
          <DiveSinkingStudy />
        </div>
      </div>
    </section>

    <section className="dive-drowning-zone dive-frame dive-passage" data-dive-lesson="drowning" data-dive-light=".94" data-dive-mood="2" data-dive-strata="0">
      <div className="dive-drowning-grid">
        <div className="dive-prose">
          <h3 className="dive-display dive-abyss-display" tabIndex={-1}>{text.drowningTitle}</h3>
          <p>{text.drowning}</p>
        </div>
        <div className="dive-drowning-visual">
          <DiveDrowningStudy />
        </div>
      </div>
    </section>

    <section className="dive-void-panel dive-frame" data-dive-lesson="void" data-dive-light=".99" data-dive-mood="3" data-dive-strata="0">
      <div className="dive-void-copy">
        <h3 className="dive-void-heading" tabIndex={-1}>{text.voidTitle}</h3>
        <p>{text.voidLine}</p>
        <p className="dive-void-cue">{text.voidCue}</p>
        <div className="dive-void-drop" aria-hidden="true">
          <span className="dive-void-line" />
          <span className="dive-void-arrow" />
        </div>
      </div>
    </section>

    <section className="dive-strata-floor dive-frame" data-dive-lesson="shores" data-dive-light="1" data-dive-mood="3" data-dive-strata="1">
      <div className="dive-prose">
        <p className="dive-abyss-eyebrow">{text.shoresEyebrow}</p>
        <h3 className="dive-display dive-abyss-display dive-strata-display" tabIndex={-1}>{text.shoresTitle}</h3>
        <p>{text.shores}</p>
        <p className="dive-shores-warning">{text.shoresDetail}</p>
      </div>
    </section>
  </article>;
}
