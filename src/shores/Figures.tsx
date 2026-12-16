import { useId } from 'react';
import { AcademyFigure, DiagramSvg } from '../apocachynthion/illustrations/AcademyFigure';
import { academyPath, bloomPath, divinationPath } from '../navigation';

// The same waterline above two different things it reveals.
export function ShoreDetail({ luminant = false }: { luminant?: boolean }) {
  return <svg className="sh-detail" aria-hidden="true" viewBox="-220 -28 440 116" fill="none" stroke="currentColor">
    <path d="M-220 0Q-161-12-111 0T0 0T111 0T220 0" />
    <path d="M-220 3Q-162 17-92 4T36 6T220 4" opacity=".5" />
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      {luminant ? <>
        <path d="M0-20 6-3 38 0 6 4 0 22" fill="currentColor" />
        <path d="M0 6 34 72 64 2 85 40 100 2M4 8 54 66M33 4 58 53 79 4" opacity=".56" />
        <path d="M0 4 170 50M0 4 98 68M64 4 176 24M110 12 170-4" opacity=".4" strokeDasharray="2 5" />
        <path d="M136 29l3 11 8 3-8 2-3 10-2-10-8-2 8-3Z" />
      </> : <>
        <path d="M0 3C10 50 29 25 57 54S119 44 152 64M20 35C67 48 64 6 112 19S167 28 196 14" />
        <path d="M0 10Q0 58 24 80M50 48Q76 44 100 75M75 24Q100 29 124 48M145 25Q171 46 203 31" opacity=".7" />
        <g transform={`translate(${side > 0 ? '81 41' : '114 21'})`}>
          {[0, 72, 144, 216, 288].map(angle => <path key={angle} transform={`rotate(${angle})`}
            d="M0 0Q-11-9 0-19Q11-9 0 0Z" fill="var(--sh-field)" />)}
          <circle r="3" fill="var(--sine-ivory)" />
        </g>
      </>}
    </g>)}
  </svg>;
}

export function CrossSection() {
  const id = useId();
  return <AcademyFigure title="A section through the Page" indicator={<small>Fig. 01</small>}
    caption="The dots run right through the sheet. The Page and its margin are both part of the Archive. Nothing ever leaves it.">
    <DiagramSvg viewBox="0 0 480 344" label="The Archive, the Page and Terra’s margin"
      description="A connected sheet sits within a field of dots that continues in all directions. Only a short stretch at Terra lights up along its edge.">
      <defs>
        <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle fill="currentColor" opacity=".36" cx="6" cy="6" r=".9" />
        </pattern>
        <linearGradient id={id + 'plane'} x2="0" y2="1">
          <stop stopColor="var(--sine-platinum)" stopOpacity=".04" />
          <stop offset=".6" stopColor="var(--sine-aqua)" stopOpacity=".13" />
          <stop offset="1" stopColor="var(--sine-lilac)" stopOpacity=".28" />
        </linearGradient>
        <path id={id + 'sheet'} d="M240 62 456 158 240 254 24 158Z" />
        <path id={id + 'margin'} d="M282 235 Q300 223 321 218 T362 200 T412 178" />
      </defs>
      <rect width="480" height="344" fill={`url(#${id})`} />
      <g fill="none" stroke="currentColor">
        {[-30, -15, 15, 30].map(y => <use key={y} href={'#' + id + 'sheet'} opacity=".23" y={y} />)}
        <path d="M24 114V202M240 12V80M240 247V310M456 114V202" strokeDasharray="2 4" opacity=".64" />
        <use href={'#' + id + 'sheet'} fill={`url(#${id}plane)`} />
        <g opacity=".4">
          {Array.from({ length: 17 }, (_, i) => <path key={i}
            d={`M${36 + i * 12} ${153 - i * 16 / 3}l216 96M${36 + i * 12} ${163 + i * 16 / 3}l216 -96`} strokeWidth=".7" />)}
        </g>
        <use href={'#' + id + 'margin'} stroke="#c34860" strokeWidth="16" opacity=".44" />
        <use href={'#' + id + 'margin'} stroke="var(--sine-ivory)" strokeWidth="3" />
        <path d="M350 206V274M19 51H66L91 76" />
        <path d="M350 199l7 7-7 7-7-7Z" fill="var(--sine-pearl)" />
      </g>
      <g className="sh-type">
        <text x="16" y="40">The Archive</text>
        <text x="240" y="166" textAnchor="middle">The Page</text>
        <text x="350" y="299" textAnchor="middle">The Shores</text>
        <text x="350" y="324" className="sh-legend" textAnchor="middle">Terra’s margin</text>
      </g>
    </DiagramSvg>
  </AcademyFigure>;
}

export function Outcomes({ fall = false }: { fall?: boolean }) {
  const id = useId();
  const title = fall ? 'Losing your grip' : 'Holding the doorway';
  return <AcademyFigure title={title} indicator={<small>Fig. 02{fall ? 'a' : 'b'}</small>}>
    <DiagramSvg viewBox="0 0 460 204" label={title} description={fall
      ? 'The path of the self breaks and falls through the waterline, pulling two others along.'
      : 'The self remains on the Page. The tide turns inward at a narrow opening and stays contained.'}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={fall ? '#bc4557' : 'var(--sine-aqua)'} stopOpacity=".18" />
          <stop offset="1" stopColor="var(--sh-field)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="currentColor">
        <path d="M0 99Q56 88 116 99T230 99T346 99T460 99V204H0Z" fill={`url(#${id})`} stroke="none" />
        {[-1, 1].map(side => <g key={side} transform={`translate(230 100) scale(${side} 1)`}>
          {Array.from({ length: 6 }, (_, i) => <path key={i} opacity={1 / (1 + i * .62)}
            d={`M230 ${i * 8} C160 ${16 + i * 4} 90 ${-20 + i * 7} 33 ${i * 5} Q12 ${i * 5} 0 ${fall ? 8 + i * 10 : -8 - i * 6}`} />)}
          <path d={fall ? 'M88 -58 Q81 7 0 70' : 'M88 61 C64 6 0 30 0 -30'} strokeDasharray="3 5" />
          {fall && <circle cx="88" cy="-58" r="5" fill="var(--sine-platinum)" />}
        </g>)}
        <path d="M230 14V66" />
        {fall ? <g stroke="#ef8c96">
          <path d="M230 66V177m-6-7 6 8 6-8" strokeDasharray="6 5" strokeWidth="2" />
          {[78, 105, 144].map((y, i) => <path key={y} d="M0-8 7 0 0 8-7 0Z"
            transform={`translate(230 ${y}) scale(${1 - i * .23})`} fill="#ef8c96" />)}
          <path d="M246 72H354" />
        </g> : <g stroke="var(--sine-aqua)">
          <ellipse cx="230" cy="76" rx="24" ry="39" />
          <ellipse cx="230" cy="76" rx="32" ry="46" opacity=".48" strokeDasharray="2 5" />
          <path d="M230 64l8 12-8 12-8-12Z" fill="var(--sine-aqua)" />
          <path d="M256 72H354" />
        </g>}
      </g>
      <g className="sh-type sh-legend">
        <text x="10" y="36">Page</text>
        <text x="10" y="176">Shore</text>
        <text x="450" y="78" textAnchor="end">{fall ? 'Self lost' : 'Self held'}</text>
      </g>
    </DiagramSvg>
  </AcademyFigure>;
}

const routes = [
  { name: 'Redactory', href: academyPath, end: 'Palimpsest',
    copy: <>A Redactor makes a mental descent called the <strong>Dive</strong>, using a familiar concept as a handhold, their <strong>Anchor</strong>. The Dive stops short of the Shore. At the crossing, the writer becomes part of the text and keeps hold of the pen.</> },
  { name: 'Divination', href: divinationPath, end: 'Theophany',
    copy: <>A person, the <strong>vessel</strong>, fuses with a celestial being, the <strong>Presence</strong>. The Presence steps fully into the world through them. The person still gets to choose. If the Presence takes their place, that’s <strong>Possession</strong>.</> },
  { name: 'Bloom', href: bloomPath, end: 'The Walking Root',
    copy: <>A bearer who reaches the Shores can ask the Gardener to let them into the <strong>Garden</strong>, where their Flower takes root. The <strong>Rootline</strong>, their living connection to it, can help them hold steady. Their Flower still sets the limits.</> },
];

export function Paths() {
  return <section className="sh-chapter" data-chapter="paths" aria-labelledby="sh-paths">
    <small>03 &nbsp; / &nbsp; Three paths</small>
    <h2 id="sh-paths" tabIndex={-1}>One coastline</h2>
    <p>A Redactor and a Bloom-bearer might barely recognize each other’s story. Listen for the moment they reach the waterline and hold on. All three traditions have a name for that same act of Shorewalking.</p>
    <div className="sh-routes">
      {routes.map(({ name, href, end, copy }) => <div key={name}>
        <a href={'#' + href} className="pearl-interaction"><span className="pearl-text">{name}</span> <span aria-hidden="true">↗</span></a>
        <p>{copy}</p>
        <h3>{end}</h3>
      </div>)}
    </div>
    <div className="sh-keys" aria-hidden="true">{routes.map(route => <span key={route.name}>{route.name}</span>)}</div>
    <DiagramSvg viewBox="0 0 960 144" className="sh-confluence" preserveAspectRatio="none"
      label="Three paths to Shorewalking" description="Palimpsest, Theophany and the Walking Root meet at a single point along the same margin.">
      <g stroke="currentColor" fill="none">
        <path d="M160 0V34H398L480 103" />
        <path d="M469 0Q469 48 480 103Q491 48 491 0" stroke="#eed193" />
        <path d="M800 0C800 85 561 8 480 103 M800 7Q824 19 829 0Q809 0 800 7" stroke="#dce3d5" />
        {[-1, 1].map(side => <g key={side} transform={`translate(480 103) scale(${side} 1)`}>
          <path d="M0 0C89-30 146 30 262 0S398 18 480 0" />
          <path d="M0 0Q120-12 224 5T480 8" stroke="#bc4557" />
        </g>)}
      </g>
    </DiagramSvg>
    <div className="sh-end">Shorewalking</div>
  </section>;
}
