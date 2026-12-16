import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, m, useIsPresent } from 'motion/react';
import { PublicationImage } from '../images/publication';
import { motionTokens, useMotionPreference } from '../motion/system';
import { bloomPath, type BloomView } from '../navigation';
import { ArchiveUtilities, SkipLink, useLocale } from '../site';
import { Inbreath, Succession } from './Figures';
import { Garden } from './Garden';
import './bloom.css';

const base = '#' + bloomPath;
const chapters = [
  { id: 'threshold', title: 'The Spring', hint: 'How Elementals came to share their power with humans.', href: base },
  { id: 'garden', title: 'The Garden', hint: 'Where the Rootline connects and who can enter.', href: base + '/garden' },
  { id: 'flowers', title: 'The Flowers', hint: 'Meet the Flowers and their bearers.', href: base + '/flowers' },
] as const;
type Chapter = typeof chapters[number]['id'];

function Spring() {
  return <>
    <div className="bloom-identity">
      <div>
        <small>The Everlasting Spring</small>
        <h1 tabIndex={-1}>Bloom</h1>
        <p><strong>Elementals</strong> are living expressions of Terra. They answer to the <strong>All-Mother</strong>, the planet’s living consciousness, and each has a will of their own.</p>
        <p>The All-Mother’s power to shape Terra is called <strong>Worldright</strong>. Each Elemental shares in that power within their own <strong>domain</strong>, the part of the world they embody.</p>
        <p>These powers come naturally to Elementals. <strong>Bloom</strong> came later, as a way for humans to inherit some of them.</p>
      </div>
      <div className="bloom-crest">
        <PublicationImage asset="bloom-emblem" alt="" sizes="(max-width: 760px) 128px, 260px"
          loading="eager" fetchPriority="high" data-passage-emblem="bloom" />
        <small>Fig. 00  ·  The Rootline</small>
      </div>
    </div>
    <nav className="bl-contents" aria-label="Explore Bloom">
      {chapters.map(({ id, title, hint, href }, i) =>
        <a key={id} href={i ? href : base + '/elementals'}>
          <small>0{i+1} <span aria-hidden="true">{i ? '↗' : '↓'}</span></small>
          <b>{title}</b>{hint}
        </a>)}
    </nav>
    <section id="elementals" className="bl-pair">
      <div>
        <small>01 / Life on Terra</small>
        <h2 tabIndex={-1}>The Elementals</h2>
        <p>Elementals give the All-Mother a sense of touch. Through them she can feel where Terra hurts and respond to a wound before it spreads.</p>
        <p>Take an Elemental whose domain is a river. That river is part of their body. They can feel an injury upstream or turn a current as naturally as you move your hand. A river in another valley might be entirely beyond their reach.</p>
        <p>Before the Fracture, villagers might sit down with the river’s Elemental to work out how much water to divert to their fields. Building a bridge could take some persuading. After all, the Elemental would have to live with its foundations.</p>
      </div>
      <div className="bl-note">
        <small>Before the Fracture</small>
        <h3>How would you recognize one?</h3>
        <p>You might have to ask. Elementals can change their shape. One who embodies a mountain could have a familiar human face, and another might spend centuries perfecting a body unlike anything else alive.</p>
        <p>Some fell in love with humans and raised families with them. Their children founded the Elven peoples. Traits passed down through those families are one of the oldest forms of Elemental inheritance.</p>
      </div>
    </section>
    <section className="bl-pair">
      <div>
        <small>02 / IY 0–117</small>
        <h2>The Long Inbreath</h2>
        <p>In Year 0, the Moon broke apart. The disaster became known as the <strong>Fracture</strong>. The systems the Skyphons had used to keep Terra stable began to fail, and surges swept through stone, water and living bodies.</p>
        <p>To keep Terra alive, the All-Mother drew back much of the strength she’d used to sustain Elementals as separate people. That withdrawal continued for more than a century.</p>
        <p>Some Elementals fell asleep deep in the land or water. Others died. A river might still turn aside at the place where it once refused a bridge, even after the person who made that decision was gone.</p>
        <p>By the end of the Long Inbreath, very few new Elementals were being born. Some of the old ones still live in their domains today.</p>
      </div>
      <Inbreath />
    </section>
    <section className="bl-pair">
      <div>
        <small>03 / The accord · Around IY 0–1</small>
        <h2>The Everlasting Spring</h2>
        <p>Early in the Long Inbreath, some Elementals feared their kind might disappear from much of Terra. They gathered with human families and <strong>Xhi’zen</strong>, the Skyphon of Life, to decide what they could save.</p>
        <p>Together they made a pact. Each participating Elemental offered a limited part of their power. The families agreed to carry those abilities from one generation to the next.</p>
        <p>Joining was voluntary. Some Elementals stayed outside the pact. Whatever they chose, their own abilities still came from Worldright.</p>
      </div>
      <div className="bl-note">
        <small>Xhi’zen’s part</small>
        <h3>How could a power outlive a family?</h3>
        <p>Even a family that lasted a thousand years might one day have no descendants left. Xhi’zen used her <strong>Authority of Life</strong> to give each inheritance a living form of its own, a <strong>Flower</strong>. If the family line ended, the Flower could carry the gift to someone else.</p>
        <p>She established the <strong>Garden</strong> to sustain these Flowers and placed a lasting share of her power in <strong>Flower Zero</strong>. An Elemental known as the Gardener became its bearer and took on the care of the Garden.</p>
        <p>The agreement and the work Xhi’zen did to fulfill it are remembered together as the <strong>Everlasting Spring</strong>.</p>
      </div>
    </section>
    <section className="bl-pair">
      <div>
        <small>04 / The inheritance</small>
        <h2>The Bloom system</h2>
        <p><strong>Bloom</strong> is the system the Everlasting Spring created. It lets a human carry and use a specific part of an Elemental’s power through a Flower.</p>
        <p>A Flower is a pattern of <strong>living syntax</strong>. It preserves just the abilities the Elemental agreed to share. The Elemental’s memories, personality and wider authority over their domain stay with them.</p>
        <p>Someone who carries and uses a Flower is a <strong>Bloom-bearer</strong>. When their Flower’s power shows itself, that’s the Bloom.</p>
      </div>
      <div className="bl-note">
        <small>The Abyssal Flower</small>
        <h3>What does that look like?</h3>
        <p>An ancient Elemental had a domain that included flowers and the life around them. Their power came from their connection to Terra.</p>
        <p><strong>Hisui Kirasagi</strong> inherited the Abyssal Flower through her family. When it responds to resonance, petal-like structures can appear on her forearms. That’s one way the inheritance expresses itself in a human body.</p>
        <p>Living with a Flower changes the body in other ways, too. Bloom-bearers generally age more slowly, live longer and withstand more physical strain. They can study Redactory or Divination separately.</p>
      </div>
    </section>
    <section id="lineages" className="bl-pair">
      <div>
        <small>05 / Succession</small>
        <h2 tabIndex={-1}>One Flower, one bearer</h2>
        <p>If a bearer has three children, all three share the same ancestry. Only one can inherit the Flower. Each completed Flower has a single connection to the Garden, called a <strong>Rootline</strong>. It keeps the inheritance together as it passes from person to person.</p>
        <p>When no eligible living descendant remains, the Flower can <strong>reroot</strong> in someone unrelated anywhere on Terra. Succession happens on its own. Even after centuries in one family, a Flower can pass to a stranger.</p>
        <details><summary>How do families keep track?</summary>
          <p>In Hikari, the Kirasagi family has carried the Abyssal Flower for generations. In Aurora, people celebrate succession as an ancestral blessing. In Synus, the Imperial Bloom Registry records family history and evidence of active bearing separately.</p>
          <p>Elven descent works differently. Several siblings can share traits from an Elemental ancestor. Sharing those traits tells you nothing about who bears a Flower.</p>
        </details>
      </div>
      <Succession />
    </section>
  </>;
}

const flowers = [
  { name: 'Flower Zero', bearer: 'The Gardener', kind: 'Foundation',
    text: 'Xhi’zen gave Flower Zero a lasting share of her Authority of Life. It keeps the Garden and its Rootlines working even after the founding Elementals are gone. Its bearer is the Elemental who tends the Garden.' },
  { name: 'The Abyssal Flower', bearer: 'Hisui Kirasagi', kind: 'Kirasagi succession · Hikari',
    text: 'This inheritance comes from an ancient Elemental whose domain included flowers and related forms of life. It passes through the Kirasagi family. Its Rootline connects to the Garden like those of the other completed Flowers.' },
];

function Flowers() {
  const [query, setQuery] = useState('');
  const matches = flowers.filter(entry => Object.values(entry).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <small>03 / Open catalogue</small>
    <h1 tabIndex={-1}>The Flowers</h1>
    <p>This collection grows as more Flowers and their bearers become known.</p>
    <label className="bl-search">Find a Flower or bearer
      <input type="search" value={query} onChange={e => setQuery(e.target.value)} />
    </label>
    <small role="status">{matches.length ? matches.length + ' of ' + flowers.length + ' records' : 'No matches. Try a different name.'}</small>
    {matches.map(entry => <article key={entry.name} className="bl-pair">
      <div><small>{entry.kind}</small><h2>{entry.name}</h2></div>
      <div><strong>Bearer · {entry.bearer}</strong><p>{entry.text}</p></div>
    </article>)}
  </>;
}

function returnToTop(event: MouseEvent, sameView: boolean, reduced: boolean) {
  if (!sameView || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const area = document.getElementById('reading');
  area?.querySelector('h1')?.focus({ preventScroll: true });
  area?.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
}

function Reading({ view, chapter, reduced }: { view: BloomView; chapter: Chapter; reduced: boolean }) {
  const active = useIsPresent();
  const surface = useRef<HTMLDivElement>(null);
  const previous = useRef(view);
  useLayoutEffect(() => {
    const area = surface.current;
    if (!area || !active) return;
    const section = area.querySelector<HTMLElement>('#' + view);
    (section ?? area).querySelector<HTMLElement>(section ? 'h2' : 'h1')?.focus({ preventScroll: true });
    area.scrollTo({ top: section?.offsetTop ?? 0, behavior: previous.current !== view && !reduced ? 'smooth' : 'instant' });
    previous.current = view;
  }, [view, active, reduced]);

  const next = chapters[chapter === 'threshold' ? 1 : chapter === 'garden' ? 2 : 0];
  return <m.div ref={surface} className="bloom-room" id={active ? 'reading' : undefined} tabIndex={-1}
    data-active={active} inert={!active}
    initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
    exit={reduced ? undefined : { opacity: 0 }}
    transition={{ duration: motionTokens.settle, ease: motionTokens.ease }}>
    <div className="bl-page" data-chapter={chapter}>
      {chapter === 'threshold' ? <Spring /> : chapter === 'garden' ? <Garden /> : <Flowers />}
      <footer>
        <a href={base} onClick={event => returnToTop(event, view === 'threshold', reduced)}>↑ Return to Bloom</a>
        {chapter !== 'flowers' && <a href={next.href}>{next.title} →</a>}
      </footer>
    </div>
  </m.div>;
}

export function Bloom({ view }: { view: BloomView }) {
  const locale = useLocale();
  const reduced = useMotionPreference();
  const chapter = view === 'elementals' || view === 'lineages' ? 'threshold' : view;
  useLayoutEffect(() => {
    document.title = chapter === 'threshold' ? 'Bloom · The Everlasting Spring' : chapters.find(c => c.id === chapter)?.title + ' · Bloom';
  }, [chapter]);
  return <div className="bloom" data-system="bloom">
    <SkipLink />
    <div className="bloom-utilities">
      <div className="bl-crumbs">
        <a className="bloom-systems pearl-interaction" href="#archive-index">
          <span aria-hidden="true">←</span>
          <span className="pearl-text">{locale === 'pt-br' ? 'Grande índice' : 'Grand Index'}</span>
        </a>
        <span aria-hidden="true">/</span>
        <a className="pearl-interaction" href={base} aria-current={view === 'threshold' ? 'page' : undefined}
          onClick={event => returnToTop(event, view === 'threshold', reduced)}>
          <span className="pearl-text">Bloom</span>
        </a>
      </div>
      <nav className="bl-nav" aria-label="Bloom" lang="en">
        {chapters.map(({ id, title, href }, i) =>
          <a key={id} href={href} aria-current={id === chapter ? 'page' : undefined}
            onClick={event => returnToTop(event, view === id, reduced)}><span>0{i+1} </span>{title}</a>)}
      </nav>
      <ArchiveUtilities />
    </div>
    <main className="bloom-stage" lang="en">
      <AnimatePresence initial={false}>
        <Reading key={chapter} view={view} chapter={chapter} reduced={reduced} />
      </AnimatePresence>
    </main>
  </div>;
}
