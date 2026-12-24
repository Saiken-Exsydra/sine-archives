import { gardenCopy } from './gardenCopy';
import { useLocale } from '../site';
import { useState } from 'react';
import { AcademyFigure } from '../apocachynthion/illustrations/AcademyFigure';
import { GardenMap } from './GardenMap';

function GardenStudy() {
  const text = gardenCopy[useLocale()];
  const [index, setIndex] = useState(0);
  const study = text.studies[index];
  return <section className="bl-study" aria-label={text.explore}>
    <div className="bl-topics sine-toggles" role="group" aria-label={text.diagram}>
      {text.studies.map((entry, i) => <button key={entry.id} aria-pressed={study === entry}
        onClick={() => setIndex(i)}>
        <span aria-hidden="true">0{i + 1}</span>{entry.name}
      </button>)}
    </div>
    <AcademyFigure title={text.figure}
      indicator={<small>Fig. 03</small>} caption={study.caption}>
      <GardenMap focus={study.id} description={study.caption}/>
    </AcademyFigure>
    <div className="bl-reading" aria-live="polite" aria-atomic="true">
      <small>0{index + 1} / {study.name}</small>
      <h2>{study.title}</h2>
      {study.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </div>
  </section>;
}

export function Garden() {
  const text = gardenCopy[useLocale()];
  return <>
    <header className="bl-garden-intro">
      <div>
        <small>{text.network}</small>
        <h1 tabIndex={-1}>{text.garden}</h1>
      </div>
      <p>{text.introduction}</p>
    </header>
    <GardenStudy />
    <section className="bl-essay bl-pair">
      <div>
        <small>{text.succession}</small>
        <h2>{text.otherEnd}</h2>
        <p>{text.daughters}</p>
        <p>{text.outsider}</p>
        <p>{text.pattern}</p>
      </div>
      <div className="bl-note">
        <small>{text.work}</small>
        <h3>{text.when}</h3>
        <p>{text.growth}</p>
        <dl className="bl-pruning">
          <dt>{text.prune}</dt><dd>{text.pruneDetail}</dd>
          <dt>{text.redirect}</dt><dd>{text.redirectDetail}</dd>
          <dt>{text.sever}</dt><dd>{text.severDetail}</dd>
        </dl>
      </div>
    </section>
    <section className="bl-essay bl-shores">
      <small>{text.shorewalking}</small>
      <h2>{text.walk}</h2>
      <p>{text.boundary}</p>
      <ol>
        <li><h3>{text.reach}</h3><p>{text.reachDetail}</p></li>
        <li><h3>{text.ask}</h3><p>{text.askDetail}</p></li>
        <li><h3>{text.hold}</h3><p>{text.holdDetail}</p></li>
      </ol>
      <p>{text.crossing}</p>
    </section>
  </>;
}
