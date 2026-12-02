import { useState } from 'react';
import { academyPath, divePath } from '../../navigation';
import { useLocale } from '../../site';
import { expandedCopy, guide, type ExpandedId } from './expanded-copy';
import { Choices, LessonSection } from './lesson-parts';
import { HammerOpening, ObservedBlow } from './first-observations';
import { Study } from './study-diagrams';

export function ExpandedLesson({ id }: { id: ExpandedId }) {
  const locale = useLocale();
  const text = expandedCopy[id];
  const [step, setStep] = useState(0);
  return <LessonSection id={id} title={text.title[locale]} intro={text.intro[locale]} layout={text.layout}>
    <div className="dive-lesson-body">
      {id === 'perception' && <><ObservedBlow /><h4 className="dive-reading-subhead">{locale === 'en' ? 'How that motion might feel in the Dive' : 'Como esse movimento pode ser percebido no Dive'}</h4></>}
      {id === 'redactory' ? <HammerOpening /> : 'gallery' in text ? <div className="dive-gallery">
        {text.gallery.map(item => <figure key={item.study}>
          <figcaption>
            <h4>{item.label[locale]}</h4>
            <p>{item.explanation[locale]}</p>
          </figcaption>
          <Study kind={item.study} />
        </figure>)}
      </div> : <figure className="dive-study">
        {text.figureNote && <figcaption className="dive-observation-caption">{text.figureNote[locale]}</figcaption>}
        <Study kind={text.study} step={step} />
        {text.states && text.prompt && <div className="dive-study-controls">
          <p className="dive-state" aria-live="polite" aria-atomic="true">{text.states[step].explanation[locale]}</p>
          <Choices legend={text.prompt[locale]} labels={text.states.map(state => state.label[locale])}
            selected={step} choose={setStep} className={text.states.length > 3 ? 'dive-route-choices' : undefined} />
        </div>}
      </figure>}
      <p className="dive-footnote">{text.takeaway[locale]}</p>
      {id === 'direct-nail' && <div className="dive-onward">
        <a href={`#${divePath}`} data-academy-section="dive">{guide.back[locale]}</a>
        <a href={`#${academyPath}/library`}>{guide.library[locale]}</a>
        <a href={`#${academyPath}/instruments`}>{guide.instruments[locale]}</a>
      </div>}
    </div>
  </LessonSection>;
}
