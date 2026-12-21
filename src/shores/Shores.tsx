import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { m } from 'motion/react';
import { SiNECalibratedRule } from '../chrome/markers';
import { motionTokens, useMotionPreference } from '../motion/system';
import { shoresChapters, shoresPath, type ShoresView } from '../navigation';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { Coast } from './Coast';
import { CrossSection, Outcomes, Paths, ShoreDetail } from './Figures';
import './shores.css';

export { beginSaltfall } from './shoresPassage';

const portuguese = { coast: 'As Margens', margin: 'A borda', crossing: 'A travessia', paths: 'Três caminhos' };
const english = { coast: 'The Shores', margin: 'The Margin', crossing: 'The Crossing', paths: 'Three Paths' };
const href = (view: ShoresView) => '#' + shoresPath + (view === 'coast' ? '' : '/' + view);

function Margin() {
  const pt = useLocale() === 'pt-br';
  return <section className="sh-chapter" data-chapter="margin" aria-labelledby="sh-margin">
    <div className="sh-pair">
      <div>
        <small>01 &nbsp; / &nbsp; {pt ? 'A borda' : 'The margin'}</small>
        <h2 id="sh-margin" tabIndex={-1}>{pt ? 'Onde fica a borda?'
          : 'Where’s the edge?'}</h2>
        <p>{pt ? <>Vamos começar pelo oceano. <strong>O Archive</strong> contém tudo o que pode existir como informação. Ali o tempo não passa e não há uma borda externa. Nada surge do zero nem desaparece de vez. Os padrões se formam, duram um tempo e às vezes se desfazem.</>
          : <>Start with the ocean. <strong>The Archive</strong> holds everything that can exist as information. It’s timeless and has no outer edge. Nothing gets made from scratch or disappears for good. Patterns settle into place, hold for a while and sometimes come apart.</>}</p>
        <p>{pt ? <>Alguns padrões sustentam uns aos outros. Quando há o bastante deles, surge <strong>a Página</strong>, um universo inteiro capaz de se manter sozinho. Aqui, a gravidade puxa você para o chão, seus pés deixam marcas e o tempo leva você de um passo ao outro.</>
          : <>Some hold each other in place. Pack enough of them together and you get <strong>the Page</strong>, a whole universe that keeps itself going. Here, gravity pulls, your feet leave prints and time carries you from one step to the next.</>}</p>
        <p>{pt ? <>Só em Terra a Página fica fina o bastante para a mente sentir a pressão do Archive desse jeito. Nessa faixa estreita da borda, <strong>as Margens</strong>, dá para tocar nas próprias regras da realidade. É a essas regras que damos o nome de <strong>sintaxe</strong>.</>
          : <>Only on Terra does the Page thin enough for a mind to feel the pressure of the Archive this way. Along that narrow margin, <strong>the Shores</strong>, you can touch the rules themselves. Those rules are what we mean by <strong>syntax</strong>.</>}</p>
      </div>
      <CrossSection />
    </div>
    <aside className="sh-note">
      <h3>{pt ? 'Dá para chegar lá a pé?'
          : 'Could you walk there?'}</h3>
      <p>{pt ? <>Você poderia dar a volta em Terra sem chegar um passo mais perto. A praia é um jeito de imaginar esse limite. Para uma <strong>Singularidade Recursiva</strong>, uma mente capaz de pensar sobre si mesma, a Margem parece um lugar de verdade. Para os seus pés, ou até para um grão de areia, esse lugar não existe no mapa.</>
          : <>You could walk all the way around Terra and never get a step closer. The beach is a way to picture it. A Shore feels like a place to a <strong>Recursive Singularity</strong>, a mind that can think about itself. For your feet, or even a grain of sand, there’s no such place on the map.</>}</p>
    </aside>
    <div className="sh-portraits">
      <div>
        <ShoreDetail />
        <small>{pt ? 'Areia preta'
          : 'Black sand'}</small>
        <h3>{pt ? 'A Margem Abissal'
          : 'The Abyssal Shore'}</h3>
        <p>{pt ? 'Uma maré espessa como sangue ou seiva cobre raízes e flores. A escuridão daqui não tem nada de maligno. É o jeito que a vida tem de guardar lembranças no corpo, do formato das mãos dos seus avós nas suas até a dor do luto.'
          : 'A tide thick as blood or sap rolls over roots and flowers. The dark here has nothing to do with evil. It’s how life remembers through flesh, from the shape of a grandparent’s hands in yours to the ache of grief.'}</p>
      </div>
      <div>
        <ShoreDetail luminant />
        <small>{pt ? 'Areia branca'
          : 'White sand'}</small>
        <h3>{pt ? 'A Margem Luminosa'
          : 'The Luminant Shore'}</h3>
        <p>{pt ? 'Cada grão parece um pontinho de luz. Se você se inclinar sobre a água esperando ver seu reflexo, vai enxergar o que anda escondendo. Aqui, até a sombra pode entregar você.'
          : 'Every grain looks like a fleck of light. Lean over the water expecting your reflection and you’ll see what you’ve been keeping hidden. Here, even a shadow can give you away.'}</p>
      </div>
    </div>
    <p className="sh-possible">{pt ? 'Talvez existam outras Margens, ainda adormecidas ou por descobrir. Umbral, Ferric, Grave e Incalescent são alguns dos nomes possíveis.'
          : 'There may be other Shores, still dormant or undiscovered. Umbral, Ferric, Grave and Incalescent are possible names.'}</p>
  </section>;
}

function Crossing() {
  const pt = useLocale() === 'pt-br';
  return <section className="sh-chapter" data-chapter="crossing" aria-labelledby="sh-crossing">
    <small>02 &nbsp; / &nbsp; {pt ? 'A travessia' : 'The crossing'}</small>
    <h2 id="sh-crossing" tabIndex={-1}>{pt ? <>Você ainda consegue dizer <em>“Esse sou eu”?</em></>
          : <>Can you still say <em>“This is me”?</em></>}</h2>
    <p>{pt ? <>Pense numa foto sua aos seis anos. Você mudou, mas sabe que aquela criança é você. <strong>Self-Address</strong> é essa sensação contínua de ser o mesmo “eu” de um instante para o outro. Na beira da água, tudo depende de conseguir manter essa sensação.</>
          : <>Think of a photo of yourself at six. You’ve changed, but you still know that child is you. <strong>Self-Address</strong> is that steady sense of being the same “I” from one moment to the next. At the waterline, everything depends on whether it holds.</>}</p>
    <div className="sh-outcomes">
      <div>
        <Outcomes fall />
        <h3>Shorefall</h3>
        <p>{pt ? 'Você perde a noção desse “eu” e cai da realidade comum para dentro da Margem. Acontece num instante. A queda pode arrastar outras mentes por perto, mesmo as que nem sentiram a maré chegar.'
          : 'You lose your grip on that “I” and fall out of ordinary reality into the Shore. It happens in an instant. The collapse can pull nearby minds in with you, even if they never felt the tide coming.'}</p>
      </div>
      <div>
        <Outcomes />
        <h3>Shorewalking</h3>
        <p>{pt ? <>Você consegue se segurar. Continua na Página e absorve a pressão. Por um tempo, vira uma passagem viva, uma <strong>abertura</strong> que permite mudar as regras diretamente. Manter essa passagem aberta pode custar suas forças, suas memórias ou até sua vida.</>
          : <>You hold on. You stay on the Page and take the pressure into yourself. For a little while you’re a living doorway, an <strong>aperture</strong>, able to change the rules directly. Keeping it open can cost you your strength, your memories or even your life.</>}</p>
      </div>
    </div>
    <aside className="sh-note">
      <h3>{pt ? 'O que volta com você?'
          : 'What comes back with you?'}</h3>
      <div>
        <p>{pt ? <>Quem sai do mar traz gotas de água no corpo. Na Margem, esse rastro se chama <strong>Translation Wake</strong>. Seus olhos podem mudar, o ar pode se curvar à sua volta ou seu reflexo pode continuar se mexendo depois que você já parou.</>
          : <>Water drips off anyone who’s been in the surf. <strong>Translation Wake</strong> is the Shore’s version of those drops. Your eyes might change, the air might bend around you or your reflection might keep moving after you’ve stopped.</>}</p>
        <p>{pt ? <>Quando a passagem se rompe, acontece um <strong>Shore-Breach</strong>. A pressão invade a Página sem ninguém para contê-la. Agora é a própria maré que atravessa, e quem estiver por perto corre perigo.</>
          : <>A <strong>Shore-Breach</strong> is what happens when the doorway gives way. Raw pressure pours straight onto the Page with no one to hold it back. Now the tide itself is coming through, and everyone nearby is in danger.</>}</p>
      </div>
    </aside>
  </section>;
}

export function Shores({ view }: { view: ShoresView }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const titles = pt ? portuguese : english;
  const index = pt ? 'Grande índice' : 'Grand Index';
  const reduced = useMotionPreference();
  const surface = useRef<HTMLElement>(null);
  const requested = useRef<ShoresView | null>(null);
  const [current, setCurrent] = useState(view);

  function show(target: ShoresView, animate: boolean) {
    const area = surface.current!;
    const section = area.querySelector<HTMLElement>(`[data-chapter="${target}"]`)!;
    section.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
    area.scrollTo({ top: section.offsetTop, behavior: animate && !reduced ? 'smooth' : 'instant' });
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>, target: ShoresView) {
    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (view === target) {
      event.preventDefault();
      show(target, true);
    } else requested.current = target;
  }

  useLayoutEffect(() => {
    document.title = view === 'coast' ? titles.coast + ' · SiNE Archives' : titles[view] + ' · ' + titles.coast;
    show(view, requested.current === view);
    requested.current = null;
  }, [view, titles]);

  useLayoutEffect(() => {
    const area = surface.current!;
    const sections = Array.from(area.querySelectorAll<HTMLElement>('[data-chapter]')).reverse();
    const track = () => {
      const visible = sections.find(s => s.offsetTop <= area.scrollTop + area.clientHeight * .35);
      if (visible) setCurrent(visible.dataset.chapter as ShoresView);
    };
    const observer = new ResizeObserver(track);
    sections.forEach(section => observer.observe(section));
    observer.observe(area);
    area.addEventListener('scroll', track, { passive: true });
    return () => {
      observer.disconnect();
      area.removeEventListener('scroll', track);
    };
  }, []);

  return <div className="sh" lang={locale}>
    <SkipLink />
    <div className="sh-rail">
      <div className="sh-crumb">
        <a href="#archive-index" className="pearl-interaction" aria-label={pt ? 'Voltar ao grande índice' : 'Return to the Grand Index'}>
          <span aria-hidden="true">←</span><span className="pearl-text">{index}</span>
        </a>
        <span aria-hidden="true">/</span>
        <a href={href('coast')} onClick={event => navigate(event, 'coast')} className="pearl-interaction"
          aria-current={current === 'coast' ? 'location' : undefined}><span className="pearl-text">{titles.coast}</span></a>
      </div>
      <nav aria-label={pt ? 'Capítulos das Margens' : 'Shores chapters'}>
        {shoresChapters.map((chapter, i) => <a key={chapter} href={href(chapter)} className="pearl-interaction"
          onClick={event => navigate(event, chapter)} aria-current={current === chapter ? 'location' : undefined}>
          <span aria-hidden="true">0{i + 1}</span><span className="pearl-text">{titles[chapter]}</span>
        </a>)}
        <m.span className="sh-marker" aria-hidden="true" initial={false}
          animate={{ x: 100 * Math.max(0, shoresChapters.findIndex(c => c === current)) + '%', opacity: current === 'coast' ? 0 : 1 }}
          transition={{ duration: reduced ? 0 : motionTokens.selection, ease: motionTokens.ease }} />
      </nav>
      <ArchiveUtilities />
    </div>
    <main id="reading" className="sh-reading" tabIndex={-1} ref={surface}>
      <Coast />
      <div className="sh-guide">
        <SiNECalibratedRule diamond />
        <Margin />
        <SiNECalibratedRule diamond />
        <Crossing />
        <SiNECalibratedRule diamond />
        <Paths />
        <footer>
          <a href="#archive-index" className="pearl-interaction pearl-text">← {index}</a>
          <a href={href('coast')} onClick={event => navigate(event, 'coast')} className="pearl-interaction pearl-text">{pt ? 'Voltar à costa' : 'Back to the coast'} ↑</a>
        </footer>
      </div>
    </main>
  </div>;
}
