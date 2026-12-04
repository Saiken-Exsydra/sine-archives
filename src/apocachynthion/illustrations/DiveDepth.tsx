import { useId, useState } from 'react';
import { useLocale } from '../../site';
import { AcademyFigure } from './AcademyFigure';
import { WaterStudy, waterStudy } from './WaterStudy';
import './dive-studies.css';

const copy = {
  en: {
    title: 'Dive Depth',
    surface: 'Surface',
    explore: 'Explore Dive Depth',
    descent: 'Greater Depth',
    bands: [
      ['Shallow Dive', 'Everyday practice'],
      ['Deep Dive', 'Greater pressure'],
      ['Abyssal Dive', 'Foundational relations'],
    ],
    description: 'Three conceptual bands lie below the surface. John’s marker starts in the Shallow band. The control moves it down through progressively greater pressure.',
    caption: 'John makes the hammer in a Shallow Dive. Move the marker to compare what changes with Depth.',
  },
  'pt-br': {
    title: 'Profundidade do Dive',
    surface: 'Superfície',
    explore: 'Explore a profundidade',
    descent: 'Maior profundidade',
    bands: [
      ['Shallow Dive', 'Prática cotidiana'],
      ['Deep Dive', 'Pressão maior'],
      ['Abyssal Dive', 'Relações fundamentais'],
    ],
    description: 'Três faixas conceituais ficam abaixo da superfície. O marcador de John começa na faixa Shallow. O controle permite descer por faixas de pressão cada vez maior.',
    caption: 'John cria o martelo num Shallow Dive. Mova o marcador para comparar o que muda com a profundidade.',
  },
};

const { surface, shallowEnd, deepEnd, bottom, height } = waterStudy;
const bandCenters = [98, 190, 282];

export function DiveDepthFigure() {
  const text = copy[useLocale()];
  const inputId = useId();
  const [depth, setDepth] = useState(21);
  const y = surface + (bottom - surface) * depth / 100;
  const band = depth === 0 ? -1 : y < shallowEnd ? 0 : y < deepEnd ? 1 : 2;
  const status = text.bands[band]?.[0] ?? text.surface;

  return <AcademyFigure title={text.title} className="dive-depth-figure" caption={text.caption}
    indicator={<span className="academy-figure-indicator" data-depth-band={band}>{status}</span>}>
    <WaterStudy label={text.title} description={text.description} annotations={<>
      <span className="figure-surface-label" aria-hidden="true">{text.surface}</span>
      <span className="depth-john" style={{ top: y / height * 100 + '%' }} aria-hidden="true">John</span>
      <div className="depth-bands" aria-hidden="true">
        {text.bands.map(([name, gloss], index) => <div key={name} data-selected={index === band}
          style={{ top: bandCenters[index] / height * 100 + '%' }}>
          <strong>{name}</strong><span>{gloss}</span>
        </div>)}
      </div>
    </>}>
      <path d="M116 43V320" className="figure-guide" />
      <path d={'M116 43V' + y + 'H182'} className="figure-trajectory depth-trace" />
      <g fill="none" stroke="var(--figure-pearl)">
        <ellipse cx="116" cy={y} rx="20" ry="19" opacity=".16" />
        <ellipse cx="116" cy={y} rx="34" ry="32" opacity=".09" />
      </g>
      <circle cx="116" cy={y} r="5.5" fill="var(--figure-pearl)" />
    </WaterStudy>
    <div className="figure-range">
      <label htmlFor={inputId}>{text.explore}</label>
      <input id={inputId} type="range" min="0" max="100" value={depth} aria-valuetext={status}
        onChange={event => setDepth(event.currentTarget.valueAsNumber)} />
      <div className="figure-range-scale" aria-hidden="true"><span>{text.surface}</span><span>{text.descent}</span></div>
    </div>
  </AcademyFigure>;
}
