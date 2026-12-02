import { useId, type CSSProperties, type ReactNode } from 'react';
import type { DiveLessonId } from './curriculum';
export function Choices({ legend, labels, selected, choose, className }: {
  legend: string; labels: readonly string[]; selected: number; choose: (index: number) => void; className?: string;
}) {
  const name = useId();
  return <fieldset className={className ? `dive-choice ${className}` : 'dive-choice'}>
    <legend>{legend}</legend>
    <div className="dive-options" style={{ '--choice-count': labels.length } as CSSProperties}>
      {labels.map((label, index) => <label key={index} className="pearl-interaction">
        <input type="radio" name={name} checked={selected === index} onChange={() => choose(index)} />
        <span className="pearl-text">{label}</span>
      </label>)}
    </div>
  </fieldset>;
}

export function LessonSection({ id, title, intro, children, layout }: {
  id: DiveLessonId; title: string; intro: string; children: ReactNode; layout?: 'strip' | 'interlude';
}) {
  const headingId = `dive-lesson-${id}`;
  return <section className="dive-lesson" data-layout={layout} data-dive-lesson={id} aria-labelledby={headingId}>
    <header className="dive-lesson-heading">
      <h3 id={headingId} tabIndex={-1}>{title}</h3>
      {intro && <p>{intro}</p>}
    </header>
    {children}
  </section>;
}


