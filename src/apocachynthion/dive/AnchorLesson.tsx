import { useId, useRef, useState } from 'react';
import { useLocale } from '../../site';
import { DiagramSvg } from '../illustrations/AcademyFigure';
import { lessonCopy } from './lesson-copy';
import { anchorStudy, approach } from './engraving';
import { Hammer } from './Engravings';
import { Choices, Figure, Note, Plate, usePainting } from './Folio';

const comparisons = [
  [
    'Iron head',
    'What comes naturally',
    'John knows the weight and balance of iron by feel. His teacher calls his Anchor Metal. The vertical line marks that starting point. John can follow it back up.',
  ],
  [
    'Whole hammer',
    'What takes effort',
    'Now add the handle. A complete tool goes beyond Metal. See the line stretch sideways? That distance from John’s Anchor is called Reach. The farther he reaches, the harder it is to hold steady.',
  ],
  [
    'With help',
    'What a guide can do',
    'A BrightCrystal Point and a prepared script inscribed on a Leaf give John a pattern to follow. That makes the route clearer and easier to hold. The Point can’t Dive for him.',
  ],
];

export function AnchorLesson() {
  const locale = useLocale(),
    text = lessonCopy[locale];
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const tool = useRef<SVGGElement>(null);
  const motion = useRef({ reach: 0, guide: 0 });
  const { canvas } = usePainting((c, w, h, dt, t, reduced) => {
    const m = motion.current;
    m.reach = reduced ? +!!mode : approach(m.reach, +!!mode, 8, dt);
    m.guide = reduced ? +(mode === 2) : approach(m.guide, +(mode === 2), 9, dt);
    const strain = m.reach * (1 - m.guide);
    const sway = reduced ? 0 : strain * (Math.sin(t * 13) + Math.sin(t * 20) * 0.42) * 4;
    const scale = Math.min(w / 620, h / 460);
    c.translate(w / 2, h / 2);
    c.scale(scale, scale);
    c.translate(-310, -230);
    anchorStudy(c, t, m.reach, m.guide, sway);
    tool.current?.setAttribute('transform', `translate(${152 + sway} ${358 + sway * 0.4}) rotate(${sway * 0.35})`);
  });
  const [caption, title, body] = comparisons[mode];
  return (
    <Plate
      id="anchor-line"
      index="II"
      subject="Anchor & Reach"
      title="What is an Anchor?"
      light={0.57}
      figure={
        <Figure
          title="John’s Anchor Line"
          className="bench-art fixed anchor-study"
          canvas={canvas}
          data-comparison={mode}
          reset={() => {
            setMode(0);
            setOpen(false);
          }}
          meter={
            <>
              <span>{caption}</span>
              <strong>{['On the line', 'More effort', 'Steady again'][mode]}</strong>
            </>
          }
        >
          <DiagramSvg viewBox="0 0 620 460" label={caption} description={body}>
            <g ref={tool} transform="translate(152 358)">
              <Hammer headOnly={mode === 0} live={mode === 2} />
            </g>
          </DiagramSvg>
        </Figure>
      }
    >
      <p>
        {locale === 'pt-br'
          ? text.anchor
          : 'Most Redactors have a subject they understand by instinct. That’s their Anchor. Look at the hammer again. Which part came most easily to John?'}
      </p>
      <Choices
        label="Compare the parts of the hammer"
        options={comparisons.map(([name]) => name)}
        current={mode}
        choose={(i) => {
          setMode(i);
          setOpen(false);
        }}
      />
      <Note title={title}>{body}</Note>
      <button
        type="button"
        className="mono more"
        aria-expanded={open}
        aria-controls={detailId}
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true">{open ? '−' : '+'}</span>{' '}
        {locale === 'pt-br'
          ? text.anchorTechTrigger
          : mode === 2
            ? 'Where does the Leaf come from?'
            : 'Is it always metal?'}
      </button>
      <div className="dive-tech-drawer" id={detailId} hidden={!open}>
        <p>
          {mode === 2 && locale === 'en'
            ? 'This Leaf is a prepared Script from the Common Quire. It narrows down which hammer John means. He still has to choose an allowed shape and hold the route himself.'
            : locale === 'en'
              ? 'No. Metal is a quick way to describe John’s own starting point. With practice he may find that his instinct is more specific, like the tension in iron.'
              : text.anchorTechNote}
        </p>
      </div>
    </Plate>
  );
}
