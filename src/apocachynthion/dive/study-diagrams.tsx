import type { CSSProperties } from 'react';
import { useLocale } from '../../site';
import type { StudyKind } from './expanded-copy';
import { HammerSpecimen } from './specimens';

function Anchor({ x, y }: { x: number; y: number }) {
  return <path className="study-anchor" d={`M${x} ${y - 7}l7 7-7 7-7-7z`} />;
}

function Point({ x, y }: { x: number; y: number }) {
  return <circle className="study-point" r="4.5" style={{ '--point-x': `${x}px`, '--point-y': `${y}px` } as CSSProperties} />;
}

function Chair({ malformed = false }: { malformed?: boolean }) {
  return <path className="study-object" d={malformed
    ? 'M262 37l15 5-2 31 30 4 11 11-13 9-4 26m-35-35-6 38m7-44-4-45m45 53 10 20'
    : 'M262 37h13v38h28v15h-42zm3 53v36m35-36v36m-25-51h28l11 8v38m0-38-11 7'} />;
}

function Bands({ selected = -1 }: { selected?: number }) {
  return <g className="study-bands">
    {[31, 70, 109].map((y, index) => <rect key={y} x="34" y={y} width="292" height="39" data-band={index} data-selected={index === selected} />)}
    <g className="study-type">
      <text x="45" y="54">Shallow</text><text x="45" y="93">Deep</text><text x="45" y="132">Abyssal</text>
    </g>
  </g>;
}

function StudyDrawing({ kind, step }: { kind: Exclude<StudyKind, 'opening' | 'instance' | 'reshape'>; step: number }) {
  const pt = useLocale() === 'pt-br';
  const label = (x: number, y: number, en: string, br: string) =>
    <text x={x} y={y} className="study-label" textAnchor="middle">{pt ? br : en}</text>;
  switch (kind) {
    case 'nail':
      return <>
        <path className="study-object" d="M232 28h72v114h-72z" />
        <path className="study-faint" d="M246 40v83m16-71v75m21-93v103" />
        <g transform={`translate(${step ? 56 : 0} 0)`}>
          <path className="study-object" d="M172 69h5v10h64l8 4-8 4h-64v10h-5z" />
        </g>
        {step === 1 && <path className="study-trace" d="M87 83h119m-10-7 10 7-10 7" />}
        {label(260, 159, 'Wood', 'Madeira')}
      </>;
    case 'metal':
      return <><path className="study-faint" d="M59 65h236v8H59z" />
        <path className="study-object" d="M59 91h100q16 0 27 10l72 34 4-8-72-35q-15-10-31-10H59z" />
        {label(181, 46, 'Steel strip', 'Tira de aço')}</>;
    case 'descent':
      return <>
        <path className="study-quiet" d="M146 35h5v10h78l8 3-8 3h-78v9h-5z" />
        {label(79, 51, 'Nail', 'Prego')}
        {label(80, 158, 'Shape of the metal', 'Forma do metal')}
        <path className="study-faint" d="M119 104h110l35 16-3 6-35-15H119z" />
        <path className="study-quiet" d="M129 92h94l44 16" />
        <g className="dive-change" data-shown={step === 1}>
          <path className="study-trace" d="M180 57v42m-5-7 5 7 5-7" />
        </g>
        <Point x={180} y={step ? 113 : 47} />
      </>;
    case 'geometry':
      return <>
        <path className="study-faint" d="M82 34v99h195m-164-8V40m33 85V40m33 85V40m33 85V40m33 85V40M82 107h190M82 81h190M82 56h190" />
        <path className="study-trace" d="M99 119q99-3 157-69m-9 1 9-1-2 9" />
        <Point x={99} y={119} />
        {label(77, 24, 'Distance', 'Distância')}{label(239, 153, 'Time', 'Tempo')}
      </>;
    case 'rhythm':
      return <>
        <path className="study-faint" d="M52 89h256" />
        <path className="study-trace" d="M52 89h13l8-26 9 51 9-25h28l9-33 10 62 10-29h22l8-37 9 72 9-35h19l6-40 9 77 8-37h15l6-48 9 90 7-42h24" />
      </>;
    case 'architecture':
      return <>
        <path className="study-trace" d="M49 132V32h258v100m-232 0V47h206v85m-176 0V61h150v71m-127 0V72h103v60m-85 0V83h65v49m-46 0V96h29v36m-150 4 135-20 131 20" />
        <Point x={179} y={114} />
      </>;
    case 'intuition':
      return <>
        <path className="study-faint" d="M68 87h225" />
        <path className="study-quiet" d="M120 119c-32-36 5-72 39-54 28 15 33 61 73 59 20-1 33-13 36-27m-177-1c6-52 62-64 93-26 13 16 29 36 53 32" />
        <Point x={168} y={86} /><Point x={190} y={100} />
      </>;
    case 'anchor':
      return <>
        <path className={step ? 'study-trace' : 'study-quiet'} d="M86 81H269" />
        <Anchor x={79} y={81} /><Point x={270} y={81} />
        {step ? <path className="study-quiet" d="M175 52v22" /> : <circle className="study-quiet" cx="79" cy="81" r="17" />}
        {label(79, 118, 'Anchor', 'Anchor')}
        {label(270, 118, 'Redactor', 'Redactor')}
        {label(175, 44, 'Anchor Line', 'Anchor Line')}
      </>;
    case 'refraction':
      return <>
        <path className="study-quiet" d="m180 35 64 101H116Z" />
        <path className="study-faint" d="M48 92h264M180 32v101" />
        <path className="study-trace" d="M49 78h101l68 18 85 30m-8-7 8 7-10 1" />
        <Point x={150} y={78} /><Point x={218} y={96} />
      </>;
    case 'impact':
      return <>
        <path className="study-faint" d="M48 88h264v21H48zM49 119h262" />
        <path className="study-trace" d="M180 38v49m-6-9 6 9 6-9m-6 13 41 10 49 1m-90-11-41 10-49 1m90-11 22 21 33 16m-55-37-22 21-33 16" />
        <Point x={180} y={91} />
      </>;
    case 'strata':
      return <>
        <Bands selected={step} />
        <path className="study-faint" d="M170 33v113" />
        <Point x={170} y={50 + step * 39} />
        {label(239, 56, 'One bend', 'Uma dobra')}
        {label(239, 95, 'Deformation', 'Deformação')}
        {label(239, 134, 'Form', 'Forma')}
      </>;
    case 'anchor-depth':
      return <>
        <Bands selected={step} />
        <path className="study-quiet" d={step ? `M131 50h51V${50 + step * 39}h47` : 'M131 50h98'} strokeDasharray={step ? '4 3' : undefined} />
        <Anchor x={124} y={50} /><Point x={229} y={50 + step * 39} />
        {step > 0 && <path className="study-trace" d={`M177 ${50 + step * 39}h10m-5-5v10`} />}
      </>;
    case 'reach':
      return <>
        <path className="study-faint" d="M44 104h278m-278 18h278" />
        <g className="study-quiet"><path d="M98 99v10m32-10v10m32-10v10m32-10v10m32-10v10" /></g>
        <path className="study-trace" d={`M66 104H${98 + step * 32}`} />
        <Anchor x={59} y={104} /><Point x={98 + step * 32} y={104} />
        <Chair />
        {label(74, 150, 'Metal', 'Metal')}{label(275, 150, 'Chair', 'Cadeira')}
      </>;
    case 'overreach':
      return <>
        <Anchor x={48} y={85} />
        <path className="study-faint" d="M55 85h268" />
        {step === 0 ? <>
          <path className="study-trace" d="M55 85h100l15-9 12 16 14-18 15 11h19" strokeDasharray="5 3" /><Chair malformed />
        </> : <>
          <path className="study-trace" d="M55 85h44l9-12 7 22 8-10h14" strokeDasharray="5 3" />
          <path className="study-object" d="M138 40h134l29 27v65H138zm0 27h163M165 40v27m30-27v27m30-27v27m30-27v27M178 67v65m42-65v65m42-65v65" />
        </>}
      </>;
    case 'sinking':
      return <>
        <Bands selected={step === 1 ? 2 : 0} />
        <circle className="study-quiet" cx="205" cy="50" r="10" strokeDasharray="3 3" />
        {step !== 0 && <path className="study-trace" d={step === 1 ? 'M205 65q40 21 24 60m-2-9 2 9 7-5' : 'M229 128q16-34-23-64m0 8v-8l8 1'} />}
        <Point x={step === 1 ? 229 : 205} y={step === 1 ? 128 : 50} />
      </>;
    case 'drowning':
      return <>
        <Bands selected={0} />
        <path className="study-quiet" d="M136 50h122" />
        <Anchor x={129} y={50} /><Point x={258} y={50} />
        <path className="study-trace" d={step ? 'M258 50V32m-12-2h24m-17-8 10 14m0-14-10 14' : 'M258 50V17m-5 8 5-8 5 8'} />
      </>;
    case 'horizon':
      return <>
        <path className="study-faint" d="M25 113q155-100 310 0M25 122q155-71 310 0M25 132q155-43 310 0M25 145q155-17 310 0" />
        <path className="study-quiet" d="M163 148q24-49 14-104m20 104q-23-47-11-108" strokeDasharray="2 5" />
        <circle className="study-quiet" cx="181" cy="42" r="12" /><Point x={181} y={42} />
      </>;
  }
}

export function Study({ kind, step = 0 }: { kind: StudyKind; step?: number }) {
  let drawing;
  if (kind === 'opening') return null;
  if (kind === 'instance' || kind === 'reshape') {
    drawing = <div className="dive-hammer-study" data-phase={kind === 'instance' ? step : undefined}>
      <HammerSpecimen struck={kind === 'instance' && step > 0} released={step === 2}
        dependent={kind === 'instance'} before={step === 0} reshape={kind === 'reshape'} />
    </div>;
  } else {
    drawing = <svg className="dive-study-drawing" viewBox="0 0 360 170" aria-hidden="true" focusable="false">
      <StudyDrawing kind={kind} step={step} />
    </svg>;
  }
  return <div className="dive-diagram" data-diagram={kind} data-step={step}>{drawing}</div>;
}
