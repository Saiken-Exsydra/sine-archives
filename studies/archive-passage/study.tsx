import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { GrandIndex } from '../../src/grand-index/GrandIndex';
import { SiNEViewportFrame } from '../../src/chrome/SiNEViewportFrame';
import { getAppHash, subscribeToAppHash } from '../../src/apocachynthion/passage';
import ArchiveEntry from '../../src/infinite-index/ArchiveEntry';
import { archiveView } from '../../src/infinite-index/archiveRoutes';
import { MotionProvider, motionTokens, useMotionPreference } from '../../src/motion/system';
import { SoundProvider } from '../../src/soundtracks/Playback';
import { Soundtracks } from '../../src/soundtracks/Soundtracks';
import { useLocale } from '../../src/site';
import '../../src/styles.css';
import '../../src/chrome/tokens.css';
import '../../src/grand-index/pearl-interaction.css';
import '../../src/landing/landing.css';
import { createPassage, takes, type Take } from './passage';
import './study.css';

const params = new URLSearchParams(location.search);
const initial = takes.find(name => params.get('take') === name) ?? takes[0];
const clean = params.has('clean');
const numerals = ['I', 'II', 'III'];
const labels = { convergence: 'Convergence', parallax: 'Parallax', eclipse: 'Eclipse' };

function Study() {
  const hash = useSyncExternalStore(subscribeToAppHash, getAppHash);
  const archive = archiveView(hash.slice(1));
  const opened = !!archive;
  const [take, setTake] = useState<Take>(initial);
  const [slow, setSlow] = useState(params.has('slow'));
  const [crossing, setCrossing] = useState(false);
  const [cue, setCue] = useState(params.has('play') && !opened);
  const [ready, setReady] = useState(false);
  const reduced = useMotionPreference();
  const locale = useLocale();
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const passage = useRef<ReturnType<typeof createPassage> | null>(null);
  const previous = useRef(opened);
  const view = !opened ? 'index' : crossing ? 'travel' : 'open';

  useLayoutEffect(() => {
    const effect = createPassage(stage.current!);
    passage.current = effect;
    const sectionEl = section.current!;
    const folio = sectionEl.querySelector('.ef-folio')!;
    const spine = sectionEl.querySelector<HTMLAnchorElement>('.ef-spine')!;
    const sync = () => {
      if (!folio.matches('[data-playing="true"]')) effect.reset();
      else effect.illuminate(folio.matches('.ef-illuminated') || spine.matches(':focus-visible'));
    };
    // The real spine handles pointer entry, cancellation and touch detection.
    const observer = new MutationObserver(sync);
    observer.observe(folio, { attributes: true, attributeFilter: ['class', 'data-playing'] });
    spine.addEventListener('focus', sync);
    spine.addEventListener('blur', sync);
    const stop = () => { setCue(false); setCrossing(false); effect.reset(); };
    const resize = () => { stop(); sync(); };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', stop);
    return () => {
      observer.disconnect();
      spine.removeEventListener('focus', sync);
      spine.removeEventListener('blur', sync);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', stop);
      effect.reset();
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    if (!opened) document.title = labels[take] + ' · The Infinite Index';
    if (view === 'travel' && !reduced) {
      passage.current!.travel(take, slow, () => setCrossing(false));
    } else {
      passage.current!.reset();
      if (crossing && reduced) setCrossing(false);
    }
    let focusFrame = 0;
    if (opened && !previous.current) {
      stage.current!.querySelector<HTMLElement>('.arc-intro h1')?.focus({ preventScroll: true });
    } else if (!opened && previous.current) {
      setCrossing(false);
      const index = section.current!;
      const spine = index.querySelector<HTMLElement>('.ef-spine')!;
      spine.focus({ preventScroll: true });
      // Fragment navigation can focus #archive-index after React has committed.
      focusFrame = requestAnimationFrame(() => {
        if (document.activeElement === index || document.activeElement === document.body) {
          spine.focus({ preventScroll: true });
        }
      });
    }
    previous.current = opened;
    return () => cancelAnimationFrame(focusFrame);
  }, [view, locale, reduced, take, slow, opened]);

  useEffect(() => {
    // Give the hidden destination a layout and a paint before the first automatic run.
    let mounted = true;
    document.fonts.ready.then(() => { if (mounted) setReady(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!cue || !ready || opened || reduced) return;
    const spine = section.current!.querySelector<HTMLAnchorElement>('.ef-spine')!;
    const play = window.setTimeout(() => {
      spine.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));
    }, motionTokens.selection * 1000);
    const enter = window.setTimeout(() => {
      if (spine.closest('[data-playing="true"]') && !document.hidden) spine.click();
      setCue(false);
    }, (motionTokens.selection + motionTokens.settle + motionTokens.control) * 1000);
    return () => {
      clearTimeout(play);
      clearTimeout(enter);
      if (!spine.matches(':hover')) spine.dispatchEvent(new PointerEvent('pointerout', { bubbles: true }));
    };
  }, [cue, ready, opened, reduced, take]);

  function replay(choice: Take) {
    const url = new URL(location.href);
    url.searchParams.set('take', choice);
    history.replaceState(history.state, '', url);
    setTake(choice);
    setCue(!reduced);
    if (opened) location.hash = 'archive-index';
  }
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat || document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape') { setCue(false); setCrossing(false); }
      if (crossing || (archive && archive !== 'singularity')) return;
      if (event.key === 'r') replay(take);
      if (['1', '2', '3'].includes(event.key)) replay(takes[Number(event.key) - 1]);
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });

  return <>
    <div ref={stage} className="passage-study" data-custom-passage="" data-view={view} data-take={take}
      onClickCapture={event => {
        const link = (event.target as Element).closest('a');
        if (!link || event.defaultPrevented || event.button || event.metaKey || event.altKey || event.shiftKey || event.ctrlKey) return;
        if (link.matches('.ef-spine')) {
          setCue(false);
          if (link.closest('[data-playing="true"]') && !reduced && passage.current?.available) setCrossing(true);
        } else if (link.closest('.grand-index') && link.hash.startsWith('#/')) {
          event.preventDefault();
          location.assign('/?lang=' + locale + link.hash);
        }
      }}>
      <div className="departure" inert={opened}>
        <GrandIndex section={section} ready={view !== 'open'} returnDomain="systems" />
      </div>
      <div className="arrival" inert={!opened}>
        <ArchiveEntry view={archive ?? 'singularity'} />
      </div>
      <canvas aria-hidden="true" data-passage="" />
      {!clean && (!archive || archive === 'singularity') && <div className="takes" role="group" aria-label="Archive transitions" inert={crossing}>
        {takes.map((name, i) => <button type="button" key={name} aria-pressed={name === take}
          aria-label={'Play ' + labels[name]} title={'Play ' + labels[name] + ' (' + (i + 1) + ')'}
          onClick={() => replay(name)}><b>{numerals[i]}</b><span>{labels[name]}</span></button>)}
        {!reduced && <button type="button" aria-pressed={slow} aria-label="Half speed" title="Half speed"
          onClick={() => setSlow(v => !v)}>{slow ? '½×' : '1×'}</button>}
      </div>}
    </div>
    <SiNEViewportFrame />
    <Soundtracks />
  </>;
}

createRoot(document.getElementById('root')!).render(<MotionProvider><SoundProvider><Study /></SoundProvider></MotionProvider>);
