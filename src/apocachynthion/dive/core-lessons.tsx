import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useMotionPreference } from '../../motion/system';
import { bands, lessonCopy } from './lesson-copy';
import { Choices, LessonSection } from './lesson-parts';
import { HammerSpecimen } from './specimens';

type Lesson = (typeof lessonCopy)[keyof typeof lessonCopy];
export function RoutingLesson({ text }: { text: Lesson['routing'] }) {
  const [step, setStep] = useState(0);
  const detail = text.stages[step];

  return <LessonSection id="routing" title={text.title} intro={text.intro}>
    <figure className="dive-route-instrument" data-diagram="routing" data-step={step}>
      <figcaption className="dive-figure-header">
        <span>{text.specimen}</span>
      </figcaption>
      <HammerSpecimen routingStep={step} struck={step === 4} released={step === 4} before={step < 3} dependent />
      <div className="dive-route-controls">
        <div className="dive-readout" aria-live="polite" aria-atomic="true">
          <h4>{detail.heading}</h4>
          <p>{detail.detail}</p>
        </div>
        <Choices legend={text.prompt} labels={text.stages.map(stage => stage.label)} selected={step} choose={setStep} className="dive-route-choices" />
      </div>
    </figure>
    <p className="dive-footnote">{text.context}</p>
  </LessonSection>;
}

export function DepthReachLesson({ text }: { text: Lesson['axes'] }) {
  const [depth, setDepth] = useState(0);
  const [reach, setReach] = useState(0);
  const layer = text.depths[depth];
  const position = {
    '--axis-depth': `${(depth + .5) * 100 / bands.length}%`,
    '--axis-reach': `${reach * 17.5}%`,
  } as CSSProperties;

  return <LessonSection id="depth-reach" title={text.title} intro={text.intro}>
    <div className="dive-axes-instrument">
      <div className="dive-chart" aria-hidden="true">
        <div className="dive-chart-titles"><span>{text.depthLabel}</span><span>{text.reachLabel}</span></div>
        <div className="dive-plot">
          <div className="dive-plot-labels">{bands.map((band, index) =>
            <span key={band} data-selected={depth === index}>{band}</span>)}</div>
          <div className="dive-plot-field" style={position}>
            <div className="dive-plot-bands">{bands.map((band, index) =>
              <span key={band} data-selected={depth === index} />)}</div>
            <span className="dive-plot-guide" />
            <span className="dive-plot-descent" />
            <span className="dive-plot-extension" />
            <span className="dive-plot-anchor" />
            <span className="dive-plot-selection" />
          </div>
        </div>
        <div className="dive-plot-key">
          <span><i className="plot-key-anchor" />{text.native}</span>
          <span><i className="plot-key-selection" />{text.session}</span>
        </div>
      </div>
      <div className="dive-axes-controls">
        <Choices legend={text.depthControl} labels={bands} selected={depth} choose={setDepth} />
        <Choices legend={text.reachControl} labels={text.reaches} className="dive-route-choices" selected={reach} choose={setReach} />
        <div className="dive-readout dive-axes-readout" aria-live="polite" aria-atomic="true">
          <span className="dive-annotation">{text.readoutTitle}</span>
          <h4>{bands[depth]} · {layer.example}</h4>
          <p>{layer.detail}</p>
          <p>{text.reachDetails[reach]}</p>
        </div>
      </div>
    </div>
    <p className="dive-footnote">{text.note}</p>
  </LessonSection>;
}

export function ReleaseLesson({ text }: { text: Lesson['release'] }) {
  const [phase, setPhase] = useState(0);
  const reduced = useMotionPreference();
  const instrument = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = instrument.current!;
    let inView = false;
    const refresh = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refresh();
    }, { threshold: 0.1 });
    observer.observe(node);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  useEffect(() => {
    if (reduced || paused || !visible) return;
    const timer = window.setTimeout(() => setPhase(current => (current + 1) % 3), [2200, 1700, 3600][phase]);
    return () => window.clearTimeout(timer);
  }, [phase, reduced, paused, visible]);
  const struck = phase !== 0;
  const released = phase === 2;

  return <LessonSection id="release" title={text.title} intro={text.intro}>
    <div ref={instrument} className="dive-release-instrument" data-phase={phase}>
      <div className="dive-hammer-pair">
        {text.modes.map((mode, index) => <figure className="dive-hammer-figure" key={index}>
          <figcaption>
            <h4>{mode.name}</h4>
            <p>{released ? mode.outcome : mode.origin}</p>
          </figcaption>
          <HammerSpecimen struck={struck} released={released} dependent={index === 0} />
        </figure>)}
      </div>
      <div className="dive-release-controls">
        <div className="dive-readout" aria-live={reduced ? "polite" : "off"} aria-atomic="true">
          <h4>{text.phases[phase]}</h4>
          <p>{text.captions[phase]}</p>
        </div>
        <button className="dive-action pearl-interaction" type="button" onClick={() => reduced ? setPhase(current => (current + 1) % 3) : setPaused(value => !value)}>
          <span className="pearl-text">{reduced ? text.actions[phase] : paused ? text.resume : text.pause}</span>
          <span className="dive-action-icon" aria-hidden="true">{reduced ? '→' : paused ? '▷' : 'Ⅱ'}</span>
        </button>
      </div>
    </div>
    <p className="dive-footnote">{text.note}</p>
  </LessonSection>;
}
