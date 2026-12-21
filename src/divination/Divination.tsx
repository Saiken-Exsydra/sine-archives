import { divinationCopy } from './divinationCopy';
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

const chapters = ['vessel', 'constellations', 'covenant'] as const;
const href = (view: DivinationView) => '#' + divinationPath + (view === 'threshold' ? '' : '/' + view);

function Threshold() {
  const text = divinationCopy[useLocale()];
  return <section className="dv-threshold" data-chapter="threshold" aria-labelledby="dv-title">
    <div className="dv-identity">
      <div className="dv-name">
        <small>{text.identity}</small>
        <h1 id="dv-title" tabIndex={-1}>Divination</h1>
      </div>
      <div className="dv-intro">
        <p>{text.fusion}</p>
        <p>{text.presence}</p>
      </div>
      <Firmament />
    </div>
    <SiNECalibratedRule diamond />
    <nav className="dv-contents" aria-label={text.explore}>
      {chapters.map((id, i) => <a key={id} className="pearl-interaction" href={href(id)}>
        <small>0{i + 1} <span aria-hidden="true">↓</span></small>
        <span className="pearl-text">{text[id].title}</span>
        {text[id].hint}
      </a>)}
    </nav>
  </section>;
}

function Vessel() {
  const text = divinationCopy[useLocale()];
  return <section className="dv-chapter" data-chapter="vessel" aria-labelledby="dv-vessel">
    <div className="dv-pair">
      <div>
        <small>{text.practice}</small>
        <h2 id="dv-vessel" tabIndex={-1}>{text.vessel.title}</h2>
        <p>{text.wound}</p>
        <p>{text.domain}</p>
        <p>{text.communion}</p>
      </div>
      <Practice />
    </div>
    <div className="dv-pair dv-fire">
      <Fire />
      <div>
        <small>{text.fire}</small>
        <h3>{text.limit}</h3>
        <p>{text.angel}</p>
        <p>{text.demon}</p>
        <p>{text.rule}</p>
      </div>
    </div>
  </section>;
}

function Covenant() {
  const text = divinationCopy[useLocale()];
  return <section className="dv-chapter" data-chapter="covenant" aria-labelledby="dv-covenant">
    <div className="dv-pair">
      <div>
        <small>{text.extraordinary}</small>
        <h2 id="dv-covenant" tabIndex={-1}>{text.covenant.title}</h2>
        <p>{text.repeat}</p>
        <p>{text.aperture}</p>
        <p>{text.refusal}</p>
      </div>
      <Aperture />
    </div>
    <div className="dv-columns dv-terms">
      <div>
        <small>{text.free}</small>
        <h3>{text.grace}</h3>
        <p>{text.gift}</p>
      </div>
      <div>
        <small>{text.equivalent}</small>
        <h3>{text.sacrament}</h3>
        <p>{text.cost}</p>
      </div>
    </div>
    <div className="dv-pair dv-limit">
      <div>
        <small>{text.fusionLimit}</small>
        <h3>{text.remains}</h3>
        <p>{text.miracle}</p>
        <p>{text.theophany}</p>
        <p>{text.possession}</p>
      </div>
      <Survival />
    </div>
  </section>;
}

function RelatedSystems() {
  const text = divinationCopy[useLocale()];
  return <footer>
    <small>{text.systems}</small>
    <h3>{text.origin}</h3>
    <div className="dv-related">
      <a href={'#' + academyPath} className="pearl-interaction">
        <b className="pearl-text">Redactory ↗</b>
        {text.redactory}
      </a>
      <a href={href('threshold')} className="pearl-interaction">
        <b className="pearl-text">Divination ↑</b>
        {text.divination}
      </a>
      <a href={'#' + bloomPath} className="pearl-interaction">
        <b className="pearl-text">Bloom ↗</b>
        {text.bloom}
      </a>
    </div>
    <a className="dv-top" href={href('threshold')}>{text.returnLink}</a>
  </footer>;
}

export function Divination({ view }: { view: DivinationView }) {
  const locale = useLocale();
  const text = divinationCopy[locale];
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
    const target = hash === href('threshold') ? 'threshold' : chapters.find(id => hash === href(id));
    if (!target) return;
    if (target === view) {
      event.preventDefault();
      show(view, true);
    } else requested.current = target;
  }

  useLayoutEffect(() => {
    document.title = view === 'threshold' ? 'Divination · SiNE Archives' : text[view].title + ' · Divination';
    show(view, requested.current === view);
    requested.current = null;
  }, [view, text]);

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
        <a href="#archive-index" className="pearl-interaction"><span aria-hidden="true">←</span> <span className="pearl-text">{locale === 'pt-br' ? 'Grande índice' : 'Grand Index'}</span></a>
        <span aria-hidden="true">/</span>
        <a href={href('threshold')} className="pearl-interaction" aria-current={current === 'threshold' ? 'location' : undefined}><span className="pearl-text">Divination</span></a>
      </div>
      <nav aria-label="Divination" lang={locale}>
        {chapters.map((id, i) => <a key={id} href={href(id)} aria-current={current === id ? 'location' : undefined} className="pearl-interaction">
          <span aria-hidden="true">0{i + 1}</span><span className="pearl-text">{text[id].title}</span>
        </a>)}
        <m.span className="dv-marker" aria-hidden="true" initial={false}
          animate={{ x: Math.max(0, chapters.findIndex(id => id === current)) * 100 + '%', opacity: current === 'threshold' ? 0 : 1 }}
          transition={{ duration: reduced ? 0 : motionTokens.selection, ease: motionTokens.ease }} />
      </nav>
      <ArchiveUtilities />
    </div>
    <main id="reading" className="dv-reading" ref={surface} lang={locale} tabIndex={-1}>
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
