import { useId, useState } from 'react';
import { useLocale } from '../../site';
import { HammerSpecimen } from './specimens';

function TermNote({ term, note }: { term: string; note: string }) {
  const id = useId();
  const [preview, setPreview] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = preview || pinned;
  return <div className="dive-term" onMouseEnter={() => setPreview(true)} onMouseLeave={() => setPreview(false)}
    onKeyDown={event => { if (event.key === 'Escape') { setPinned(false); setPreview(false); } }}>
    <button type="button" aria-expanded={open} aria-controls={id}
      onClick={() => { setPreview(false); setPinned(!pinned); }}>{term} <span aria-hidden="true">{open ? '−' : '+'}</span></button>
    <p id={id} hidden={!open}>{note}</p>
  </div>;
}

export function HammerOpening() {
  const pt = useLocale() === 'pt-br';
  return <div className="dive-hammer-stories">
    {[true, false].map(temporary => <figure className="dive-study" key={String(temporary)}>
      <figcaption className="dive-observation-caption">
        <h4>{temporary ? (pt ? 'Criar um martelo para a batida' : 'Make a hammer for the blow') : (pt ? 'Dar ao metal a forma de um martelo' : 'Shape scrap metal into a hammer')}</h4>
        <p>{temporary ? (pt ? 'O Redactor faz surgir um martelo. Enquanto o sustenta, pode segurá-lo e cravar o prego.' : 'The Redactor brings a hammer into existence. While they sustain it, they can pick it up and drive the nail.')
          : (pt ? 'Desta vez há um pedaço de metal à mão. O Redactor o remodela até ter um martelo que pode usar para cravar o mesmo prego.' : 'This time there is a piece of scrap metal nearby. The Redactor reshapes it into a hammer and drives the same nail.')}</p>
      </figcaption>
      <div className="dive-story-frame">
        <HammerSpecimen showRoute={false} struck={false} released={false} dependent={temporary} before={!temporary} reshape={!temporary} />
        <p>{temporary ? (pt ? 'O martelo existe enquanto o Redactor o sustenta.' : 'The hammer exists while the Redactor sustains it.') : (pt ? 'Este pedaço de metal fornece a matéria do martelo.' : 'This piece of metal supplies the material for the hammer.')}</p>
        <HammerSpecimen showRoute={false} struck released dependent={temporary} />
        <p>{temporary ? (pt ? 'Ao encerrar o esforço, o martelo desaparece. O prego fica cravado.' : 'When the Redactor lets go, the hammer disappears. The nail stays in the wall.') : (pt ? 'Ao encerrar o esforço, o metal conserva sua forma. Ficam o martelo e o prego cravado.' : 'When the Redactor lets go, the metal holds its shape. Both the hammer and the driven nail remain.')}</p>
        <TermNote term={temporary ? (pt ? 'Instanciação sustentada' : 'Sustained instancing') : (pt ? 'Reconfiguração estável' : 'Stable reconfiguration')}
          note={temporary ? (pt ? '“Sustentada” descreve o que mantém o martelo ali: o trabalho contínuo do Redactor.' : '“Sustained” tells you what keeps the hammer here. The Redactor continues to support it.') : (pt ? '“Estável” significa que a matéria consegue manter a nova forma por si só.' : '“Stable” means the material can keep its new shape on its own.')} />
      </div>
    </figure>)}
  </div>;
}

export function ObservedBlow() {
  const pt = useLocale() === 'pt-br';
  return <figure className="dive-study dive-event">
    <figcaption className="dive-observation-caption"><h4>{pt ? 'Uma batida, vista por duas pessoas' : 'One blow, seen by two people'}</h4>
    <p>{pt ? 'O martelo atinge a cabeça do prego. Ambos veem o prego entrar na madeira. Ao observar o impacto pelo Dive, cada um pode perceber a mesma mudança de um jeito próprio.' : 'The hammer hits the nail head. Both people see the nail sink into the wood. When they observe the impact through the Dive, each may experience that change differently.'}</p></figcaption>
    <HammerSpecimen showRoute={false} struck released={false} dependent={false} />
  </figure>;
}
