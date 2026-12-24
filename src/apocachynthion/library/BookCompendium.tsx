import { useRef, useState, type ReactNode } from 'react';
import { SiNERegistrationMark } from '../../chrome/markers';
import { PublicationImage } from '../../images/publication';
import { useMotionPreference } from '../../motion/system';
import { navigateTabs } from '../referenceTabs';
import { useLocale } from '../../site';
import { bookPlates } from './book-plates';
import { InscriptionPlate } from './InscriptionPlate';
import './book.css';

export function BookCompendium({
  title,
  backLink,
}: {
  title: string;
  backLink: ReactNode;
}) {
  const locale = useLocale();
  const pt = locale === 'pt-br';
  const bookPlatesData = bookPlates[locale];
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const tabs = useRef<HTMLDivElement>(null);
  const reduced = useMotionPreference();
  const plate = bookPlatesData[activeIndex];

  function stepPlate(delta: number) {
    const next = (activeIndex + delta + bookPlatesData.length) % bookPlatesData.length;
    setDirection(delta);
    setActiveIndex(next);
    const tab = tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next];
    tab?.focus({ preventScroll: true });
    tabs.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  }

  return (
    <section className="redactory-wing-room book-room" aria-labelledby="academy-book-title">
      <div className="book-inner">
        <div className="redactory-wing-top">
          <p className="redactory-file-strip mark-meta">SINE-RED-BOK · {pt ? 'GUIA DE SÍMBOLOS' : 'REFERENCE PLATES'}</p>
          {backLink}
        </div>
        <header className="book-hero">
          <h1 id="academy-book-title" className="redactory-wing-title" tabIndex={-1} data-academy-heading>
            {title}
          </h1>
          <p className="book-lead">{pt ? 'O que significa cada símbolo na ficha de um Redactor.' : 'A guide to the symbols on a Redactor’s record.'}</p>
          <InscriptionPlate />
        </header>

        <div className="book-tab-bar sine-toggles" ref={tabs} onKeyDown={navigateTabs} role="tablist" aria-label={pt ? 'Pranchas de referência do Livro' : 'The Book reference plates'}>
          {bookPlatesData.map((item, index) => {
            const selected = item.id === plate.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`book-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="book-plate-folio"
                className="book-tab pearl-interaction"
                data-selected={selected}
                data-plate={item.id}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setDirection(Math.sign(index - activeIndex));
                  setActiveIndex(index);
                }}
              >
                <span className="book-tab-num"><span>{pt ? 'PRANCHA ' : 'PLATE '}</span>{item.numeral}</span>
                <span className="book-tab-label pearl-text">{item.shortTitle}</span>
              </button>
            );
          })}
        </div>

        {/* Active Reference Plate Folio */}
        <article
          key={plate.id}
          tabIndex={0}
          data-direction={direction}
          id="book-plate-folio"
          role="tabpanel"
          aria-labelledby={`book-tab-${plate.id}`}
          className="book-folio"
          data-active-plate={plate.id}
        >
          <div className="book-folio-head">
            <h2 className="book-folio-title">{plate.title}</h2>
            <p className="book-folio-note">{plate.note}</p>
          </div>

          {plate.cards && (
            <div className="book-symbol-grid" data-count={plate.cards.length}>
              {plate.cards.map((card) => (
                <div key={card.id} className="book-symbol-card" data-accent={card.accent ?? 'pearl'}>
                  <div className="book-card-top">
                    <SiNERegistrationMark variant="crop" />
                    <div className="book-card-glyph">
                      <PublicationImage
                        asset={card.asset}
                        alt={pt ? `Símbolo de ${card.name}` : `${card.name} symbol`}
                        sizes="168px"
                        className={card.preserveColor ? undefined : 'academy-monochrome-mark'}
                        loading="eager"
                      />
                    </div>
                    <div className="book-card-codes">
                      <span className="book-card-code">{card.code}</span>
                      {card.secondaryAsset && (
                        <span className="book-card-altglyph" title={card.secondaryLabel}>
                          <PublicationImage
                            asset={card.secondaryAsset}
                            alt={card.secondaryLabel ?? ''}
                            sizes="20px"
                            className="academy-monochrome-mark"
                          />
                          <span>MONO</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="book-card-heading">
                    <h3>{card.name}</h3>
                    <span>{card.subtitle}</span>
                  </div>
                  <p className="book-card-summary">{card.summary}</p>
                </div>
              ))}
            </div>
          )}

          {plate.depthRows && (
            <div className="book-depth-matrix">
              <div className="book-depth-header" aria-hidden="true">
                <span>{pt ? 'FAIXA' : 'DEPTH BAND'}</span>
                <span>{pt ? 'PROFUNDIDADE DA ANCHOR' : 'ANCHOR DEPTH'}</span>
                <span>{pt ? 'PROFUNDIDADE DO DIVE' : 'DIVE DEPTH'}</span>
              </div>
              {plate.depthRows.map((row) => (
                <div key={row.band} className="book-depth-row" data-accent={row.accent}>
                  <div className="book-depth-band">
                    <span className="book-depth-code">{row.code}</span>
                    <strong>{row.band}</strong>
                  </div>
                  <div className="book-depth-cell">
                    <div className="book-card-glyph">
                      <PublicationImage
                        asset={row.anchorAsset}
                        alt={pt ? `Símbolo de ${row.anchorTitle}` : `${row.anchorTitle} symbol`}
                        sizes="84px"
                        className="academy-monochrome-mark"
                        loading="eager"
                      />
                    </div>
                    <div>
                      <h3>{row.anchorTitle}</h3>
                      <p>{row.anchorDetail}</p>
                    </div>
                  </div>
                  <div className="book-depth-cell">
                    <div className="book-card-glyph">
                      <PublicationImage
                        asset={row.diveAsset}
                        alt={pt ? `Símbolo de ${row.diveTitle}` : `${row.diveTitle} symbol`}
                        sizes="84px"
                        className="academy-monochrome-mark"
                        loading="eager"
                      />
                    </div>
                    <div>
                      <h3>{row.diveTitle}</h3>
                      <p>{row.diveDetail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <footer className="book-folio-footer">
            <div className="book-pager" role="group" aria-label={pt ? 'Folhear as pranchas de referência' : 'Flip between reference plates'}>
              <button type="button" className="book-page-btn" onClick={() => stepPlate(-1)}>
                ← {pt ? 'ANTERIOR' : 'PREVIOUS'}
              </button>
              <span className="book-page-status" aria-live="polite">
                {plate.index} / {String(bookPlatesData.length).padStart(2, '0')}
              </span>
              <button type="button" className="book-page-btn" onClick={() => stepPlate(1)}>
                {pt ? 'PRÓXIMA' : 'NEXT PLATE'} →
              </button>
            </div>
          </footer>
        </article>
      </div>
    </section>
  );
}
