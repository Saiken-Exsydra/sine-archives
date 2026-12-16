import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { m } from 'motion/react';
import { SiNECalibratedRule } from '../chrome/markers';
import { motionTokens, useMotionPreference } from '../motion/system';
import { shoresChapters, shoresPath, type ShoresView } from '../navigation';
import { ArchiveUtilities, SkipLink } from '../site';
import { Coast } from './Coast';
import { CrossSection, Outcomes, Paths, ShoreDetail } from './Figures';
import './shores.css';

export { beginSaltfall } from './shoresPassage';

const titles = { coast: 'The Shores', margin: 'The Margin', crossing: 'The Crossing', paths: 'Three Paths' };
const href = (view: ShoresView) => '#' + shoresPath + (view === 'coast' ? '' : '/' + view);

function Margin() {
  return <section className="sh-chapter" data-chapter="margin" aria-labelledby="sh-margin">
    <div className="sh-pair">
      <div>
        <small>01 &nbsp; / &nbsp; The margin</small>
        <h2 id="sh-margin" tabIndex={-1}>Where’s the edge?</h2>
        <p>Start with the ocean. <strong>The Archive</strong> holds everything that can exist as information. It’s timeless and has no outer edge. Nothing gets made from scratch or disappears for good. Patterns settle into place, hold for a while and sometimes come apart.</p>
        <p>Some hold each other in place. Pack enough of them together and you get <strong>the Page</strong>, a whole universe that keeps itself going. Here, gravity pulls, your feet leave prints and time carries you from one step to the next.</p>
        <p>Only on Terra does the Page thin enough for a mind to feel the pressure of the Archive this way. Along that narrow margin, <strong>the Shores</strong>, you can touch the rules themselves. Those rules are what we mean by <strong>syntax</strong>.</p>
      </div>
      <CrossSection />
    </div>
    <aside className="sh-note">
      <h3>Could you walk there?</h3>
      <p>You could walk all the way around Terra and never get a step closer. The beach is a way to picture it. A Shore feels like a place to a <strong>Recursive Singularity</strong>, a mind that can think about itself. For your feet, or even a grain of sand, there’s no such place on the map.</p>
    </aside>
    <div className="sh-portraits">
      <div>
        <ShoreDetail />
        <small>Black sand</small>
        <h3>The Abyssal Shore</h3>
        <p>A tide thick as blood or sap rolls over roots and flowers. The dark here has nothing to do with evil. It’s how life remembers through flesh, from the shape of a grandparent’s hands in yours to the ache of grief.</p>
      </div>
      <div>
        <ShoreDetail luminant />
        <small>White sand</small>
        <h3>The Luminant Shore</h3>
        <p>Every grain looks like a fleck of light. Lean over the water expecting your reflection and you’ll see what you’ve been keeping hidden. Here, even a shadow can give you away.</p>
      </div>
    </div>
    <p className="sh-possible">There may be other Shores, still dormant or undiscovered. Umbral, Ferric, Grave and Incalescent are possible names.</p>
  </section>;
}

function Crossing() {
  return <section className="sh-chapter" data-chapter="crossing" aria-labelledby="sh-crossing">
    <small>02 &nbsp; / &nbsp; The crossing</small>
    <h2 id="sh-crossing" tabIndex={-1}>Can you still say <em>“This is me”?</em></h2>
    <p>Think of a photo of yourself at six. You’ve changed, but you still know that child is you. <strong>Self-Address</strong> is that steady sense of being the same “I” from one moment to the next. At the waterline, everything depends on whether it holds.</p>
    <div className="sh-outcomes">
      <div>
        <Outcomes fall />
        <h3>Shorefall</h3>
        <p>You lose your grip on that “I” and fall out of ordinary reality into the Shore. It happens in an instant. The collapse can pull nearby minds in with you, even if they never felt the tide coming.</p>
      </div>
      <div>
        <Outcomes />
        <h3>Shorewalking</h3>
        <p>You hold on. You stay on the Page and take the pressure into yourself. For a little while you’re a living doorway, an <strong>aperture</strong>, able to change the rules directly. Keeping it open can cost you your strength, your memories or even your life.</p>
      </div>
    </div>
    <aside className="sh-note">
      <h3>What comes back with you?</h3>
      <div>
        <p>Water drips off anyone who’s been in the surf. <strong>Translation Wake</strong> is the Shore’s version of those drops. Your eyes might change, the air might bend around you or your reflection might keep moving after you’ve stopped.</p>
        <p>A <strong>Shore-Breach</strong> is what happens when the doorway gives way. Raw pressure pours straight onto the Page with no one to hold it back. Now the tide itself is coming through, and everyone nearby is in danger.</p>
      </div>
    </aside>
  </section>;
}

export function Shores({ view }: { view: ShoresView }) {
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
    document.title = view === 'coast' ? 'The Shores · SiNE Archives' : titles[view] + ' · The Shores';
    show(view, requested.current === view);
    requested.current = null;
  }, [view]);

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

  return <div className="sh" lang="en">
    <SkipLink />
    <div className="sh-rail">
      <div className="sh-crumb">
        <a href="#archive-index" className="pearl-interaction" aria-label="Return to the Grand Index">
          <span aria-hidden="true">←</span><span className="pearl-text">Grand Index</span>
        </a>
        <span aria-hidden="true">/</span>
        <a href={href('coast')} onClick={event => navigate(event, 'coast')} className="pearl-interaction"
          aria-current={current === 'coast' ? 'location' : undefined}><span className="pearl-text">The Shores</span></a>
      </div>
      <nav aria-label="Shores chapters">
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
    <main id="reading" className="sh-reading" lang="en" tabIndex={-1} ref={surface}>
      <Coast />
      <div className="sh-guide">
        <SiNECalibratedRule diamond />
        <Margin />
        <SiNECalibratedRule diamond />
        <Crossing />
        <SiNECalibratedRule diamond />
        <Paths />
        <footer>
          <a href="#archive-index" className="pearl-interaction pearl-text">← Grand Index</a>
          <a href={href('coast')} onClick={event => navigate(event, 'coast')} className="pearl-interaction pearl-text">Back to the coast ↑</a>
        </footer>
      </div>
    </main>
  </div>;
}
