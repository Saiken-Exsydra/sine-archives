import { m } from 'motion/react';
import { motionTokens, useMotionPreference } from '../../motion/system';
import { useLocale } from '../../site';
import { AcademyFigure } from './AcademyFigure';
import { WaterStudy } from './WaterStudy';
import './dive-studies.css';

const outcomes = ['controlled', 'sinking', 'drowning'] as const;
const paths = [
  'M76 60 C55 100 65 134 100 134 C131 134 149 99 129 60',
  'M276 60 C264 89 262 115 285 133',
  'M470 60 C449 93 459 124 492 127',
];

const copy = {
  en: {
    title: 'Three Dive trajectories',
    surface: 'Surface',
    description: 'Three paths share the same surface. A hooked path returns to it. A dashed descent passes the intended stopping point. A blocked return ends in the Shallow band.',
    cases: [
      ['Controlled Dive', 'The Redactor stops where they intended and returns.'],
      ['Sinking', 'The Redactor descends farther than intended. They can return if they can still ascend or recover control.'],
      ['Drowning', 'The Redactor loses the ability to return on their own.'],
    ],
    caption: 'Drowning is shown here in a Shallow Dive. The ability to return can be lost in any band.',
  },
  'pt-br': {
    title: 'Três trajetórias no Dive',
    surface: 'Superfície',
    description: 'Três trajetórias partem da mesma superfície. Uma faz a curva e volta. Uma linha tracejada desce além do ponto previsto. Uma tentativa de voltar fica bloqueada na faixa Shallow.',
    cases: [
      ['Dive controlado', 'O Redactor para na profundidade que escolheu e volta.'],
      ['Sinking', 'O Redactor desce além do que pretendia. Se ainda puder subir ou retomar o controle, pode voltar.'],
      ['Drowning', 'O Redactor perde a capacidade de voltar por conta própria.'],
    ],
    caption: 'O exemplo de Drowning ocorre num Shallow Dive. A capacidade de voltar pode ser perdida em qualquer faixa.',
  },
};

export function DiveOutcomesFigure({ lesson = false }: { lesson?: boolean }) {
  const text = copy[useLocale()];
  const reduced = useMotionPreference();

  return <AcademyFigure title={text.title} className="dive-outcomes-figure" caption={text.caption}>
    <WaterStudy label={text.title} description={text.description}
      annotations={<span className="figure-surface-label" aria-hidden="true">{text.surface}</span>}>
      <path className="figure-guide outcomes-divisions" d="M200 59V297 M400 59V297" />
      {outcomes.map((id, index) => <g className={'outcome-' + id} key={id}>
        <m.path d={paths[index]} className="figure-trajectory figure-trajectory--draw" initial={reduced ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: .35 }}
          transition={reduced ? { duration: 0 } : { duration: motionTokens.settle, ease: motionTokens.ease }} />
      </g>)}
      <m.g initial={reduced ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: .35 }}
        transition={reduced ? { duration: 0 } : { delay: .26, duration: motionTokens.selection }}>
        <g className="outcome-controlled">
          <path className="figure-trajectory" d="M119 72 129 60 143 66" />
          <circle cx="100" cy="134" r="4.8" fill="currentColor" />
        </g>
        <g className="outcome-sinking">
          <circle cx="285" cy="133" r="5" className="figure-rule" />
          <path className="figure-trajectory outcome-interrupted" d="M290 140 C311 164 319 193 305 219" />
          <path className="figure-trajectory" d="m299 208 6 11 11-7" />
          <circle cx="305" cy="219" r="5" fill="currentColor" />
        </g>
        <g className="outcome-drowning">
          <path className="figure-trajectory outcome-interrupted" d="M505 121 C521 111 520 94 512 84" />
          <path className="figure-rule" d="m501 88 22-10 M487 151l-8 17 M501 149l12 14 M469 137l-19 8" />
          <ellipse className="figure-rule outcome-interrupted" cx="492" cy="127" rx="22" ry="20" opacity=".75" />
          <circle cx="492" cy="127" r="5" fill="currentColor" />
        </g>
      </m.g>
    </WaterStudy>
    <div className="dive-outcomes-key">
      {outcomes.map((id, index) => <div key={id} className={'outcome-' + id} data-dive-lesson={lesson && index > 0 ? id : undefined}>
        <strong role={lesson ? 'heading' : undefined} aria-level={lesson ? 4 : undefined}
          tabIndex={lesson && index > 0 ? -1 : undefined} data-dive-focus>{text.cases[index][0]}</strong>
        <p>{text.cases[index][1]}</p>
      </div>)}
    </div>
  </AcademyFigure>;
}
