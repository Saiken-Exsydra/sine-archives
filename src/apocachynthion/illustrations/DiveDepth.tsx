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
      ['Shallow Dive', 'Prática cotidiana'],
      ['Deep Dive', 'Pressão maior'],
      ['Abyssal Dive', 'Relações fundamentais'],
    ] as const,
    description: 'Três faixas conceituais ficam abaixo da superfície. O marcador de John começa na faixa Shallow. O controle permite descer por faixas de pressão cada vez maior.',
    caption: 'John cria o martelo num Shallow Dive. Mova o marcador para comparar o que muda com a profundidade.',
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
