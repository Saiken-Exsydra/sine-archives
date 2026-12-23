import { memo } from 'react';
import { endpoints, previewScale, rimHeight } from './camera';
import type { ExchangeStep, Priority } from './doctrine';
import { blackGlass, crimson } from './drafting';
import { Phase, steps } from './Instruments';
import { terminalHref } from './routes';

function Bowl() {
  return <g stroke="url(#cp-glass-rim)" fill={blackGlass} strokeWidth="3" strokeLinejoin="bevel">
    <path d="M-131 0Q-120 112-42 137L0 181 42 137Q120 112 131 0Z"/>
    <path d="M-131 0-72 24-42 137-94 99Z" fill="#171416"/>
    <path d="M-72 24 0 181-42 137Z" fill="url(#cp-reflection)" fillOpacity=".64"/>
    <path d="M131 0 72 24 42 137 94 99Z" fill="#100d0f"/>
    <path d="M72 24 0 181 42 137Z" fill="#0b0a0b"/>
    <path d="M-42 137 0 151 42 137M0 181V29" fill="none"/>
    <ellipse rx="131" ry="31" strokeWidth="4.5"/>
    {[115, 86, 62, 42, 20].map(r => <ellipse key={r} rx={r} ry={r * .22} fill="none" stroke={crimson} strokeWidth="2"/>)}
    <use href="#cp-flare" color="var(--sine-pearl)"/>
  </g>;
}

// Intermediate contour lines extend the surface around the acquired rim
// while the field of view is still wider than the terminal cross-section.
const Survey = memo(function Survey() {
  return <g className="cp-survey" clipPath="url(#cp-surface)" transform={`translate(0 ${rimHeight})`} fill="none" stroke="var(--sine-aqua)">
    {steps(29).map(i => {
      const r = 184 + 29 * i + i * i * .73;
      const line = steps(128).map(j => {
        const a = Math.PI * j / 64;
        const d = r * (1 + .075 * Math.sin(5 * a + r / 580) + .026 * Math.cos(9 * a - r / 190)
          + .011 * Math.sin(17 * a - r / 130));
        return `${Math.round(d * Math.cos(a))} ${Math.round(.39 * d * Math.sin(a))}`;
      });
      return <path key={i} d={`M${line.join('L')}Z`} opacity={i % 5 ? .17 : .43} strokeWidth=".8"/>;
    })}
    <path d="M-186-35V-80H-125M125-80H186V-35M186 35V80H125M-125 80H-186V35" strokeWidth="1.4"/>
  </g>;
});

export const Sink = memo(function Sink({ priority, labels = true }: { priority: Priority; labels?: boolean }) {
  return <>
    {labels && <Survey/>}
    <g className="cp-rim" transform={`translate(0 ${rimHeight})`}>
      <g className="cp-preview"><Bowl/></g>
      {labels && <g className="cp-section-phase">
        <g transform="scale(1.67 .57)"><Phase priority={priority}/></g>
        <use href="#cp-flare" color="var(--sine-pearl)"/>
      </g>}
    </g>
    {labels && <g className="cp-caption">
      <path d="M109-99 243-270H443"/><text x="243" y="-282">LOCAL LINKS</text>
      <path d="M-219 5-352 141H-466"/><text x="-466" y="128">COOLING</text>
      <path d="M82 117 219 232H394"/><text x="219" y="219">BLACK GLASS</text>
    </g>}
  </>;
});

function Resonance({ priority }: { priority: Priority }) {
  return <g className="cp-resonance">
    <circle r="103" stroke="currentColor" strokeWidth="1.6" fill="none"/>
    <Phase priority={priority}/>
    <circle r="54" fill="none" stroke="currentColor"/>
    <use href="#cp-flare" transform="scale(1.8)"/>
  </g>;
}

export function Pair({ trace, priority, select }: { trace: boolean; priority: Priority; select: (index: number) => void }) {
  return <g data-trace={trace}>
    {endpoints.map(({ x, y }, i) => <g key={x} transform={`translate(${x} ${y})`}>
      <a href={terminalHref('glass-sink')} tabIndex={-1} className="cp-target cp-endpoint" onClick={() => select(i)}>
        <rect x="-135" y="-54" width="270" height="190" fill="transparent"/>
        <g className="cp-rim" transform={`scale(${previewScale})`}><Bowl/></g>
        <g transform="translate(0 -2) scale(1.16 .39)"><Resonance priority={priority}/></g>
        <g className="cp-caption" textAnchor="middle">
          <text y="106">GLASS SINK {i ? 'B' : 'A'} ↘</text>
          {trace && <text className="cp-message" y="136">STORM WARNING</text>}
        </g>
      </a>
    </g>)}
  </g>;
}

function GlassTerminal({ active }: { active: boolean }) {
  return <g fill="url(#cp-plate)" stroke="url(#cp-pearl)" strokeWidth="1.5">
    <path d="M-74 44-54 28H54L74 44V51H-74Z"/>
    <path d="M-74 44H74L62 56H-62Z" fill="url(#cp-obsidian)"/>
    <path d="M-59-48H59L67-40V29L58 38H-58L-67 29V-40Z" fill="url(#cp-pearl)"/>
    <path d="M-67 29-57 21V-39L-67-40ZM67-40 57-39V21L67 29Z" fill="url(#cp-plate)"/>
    <path d="M-56-37H56V22H-56Z" fill="url(#cp-obsidian)"/>
    <path d="M-55-36H16L-42 21H-55Z" fill="url(#cp-pearl)" opacity=".12" stroke="none"/>
    <path d="M-42 30H-18M18 30H42" stroke="var(--bg)"/>
    <g stroke="currentColor" color={active ? 'var(--sine-aqua)' : 'var(--sine-platinum)'} strokeWidth="2.5" fill="none">
      {active ? <path d="M-24-24H24V9H-24ZM-24-24 0-6 24-24M-24 9-7-11M24 9 7-11"/>
        : <path d="M-16-7H16" opacity=".6"/>}
      <circle cy="30" r="3" stroke="var(--bg)" fill={active ? 'currentColor' : 'var(--bg)'}/>
    </g>
  </g>;
}

// Each terminal connects only to its own Sink. Both Sinks change together.
export function ExchangeDiagram({ step, ground = false }: { step: ExchangeStep; ground?: boolean }) {
  const x = ground ? 205 : 152;
  const y = ground ? 16 + rimHeight * .47 : 32;
  return <g className="cp-exchange" data-open={step.open} textAnchor="middle">
    {(['south', 'north'] as const).map(place => {
      const side = place === 'south' ? -1 : 1;
      const sending = step.from === place;
      const status = step.open ? (sending ? 'Sent' : 'Received') : (sending ? 'Queued' : 'Waiting');
      return <g key={place} data-place={place}>
        <g transform={`scale(${side} 1)`} fill="none" stroke="var(--sine-aqua)" strokeWidth="2">
          <path className="cp-carrier" style={{ animationDirection: sending ? 'normal' : 'reverse' }}
            d={`M323-118V-86L${x + 30} ${y - 17}H${x}`}/>
        </g>
        <g transform={`translate(${side * 323} -174)`}>
          <GlassTerminal active={sending || step.open}/>
          <g className="cp-caption">
            <text y="-99">{place} terminal</text>
            <text y="-67" className={sending || step.open ? 'cp-message' : ''}>{status}</text>
          </g>
        </g>
        <g transform={`translate(${side * x} ${y})`}>
          {!ground && <g transform="scale(.51)"><Bowl/></g>}
          <g className="cp-resonance" fill="none" stroke="currentColor" strokeWidth="2">
            <ellipse rx="94" ry="29"/>
            <ellipse rx="83" ry="24" strokeDasharray="3 5"/>
            <use href="#cp-flare" stroke="none" fill="currentColor"/>
          </g>
          <g className="cp-caption"><text y={ground ? 143 : 132}>Glass Sink {place === 'south' ? 'A' : 'B'}</text></g>
        </g>
      </g>;
    })}
    <g className="cp-caption">
      <text className="cp-clock" y="-155">{step.time}</text>
      <path d="M-104-134H104"/>
      <text y="-101" className={step.open ? 'cp-message' : ''}>{step.open ? 'Batch exchange' : 'Batch queued'}</text>
    </g>
  </g>;
}
