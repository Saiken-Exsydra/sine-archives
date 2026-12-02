import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { divePath } from '../../navigation';
import { useLocale } from '../../site';
import { diveChapters, diveLessonIds, type DiveLessonId } from './curriculum';
import { expandedCopy, guide } from './expanded-copy';
import { ExpandedLesson } from './expanded-lessons';
import { DepthReachLesson, ReleaseLesson, RoutingLesson } from './core-lessons';
import { lessonCopy } from './lesson-copy';
import './lessons.css';
import './curriculum.css';

export function DiveLessons({ active }: { active: boolean }) {
  const locale = useLocale();
  const text = lessonCopy[locale];
  const lessons = useRef<HTMLDivElement>(null);
  const index = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<DiveLessonId>(diveLessonIds[0]);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const listId = 'dive-lesson-contents';

  const title = (id: DiveLessonId) => {
    if (id === 'routing') return text.routing.title;
    if (id === 'depth-reach') return text.axes.title;
    if (id === 'release') return text.release.title;
    return expandedCopy[id].title[locale];
  };

  function dismiss(event: KeyboardEvent) {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      toggle.current?.focus();
    }
  }

  useEffect(() => {
    if (!active) return;
    const content = lessons.current!;
    const nav = index.current!;
    const room = content.closest<HTMLElement>('.academy-room')!;
    const stops = Array.from(content.querySelectorAll<HTMLElement>('[data-dive-lesson]')).reverse();
    let frame = 0;

    function update() {
      frame = 0;
      const dock = nav.getBoundingClientRect();
      const stickyTop = Number.parseFloat(getComputedStyle(nav).top);
      nav.toggleAttribute('data-pinned', Math.abs(dock.top - stickyTop) < 1);
      const line = Math.max(dock.bottom + 28, room.clientHeight * .34);
      const stop = stops.find(lesson => lesson.getBoundingClientRect().top <= line);
      setCurrent((stop?.dataset.diveLesson as DiveLessonId | undefined) ?? diveLessonIds[0]);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(room);
    resize.observe(nav);
    stops.forEach(stop => resize.observe(stop));
    room.addEventListener('scroll', schedule, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      room.removeEventListener('scroll', schedule);
      nav.removeAttribute('data-pinned');
    };
  }, [active]);

  useLayoutEffect(() => {
    if (!open) return;
    const list = menu.current!;
    const selected = list.querySelector<HTMLElement>('[aria-current]');
    if (selected) list.scrollTop = selected.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 50;
  }, [open]);

  const lessonNumber = diveLessonIds.indexOf(current) + 1;
  return <div className="dive-lessons" ref={lessons}>
    <nav className="dive-lesson-index" aria-label={guide.navigation[locale]} ref={index} onKeyDown={dismiss}>
      <p>{guide.title[locale]}</p>
      <div className="dive-reading-position">
        <span className="dive-index-count" aria-hidden="true">{String(lessonNumber).padStart(2, '0')} / {diveLessonIds.length}</span>
        <span className="dive-current-lesson">{title(current)}</span>
      </div>
      <button ref={toggle} type="button" className="dive-index-toggle pearl-interaction" aria-expanded={open}
        aria-controls={listId} onClick={() => setOpen(value => !value)}>
        <span className="pearl-text">{guide.contents[locale]}</span><span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div className="dive-index-menu" ref={menu} id={listId} hidden={!open}>
        {diveChapters.map(chapter => <div className="dive-index-chapter" key={chapter.id}>
          <h4>{guide.chapters[chapter.id][locale]}</h4>
          <ol>
            {chapter.lessons.map(id => <li key={id}>
              <a className="pearl-interaction" href={`#${divePath}&lesson=${id}`} data-academy-section={id}
                aria-current={current === id ? 'location' : undefined} onClick={() => setOpen(false)}>
                <span className="dive-index-number" aria-hidden="true">{String(diveLessonIds.indexOf(id) + 1).padStart(2, '0')}</span>
                <span className="pearl-text">{title(id)}</span>
              </a>
            </li>)}
          </ol>
        </div>)}
      </div>
    </nav>
    <div className="dive-lesson-sequence">
      {diveChapters.map(chapter => <div className="dive-chapter" key={chapter.id} data-dive-chapter={chapter.id}>
        <div className="dive-chapter-name" aria-hidden="true">{guide.chapters[chapter.id][locale]}</div>
        {chapter.lessons.map(id => {
          if (id === 'routing') return <RoutingLesson key={id} text={text.routing} />;
          if (id === 'depth-reach') return <DepthReachLesson key={id} text={text.axes} />;
          if (id === 'release') return <ReleaseLesson key={id} text={text.release} />;
          return <ExpandedLesson key={id} id={id} />;
        })}
      </div>)}
    </div>
  </div>;
}
