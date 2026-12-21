import { SiNECalibratedRule } from '../chrome/markers';
import { type CSSProperties } from 'react';
import { PublicationImage } from '../images/publication';
import { historyErasFor, type EraId } from '../history/timeline';
import { useLocale } from '../site';

const ERA_YEAR_LABELS: Record<EraId, string> = {
  'before-fracture': 'Pre-0',
  'fracture-shore': 'IY 0',
  'coalition-famine': 'IY 742',
  'imperial-founding': 'IY 1025',
  'industry-continuance': 'IY 1249',
  'glass-lattice': 'IY 1404',
  'long-green': 'IY 1496–1568',
};

export function HistoryShowcase({ href }: { href: string }) {
  const locale = useLocale();
  const pt = locale === 'pt-br';

  return (
    <div className="exhibition history-exhibit">
      <PublicationImage
        asset="history-grand-index"
        alt=""
        className="scene-art"
        sizes="100vw"
        fit="cover"
        focalPoint="50% 42%"
        loading="eager"
      />

      <div className="history-stage-grid">
        <div className="history-hero">
          <p className="history-eyebrow catalog-label">
            {pt ? 'Cronologia imperial · AI 0 — 1568' : 'Imperial chronology · IY 0 — 1568'}
          </p>

          <a className="history-title-link pearl-interaction" href={href}>
            <h2 className="history-title">
              <span className="pearl-text history-title-mark" data-history-title="">
                {pt ? 'História' : 'History'}
              </span>
            </h2>
          </a>

          <span className="history-hero-rule"><SiNECalibratedRule diamond /></span>

          <p className="history-subtext">
            {pt ? 'Da Fratura da Lua ao ano de 1568, conheça sete eras de reinados e acordos pelos registros que chegaram até nós.'
              : 'From the Twelvefold Fracture of the Moon to the Long Green of 1568 — seven eras of crowns, compacts, and surviving records.'}
          </p>

          <a className="domain-entry history-entry pearl-interaction" href={href}>
            <span className="pearl-text">{pt ? 'Explorar cronologia' : 'Enter Chronology'}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <nav
          className="history-era-ledger"
          aria-label={pt ? 'Eras da cronologia imperial' : 'Imperial chronology eras'}
        >
          <div className="history-era-axis" aria-hidden="true" />
          <ol className="history-era-list">
            {historyErasFor(locale).map(era => (
              <li
                key={era.id}
                className="history-era-item"
                style={{ '--era-stop-accent': era.atmosphere.accent } as CSSProperties}
              >
                <a
                  className="history-era-stop"
                  href={`${href}?era=${era.id}`}
                  aria-label={`Era ${era.roman}: ${era.label} (${era.span})`}
                >
                  <span className="history-era-reveal sine-panel" aria-hidden="true">
                    <span className="history-era-reveal-roman">ERA {era.roman}</span>
                    <span className="history-era-reveal-name">{era.label}</span>
                  </span>
                  <span className="history-era-tick" aria-hidden="true" />
                  <span className="history-era-year">{pt ? ERA_YEAR_LABELS[era.id].replace('IY', 'AI').replace('Pre-', 'Pré-') : ERA_YEAR_LABELS[era.id]}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
