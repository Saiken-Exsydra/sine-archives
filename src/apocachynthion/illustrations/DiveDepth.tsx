import { useLocale } from '../../site';
import {
  InteractiveWaterDiagram,
  standardBandCenters,
  standardBandTargets,
  type DepthBandSpec,
} from './InteractiveWaterDiagram';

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
    ] as const,
    description: 'Three conceptual bands lie below the surface. John’s marker starts in the Shallow band. The control moves it down through progressively greater pressure.',
    caption: 'John makes the hammer in a Shallow Dive. Move the marker to compare what changes with Depth.',
  },
  'pt-br': {
    title: 'Profundidade do Dive',
    surface: 'Superfície',
    explore: 'Explore a profundidade',
    descent: 'Maior profundidade',
    bands: [
      ['Shallow Dive', 'Faixa rasa · dia a dia'],
      ['Deep Dive', 'Faixa profunda · mais pressão'],
      ['Abyssal Dive', 'Faixa abissal · regras básicas'],
    ] as const,
    description: 'Abaixo da superfície há três faixas. O marcador de John começa na rasa. Use o controle pra descer. A pressão aumenta a cada faixa.',
    caption: 'John cria o martelo perto da superfície, num Shallow Dive. Mova o marcador pra ver o que muda conforme ele desce.',
  },
};

const bandTones = ['shallow', 'deep', 'abyssal'] as const;

export function DiveDepthFigure({ syncAtmosphere = true }: { syncAtmosphere?: boolean }) {
  const text = copy[useLocale()];
  const bands: DepthBandSpec[] = text.bands.map(([name, gloss], index) => ({
    id: bandTones[index],
    name,
    gloss,
    tone: bandTones[index],
    centerY: standardBandCenters[index],
    targetDepth: standardBandTargets[index],
  }));

  return <InteractiveWaterDiagram
    title={text.title}
    description={text.description}
    caption={text.caption}
    surfaceLabel={text.surface}
    exploreLabel={text.explore}
    descentLabel={text.descent}
    markerLabel="John"
    bands={bands}
    initialDepth={21}
    syncAtmosphere={syncAtmosphere}
  />;
}
