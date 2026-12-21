import { useId } from 'react';
import { useLocale } from '../../site';
import { SiNECircularEmblem } from '../SiNECircularEmblem';

export function SiNERecordSeal({ ring, className = '' }: { ring: string; className?: string }) {
  const path = useId();
  const pt = useLocale() === 'pt-br';
  return <span className={'sine-record-seal ' + className} aria-hidden="true">
    <svg viewBox="0 0 120 120" fill="none">
      <defs><path id={path} d="M60 9a51 51 0 1 1 0 102a51 51 0 1 1 0-102" /></defs>
      <circle cx="60" cy="60" r="59" stroke="currentColor" />
      <circle cx="60" cy="60" r="44" stroke="currentColor" />
      <circle cx="60" cy="60" r="41" stroke="currentColor" strokeDasharray="1 4" />
      <text fill="currentColor" fontSize="7" textLength="316" lengthAdjust="spacing">
        <textPath href={'#' + path}>SiNE ARCHIVES ◆ {ring} ◆ {pt ? 'CÓPIA DE ARQUIVO' : 'ARCHIVE COPY'} ◆</textPath>
      </text>
    </svg>
    <SiNECircularEmblem mode="seal" decorative />
  </span>;
}
