import { PublicationImage } from '../images/publication';
import { academyPath, bloomPath } from '../navigation';
import { useLocale } from '../site';
import './DisciplinePlates.css';

function DepthScale() {
  return <>
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d="M94 -65V65" opacity=".55" />
      {Array.from({ length: 25 }, (_, i) =>
        <path key={i} d={`M94 ${i * 5 - 60}h${i % 12 === 0 ? -13 : i % 3 === 0 ? -7 : -3}`} />)}
    </g>)}
    <g className="ef-depth-labels" stroke="none" fill="currentColor" textAnchor="end">
      {['Shallow', 'Deep', 'Abyssal'].map((label, i) =>
        <text key={label} x="-101" y={i * 60 - 57}>{label}</text>)}
    </g>
  </>;
}

function Refraction() {
  return <>{[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
    <path d="M67 -80Q116 0 67 80 M85 -66Q60 0 85 66" />
    <path d="M56 -74Q104 0 56 74 M98 -58Q73 0 98 58" opacity=".55" />
    <path d="M74 -78Q122 0 74 78" strokeDasharray="1 4" />
    <path d="M91 0h12 M97 -6V6" />
  </g>)}</>;
}

function Rootstock() {
  return <>{[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
    <path d="M16 72C59 67 87 40 87 0S65 -51 65 -67 M87 0Q87 -28 105 -46" />
    <path d="M77.6 -39.5Q75 -62 94 -68Q94 -49 77.6 -39.5Z
      M86.4 -11.2Q65 -19 61 -39Q80 -33 86.4 -11.2Z
      M85.2 17.1Q91 -8 116 -13Q110 9 85.2 17.1Z
      M74.4 41.2Q71 21 55 13Q55 32 74.4 41.2Z
      M59.6 56Q79 34 106 36Q90 57 59.6 56Z
      M34.3 68.3Q40 49 54 42Q53 58 34.3 68.3Z" />
    <path d="M65 -67Q56 -73 64 -81Q70 -74 65 -67 M105 -46Q104 -54 114 -55Q114 -47 105 -46
      M12 72L18 69L23 71L18 74Z" fill="currentColor" />
  </g>)}</>;
}

const disciplines = [
  { id: 'redactory', title: 'Redactory', caption: 'Index · Route', path: academyPath, asset: 'apocachynthion-emblem', Motif: DepthScale },
  { id: 'divination', title: 'Divination', caption: 'Fuse · Manifest', path: '/systems/divination/threshold', asset: 'church-emblem', Motif: Refraction },
  { id: 'bloom', title: 'Bloom', caption: 'Flower · Rootline', path: bloomPath, asset: 'bloom-emblem', Motif: Rootstock },
] as const;

export function DisciplinePlates({ active, paused }: { active: boolean; paused: boolean }) {
  const pt = useLocale() === 'pt-br';
  const captions = { redactory: 'Indexação · Rota', divination: 'Fusão · Manifestação', bloom: 'Flower · Rootline' };
  return <nav className="ef-plates" aria-label={pt ? 'Sistemas' : 'Systems'}>
    {disciplines.map(({ id, title, caption, path, asset, Motif }) =>
      <a key={id} data-destination={id} href={'#' + path} className={`ef-plate ef-${id} pearl-interaction`} aria-label={title}
        onClick={event => {
          if (event.defaultPrevented || event.button || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          // Give native Back the same destination as the room's Grand Index link, even from #/systems.
          history.replaceState({ ...history.state, grandDomain: 'systems', folioDestination: id, folioPaused: paused }, '', '#archive-index');
        }}>
        <span className="ef-engraving">
          <svg className="ef-motif" viewBox="-150 -85 300 170" aria-hidden="true" fill="none" stroke="currentColor">
            <Motif />
          </svg>
          {active && <PublicationImage className="ef-emblem" asset={asset} alt="" loading="eager" sizes="150px"
            data-passage-emblem={id} />}
        </span>
        <span className="ef-caption">
          <span className="ef-discipline pearl-text">{title}</span>
          <span className="ef-concept">{pt ? captions[id] : caption}</span>
        </span>
      </a>)}
  </nav>;
}
