import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { m } from 'motion/react';
import { usePublishFrameState } from '../chrome/frameState';
import { SiNECalibratedRule } from '../chrome/markers';
import { motionTokens, useMotionPreference } from '../motion/system';
import { academyPath, bloomPath, divinationPath, type DivinationView } from '../navigation';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { Constellations } from './Constellations';
import { Aperture, Fire, Firmament, Practice, Survival } from './Figures';
import './divination.css';

const chapters = [
  { id: 'vessel', title: 'The Vessel', hint: 'Follow a single act of angelic fire.' },
  { id: 'constellations', title: 'Constellations', hint: 'Trace angels and demons to their source.' },
  { id: 'covenant', title: 'Covenant', hint: 'What can a vessel ask of a Presence?' },
] as const;
const title = (view: DivinationView) => chapters.find(chapter => chapter.id === view)?.title ?? 'Divination';
const href = (view: DivinationView) => '#' + divinationPath + (view === 'threshold' ? '' : '/' + view);

function Threshold() {
  return <section className="dv-threshold" data-chapter="threshold" aria-labelledby="dv-title">
    <div className="dv-identity">
      <div className="dv-name">
        <small>Applied Systems &nbsp; / &nbsp; 02</small>
        <h1 id="dv-title" tabIndex={-1}>Divination</h1>
      </div>
      <div className="dv-intro">
        <p>Divination is <strong>divine fusion</strong>. A channel called the <strong>Pathway</strong> lets an angel, a demon or a sentient fragment of either reach a compatible mortal.</p>
        <p>The celestial being is the <strong>Presence</strong>. The mortal is the <strong>vessel</strong>. If you carry an angel’s fire, you can choose to use it. You can also choose to stay your hand.</p>
      </div>
      <Firmament />
    </div>
    <SiNECalibratedRule diamond />
    <nav className="dv-contents" aria-label="Explore Divination">
      {chapters.map(({ id, title, hint }, i) => <a key={id} className="pearl-interaction" href={href(id)}>
        <small>0{i + 1} <span aria-hidden="true">↓</span></small>
        <span className="pearl-text">{title}</span>
        {hint}
      </a>)}
    </nav>
  </section>;
}

function Vessel() {
  return <section className="dv-chapter" data-chapter="vessel" aria-labelledby="dv-vessel">
    <div className="dv-pair">
      <div>
        <small>01 &nbsp; / &nbsp; Ordinary practice</small>
        <h2 id="dv-vessel" tabIndex={-1}>The Vessel</h2>
        <p>Someone beside you is bleeding. You know the heat in your hands can seal the wound. Who decides where the flame stops?</p>
        <p>Each Presence has a <strong>domain</strong>, the part of reality it can affect. Your angel’s domain is fire. Another Presence might carry perception, mercy, predation or rectification.</p>
        <p>In <strong>Communion</strong>, you and the angel influence each other. You feel the heat. You decide to use it to seal the cut. That choice is <strong>Intention</strong>. The flame you bring to the wound is the <strong>Manifestation</strong>.</p>
      </div>
      <Practice />
    </div>
    <div className="dv-pair dv-fire">
      <Fire />
      <div>
        <small>Domain &nbsp; / &nbsp; Fire</small>
        <h3>Where does the flame stop?</h3>
        <p><strong>Angelic fire</strong> can purify, give light or cauterize. In your hands the heat can follow the edges of a wound and leave the cloth beneath it untouched.</p>
        <p><strong>Demonic fire</strong> can carry hunger. It consumes, spreads and grows hotter as it feeds. What looks like the same flame obeys a different rule.</p>
        <p>That rule is part of the Presence itself. Neither vessel can create something from nothing or rewrite the grammar of reality in ordinary practice.</p>
      </div>
    </div>
  </section>;
}

function Covenant() {
  return <section className="dv-chapter" data-chapter="covenant" aria-labelledby="dv-covenant">
    <div className="dv-pair">
      <div>
        <small>03 &nbsp; / &nbsp; An extraordinary act</small>
        <h2 id="dv-covenant" tabIndex={-1}>Covenant</h2>
        <p>You could seal another wound without asking the angel again. <strong>Manifestation</strong> draws on what the bond already lets you do.</p>
        <p>Suppose you need more than that. The <strong>Aperture</strong> is the opening that limits how much of the Presence can reach you through the Pathway. A <strong>Covenant</strong> is an agreement to widen it for one extraordinary purpose.</p>
        <p>The Presence can refuse, offer less or agree. Even then, it can grant only what belongs to its domain, and the opening can cost the vessel their life.</p>
      </div>
      <Aperture />
    </div>
    <div className="dv-columns dv-terms">
      <div>
        <small>Granted freely</small>
        <h3>Grace</h3>
        <p>The Presence asks for nothing in return. The gift is free. The strain of carrying it still falls on the vessel.</p>
      </div>
      <div>
        <small>Equivalent exchange</small>
        <h3>Sacrament</h3>
        <p>The price must match the scale of the act. You might surrender a memory as an <strong>Oblation</strong>, promise a lifetime of service in a <strong>Vow</strong>, or give both.</p>
      </div>
    </div>
    <div className="dv-pair dv-limit">
      <div>
        <small>At the limit of fusion</small>
        <h3>Who remains?</h3>
        <p>A vast Covenant can look like <strong>Theophany</strong>. The size of the miracle alone can’t tell you which you witnessed.</p>
        <p>In Theophany the Presence manifests fully through a person who survives as a living aperture. Only here can the Presence briefly alter reality’s grammar, within the domain and place the bond can reach.</p>
        <p>In <strong>Possession</strong> the Presence replaces the person. The same face may look back at you. Someone else is choosing.</p>
      </div>
      <Survival />
    </div>
  </section>;
}

function RelatedSystems() {
  return <footer>
    <small>Applied Systems</small>
    <h3>Where does the power come from?</h3>
    <div className="dv-related">
      <a href={'#' + academyPath} className="pearl-interaction">
        <b className="pearl-text">Redactory ↗</b>
        A Redactor enters the Dive and routes a change through an Anchor.
      </a>
      <a href={href('threshold')} className="pearl-interaction">
        <b className="pearl-text">Divination ↑</b>
        A vessel fuses with a Presence through the Pathway. Communion sustains the bond.
      </a>
      <a href={'#' + bloomPath} className="pearl-interaction">
        <b className="pearl-text">Bloom ↗</b>
        A bearer carries a Flower, a living symbiont linked to the Garden by a Rootline.
      </a>
    </div>
    <a className="dv-top" href={href('threshold')}>↑ Return to Divination</a>
  </footer>;
}

export function Divination({ view }: { view: DivinationView }) {
  const pt = useLocale() === 'pt-br';
  const reduced = useMotionPreference();
  const surface = useRef<HTMLElement>(null);
  const requested = useRef<DivinationView | null>(null);
  const [current, setCurrent] = useState(view);
  usePublishFrameState({ sideLabel: 'SYS-02 · DIVINATION' });

  function show(target: DivinationView, animate: boolean) {
    const area = surface.current!;
    const section = area.querySelector<HTMLElement>(`[data-chapter="${target}"]`)!;
    section.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
    area.scrollTo({ top: section.offsetTop, behavior: animate && !reduced ? 'smooth' : 'instant' });
  }

  // Only explicit links glide. Direct visits and history restore the section immediately.
  function follow(event: MouseEvent) {
    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const hash = (event.target as Element).closest('a')?.hash;
    const target = hash === href('threshold') ? 'threshold' : chapters.find(c => hash === href(c.id))?.id;
    if (!target) return;
    if (target === view) {
      event.preventDefault();
      show(view, true);
    } else requested.current = target;
  }

  useLayoutEffect(() => {
    document.title = view === 'threshold' ? 'Divination · SiNE Archives' : title(view) + ' · Divination';
    show(view, requested.current === view);
    requested.current = null;
  }, [view]);

  useLayoutEffect(() => {
    const area = surface.current!;
    const sections = Array.from(area.querySelectorAll<HTMLElement>('[data-chapter]')).reverse();
    const track = () => {
      const stop = sections.find(section => section.offsetTop <= area.scrollTop + area.clientHeight * .35);
      if (stop) setCurrent(stop.dataset.chapter as DivinationView);
    };
    const resize = new ResizeObserver(track);
    for (const section of sections) resize.observe(section);
    resize.observe(area);
    area.addEventListener('scroll', track, { passive: true });
    return () => {
      resize.disconnect();
      area.removeEventListener('scroll', track);
    };
  }, []);

  return <div data-system="divination" className="dv" onClick={follow}>
    <SkipLink />
    <div className="dv-rail">
      <div className="dv-crumbs">
        <a href="#archive-index" className="pearl-interaction"><span aria-hidden="true">←</span> <span className="pearl-text">{pt ? 'Grande índice' : 'Grand Index'}</span></a>
        <span aria-hidden="true">/</span>
        <a href={href('threshold')} className="pearl-interaction" aria-current={current === 'threshold' ? 'location' : undefined}><span className="pearl-text">Divination</span></a>
      </div>
      <nav aria-label="Divination" lang="en">
        {chapters.map(({ id, title }, i) => <a key={id} href={href(id)} aria-current={current === id ? 'location' : undefined} className="pearl-interaction">
          <span aria-hidden="true">0{i + 1}</span><span className="pearl-text">{title}</span>
        </a>)}
        <m.span className="dv-marker" aria-hidden="true" initial={false}
          animate={{ x: Math.max(0, chapters.findIndex(c => c.id === current)) * 100 + '%', opacity: current === 'threshold' ? 0 : 1 }}
          transition={{ duration: reduced ? 0 : motionTokens.selection, ease: motionTokens.ease }} />
      </nav>
      <ArchiveUtilities />
    </div>
    <main id="reading" className="dv-reading" ref={surface} lang="en" tabIndex={-1}>
      <div className="dv-page">
        <Threshold />
        <Vessel />
        <Constellations />
        <Covenant />
        <RelatedSystems />
      </div>
    </main>
  </div>;
}
