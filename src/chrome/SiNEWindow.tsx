import type { HTMLAttributes, ReactNode } from 'react';
import { m } from 'motion/react';
import { motionTokens, useMotionPreference } from '../motion/system';
import { SiNECircularEmblem } from './SiNECircularEmblem';
import './chrome.css';

export type ChromeSurface = 'obsidian' | 'smoked' | 'clear';

export type SiNEWindowProps = HTMLAttributes<HTMLDivElement> & {
  refCode?: string;
  cat?: string;
  status?: string;
  headerSlot?: ReactNode;
  footerSlot?: ReactNode;
  surface?: ChromeSurface;
  watermark?: boolean;
  ticks?: boolean;
  grain?: boolean;
  animateChrome?: boolean;
  children: ReactNode;
};

export function SiNEWindow({
  refCode,
  cat,
  status,
  headerSlot,
  footerSlot,
  surface = 'obsidian',
  watermark = false,
  ticks = false,
  grain = true,
  animateChrome = true,
  className,
  children,
  ...rest
}: SiNEWindowProps) {
  const reduced = useMotionPreference();
  const hasBar = Boolean(refCode || cat || status || headerSlot);
  const skipMotion = reduced || !animateChrome;

  return (
    <div
      {...rest}
      className={['sine-window', `sine-glass--${surface}`, className].filter(Boolean).join(' ')}
    >
      {grain && <span className="sine-grain-layer" aria-hidden="true" />}
      {watermark && (
        <div className="sine-window-watermark" aria-hidden="true">
          <SiNECircularEmblem mode="watermark" className="sine-window-watermark-svg" decorative />
        </div>
      )}
      <m.span
        className="sine-window-frame sine-brackets"
        aria-hidden="true"
        initial={skipMotion ? false : { opacity: 0, scale: 1.012 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: skipMotion ? 0 : motionTokens.selection, ease: motionTokens.ease }}
      />
      {hasBar && (
        <>
          <div className="sine-window-bar">
            <div className="sine-window-meta">
              {refCode && (
                <span className="sine-window-meta-item">
                  <span className="sine-window-meta-key">REF:</span>
                  <span className="sine-window-meta-val">{refCode}</span>
                </span>
              )}
              {cat && (
                <span className="sine-window-meta-item">
                  <span className="sine-window-meta-key">CAT.</span>
                  <span className="sine-window-meta-val">{cat}</span>
                </span>
              )}
              {status && (
                <span className="sine-window-meta-item">
                  <span className="sine-window-meta-val">{status}</span>
                </span>
              )}
            </div>
            {headerSlot && <div className="sine-window-bar-slot">{headerSlot}</div>}
          </div>
          <m.span
            className="sine-window-hairline"
            aria-hidden="true"
            initial={skipMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: skipMotion ? 0 : motionTokens.settle, ease: motionTokens.ease }}
          />
          {ticks && <span className="sine-ticks-h" aria-hidden="true" />}
        </>
      )}
      <div className="sine-window-body">{children}</div>
      {footerSlot && (
        <div className="sine-window-footer">
          {ticks && <span className="sine-ticks-h" aria-hidden="true" />}
          {footerSlot}
        </div>
      )}
    </div>
  );
}

export type SiNEPanelProps = HTMLAttributes<HTMLElement> & {
  surface?: ChromeSurface;
  tag?: string;
  grain?: boolean;
  interactive?: boolean;
  as?: 'div' | 'section' | 'article' | 'figure' | 'li';
  children: ReactNode;
};

export function SiNEPanel({
  surface = 'smoked',
  tag,
  grain = false,
  interactive = false,
  as: Tag = 'div',
  className,
  children,
  ...rest
}: SiNEPanelProps) {
  return (
    <Tag
      {...rest}
      className={[
        'sine-panel',
        `sine-glass--${surface}`,
        interactive ? 'sine-panel--interactive' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {grain && <span className="sine-grain-layer" aria-hidden="true" />}
      {tag && <span className="sine-panel-tag">{tag}</span>}
      {children}
    </Tag>
  );
}
