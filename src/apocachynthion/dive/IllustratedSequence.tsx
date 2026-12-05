import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react';
import { AcademyFigure } from '../illustrations/AcademyFigure';
import type { DiveLessonId } from './curriculum';

type Beat = { title: string; text: string; lesson?: DiveLessonId };
type SequenceProps = {
  beats: readonly Beat[];
  title: string;
  caption?: string;
  stageLabel: string;
  drawing: (position: MotionValue<number>) => ReactNode;
};

function BeatList({ beats, step, list }: { beats: readonly Beat[]; step: number; list?: RefObject<HTMLOListElement | null> }) {
  return <ol ref={list} className="dive-beats" role="list">
    {beats.map((beat, index) => <li key={beat.title} data-dive-lesson={beat.lesson} data-current={index === step}>
      <div>
        <h4 tabIndex={beat.lesson ? -1 : undefined}>{beat.title}</h4>
        <p>{beat.text}</p>
      </div>
    </li>)}
  </ol>;
}

export function ScrollSequence({ surface, narrow, beats, title, caption, drawing }: SequenceProps & {
  surface: RefObject<HTMLDivElement | null>;
  narrow: boolean;
}) {
  const list = useRef<HTMLOListElement>(null);
  const readingLine = narrow ? .72 : .49;
  const { scrollYProgress } = useScroll({
    container: surface,
    target: list,
    offset: [[0, readingLine], [1, readingLine]],
  });
  const position = useTransform(scrollYProgress, [0, 1], [0, beats.length]);
  const [step, setStep] = useState(0);
  const active = useRef(0);
  useMotionValueEvent(position, 'change', value => {
    const next = Math.min(beats.length - 1, Math.floor(value));
    if (next === active.current) return;
    active.current = next;
    setStep(next);
  });

  return <div className="dive-sequence dive-sequence--scroll">
    <AcademyFigure title={title} className="dive-sequence-figure" caption={caption}
      indicator={<span className="academy-figure-indicator" data-sequence-stage={step}>{beats[step].title}</span>}>
      {drawing(position)}
    </AcademyFigure>
    <div className="dive-beat-column"><BeatList beats={beats} step={step} list={list} /></div>
  </div>;
}

export function StillSequence({ beats, title, caption, stageLabel, drawing }: SequenceProps) {
  const [step, setStep] = useState(0);
  const position = useMotionValue(.74);

  return <div className="dive-sequence dive-sequence--still">
    <AcademyFigure title={title} className="dive-sequence-figure" caption={caption}>
      {drawing(position)}
      <label className="dive-stage-picker">
        <span>{stageLabel}</span>
        <select value={step} onChange={event => {
          const index = Number(event.currentTarget.value);
          position.jump(index + .74);
          setStep(index);
        }}>
          {beats.map((beat, index) => <option key={beat.title} value={index}>{beat.title}</option>)}
        </select>
      </label>
    </AcademyFigure>
    <BeatList beats={beats} step={step} />
  </div>;
}
