import { useState } from 'react';
import { AcademyFigure } from '../apocachynthion/illustrations/AcademyFigure';
import { GardenMap, type Focus } from './GardenMap';

const studies = [
  {
    id: 'rootline', name: 'The Rootline',
    caption: 'The dotted line shows the bond between a bearer’s Flower and the Garden. A bearer can’t travel along it.',
    title: 'What connects a bearer to the Garden?',
    paragraphs: [
      'Hisui Kirasagi could spend her whole life on Terra without ever seeing the Garden. Her Abyssal Flower is already connected to it. That lasting, metaphysical link is called a Rootline.',
      'Think of the difference between being related to someone and going to visit them. The relationship is there even when neither person moves. A Rootline works much the same way.',
      'A Redactor makes a Dive to reach the layers beneath ordinary reality. Hisui can use her Flower right where she stands. She has no physical cord to follow and no need to Dive.',
    ],
  },
  {
    id: 'zero', name: 'Flower Zero',
    caption: 'The light at the centre of the Garden marks Flower Zero. Every completed Flower has its own link to this common centre.',
    title: 'What keeps the Garden alive?',
    paragraphs: [
      'At the Everlasting Spring, Xhi’zen faced a problem. She could give a human family an inheritance, but who would sustain it when the Elemental who gave it was gone?',
      'She used the power still available to her as the Skyphon of Life to create Flower Zero. A part of her Authority of Life continues to work through it, keeping the Garden and its Rootlines alive.',
      'That distinction matters. Xhi’zen’s power endures here. The decisions about who may enter and when to intervene belong to someone else.',
    ],
  },
  {
    id: 'gardener', name: 'The Gardener',
    caption: 'The diamond between the two realms marks the point of admission. The Gardener alone can open it to a visitor.',
    title: 'Who tends the Garden?',
    paragraphs: [
      'The Gardener is an Elemental. The Garden is his domain, so he can shape his surroundings there in much the same way a river Elemental can turn a current.',
      'He also bears Flower Zero. That gives him a second responsibility. He decides who enters from the Shores and looks after every Rootline in his care.',
      'He usually lets a Flower pass from bearer to bearer on its own. If its growth threatens to divide a single inheritance, he can step in. Even then, cutting the connection carries a cost.',
    ],
  },
  {
    id: 'walking', name: 'Walking Root',
    caption: 'The arrow begins at the Shores. It shows where a visitor can enter with permission. The dotted Rootline stays in place.',
    title: 'Can a bearer visit the Garden?',
    paragraphs: [
      'Yes, but even a bearer has to reach the Shores first. Bloom alone offers no way to get there. A bearer who also practices Redactory might reach the Shores through that discipline.',
      'From the Shores, the Gardener can admit them. For the first time, they can stand in the place that has sustained their Flower all along.',
      'Inside, the bearer may use the Garden and their own Rootline to hold on to who they are under the pressure of the Shores. A successful crossing this way is called the Walking Root.',
    ],
  },
] satisfies { id: Focus; name: string; caption: string; title: string; paragraphs: string[] }[];

function GardenStudy() {
  const [study, setStudy] = useState(studies[0]);
  const index = studies.indexOf(study);
  return <section className="bl-study" aria-label="Explore the Garden">
    <div className="bl-topics" role="group" aria-label="Diagram focus">
      {studies.map((entry, i) => <button key={entry.id} aria-pressed={study === entry}
        onClick={() => setStudy(entry)}>
        <span aria-hidden="true">0{i + 1}</span>{entry.name}
      </button>)}
    </div>
    <AcademyFigure title="The Garden and the Shores"
      indicator={<small>Fig. 03</small>} caption={study.caption}>
      <GardenMap focus={study.id} description={study.caption}/>
    </AcademyFigure>
    <div className="bl-reading" aria-live="polite" aria-atomic="true">
      <small>0{index + 1} / {study.name}</small>
      <h2>{study.title}</h2>
      {study.paragraphs.map(text => <p key={text}>{text}</p>)}
    </div>
  </section>;
}

export function Garden() {
  return <>
    <header className="bl-garden-intro">
      <div>
        <small>02 / The completed network</small>
        <h1 tabIndex={-1}>The Garden</h1>
      </div>
      <p>The <strong>Garden</strong> is a dimension of its own, right beside the <strong>Shores</strong> at the edge of Terra’s reality. It sustains every Flower of the Everlasting Spring from one generation to the next. A bearer can live a lifetime without visiting it.</p>
    </header>
    <GardenStudy />
    <section className="bl-essay bl-pair">
      <div>
        <small>Succession / A change of bearer</small>
        <h2>What happens at the other end of a Rootline?</h2>
        <p>Suppose a bearer has two daughters. Both can trace their family back to the same ancestors. Only one can carry the Flower forward. Xhi’zen built a safeguard into the Garden so that each completed Flower keeps one Rootline and one line of succession.</p>
        <p>If neither daughter can inherit and no other eligible descendant remains, the Flower can take root in a stranger on the other side of Terra. The new bearer could be the first person in their family ever to hear of Bloom.</p>
        <p>Both outcomes can happen without a word from the Gardener. The Flower follows the pattern Xhi’zen gave it. It has no opinion about who deserves the gift.</p>
      </div>
      <div className="bl-note">
        <small>The Gardener’s work</small>
        <h3>When does he intervene?</h3>
        <p>Left unchecked, a Flower could grow in more than one direction. The Gardener can change what happens to a line in three ways.</p>
        <dl className="bl-pruning">
          <dt>Prune</dt><dd>He can check growth that threatens to split one inheritance between several bearers.</dd>
          <dt>Redirect</dt><dd>He can interrupt a succession and change where the inheritance goes next.</dd>
          <dt>Sever</dt><dd>He can cut a bearer’s connection. A Flower becomes part of a person’s body, so severance can harm their health and even disrupt their sense of being the same person over time.</dd>
        </dl>
      </div>
    </section>
    <section className="bl-essay bl-shores">
      <small>Shorewalking / The Walking Root</small>
      <h2>What does it mean to walk the Root?</h2>
      <p>At the Shores, the rules that give Terra its shape become something a person can experience as a place. The sea in the diagram is a way to picture that boundary. No ship can sail there.</p>
      <ol>
        <li><h3>Reach the Shores</h3><p>A bearer must arrive by another means. Even someone who has used Bloom for centuries starts here on the same terms as anyone else.</p></li>
        <li><h3>Ask to enter</h3><p>The Gardener can welcome a visitor from the Shores. He could admit a Redactor who has never carried a Flower. That visitor would leave with no new Flower or Rootline.</p></li>
        <li><h3>Hold on to yourself</h3><p>Under Shore pressure, a person can lose the ability to recognize themselves as the same “I” from one moment to the next. A bearer inside the Garden can use their Rootline to hold that thread steady.</p></li>
      </ol>
      <p>Once across, the bearer can work directly with the rules that shape Terra for as long as they can keep the passage open. Even then, the limits of their Flower still apply. This is the <strong>Walking Root</strong>. The Gardener can grant entry, but even he can’t guarantee a safe crossing.</p>
    </section>
  </>;
}
