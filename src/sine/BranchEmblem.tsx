import { useId, useMemo } from 'react';
import entropySvg from '../art/branches/entropy.svg?raw';
import hourglassSvg from '../art/branches/hourglass.svg?raw';
import magiSvg from '../art/branches/magi.svg?raw';
import evanoteSvg from '../art/branches/evanote.svg?raw';
import advitaSvg from '../art/branches/advita.svg?raw';
import clepsydraSvg from '../art/branches/clepsydra.svg?raw';
import type { BranchId } from './routes';

const BRANCH_SVGS: Record<BranchId, string> = {
  entropy: entropySvg,
  hourglass: hourglassSvg,
  magi: magiSvg,
  evanote: evanoteSvg,
  advita: advitaSvg,
  clepsydra: clepsydraSvg,
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function scopeSvgIds(rawSvg: string, prefix: string, decorative: boolean): string {
  const ids = new Set<string>();
  rawSvg.replace(/\bid="([^"]+)"/g, (_, id: string) => {
    ids.add(id);
    return _;
  });

  let scoped = rawSvg;
  for (const id of ids) {
    const next = `${prefix}-${id}`;
    const escaped = escapeRegExp(id);
    scoped = scoped
      .replace(new RegExp(`\\bid="${escaped}"`, 'g'), `id="${next}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${next})`)
      .replace(new RegExp(`(\\b(?:xlink:)?href)="#${escaped}"`, 'g'), `$1="#${next}"`);
  }

  scoped = scoped.replace(/\baria-labelledby="([^"]+)"/g, (_, list: string) => {
    const mapped = list
      .split(/\s+/)
      .filter(Boolean)
      .map(token => (ids.has(token) ? `${prefix}-${token}` : token))
      .join(' ');
    return `aria-labelledby="${mapped}"`;
  });

  if (decorative) {
    scoped = scoped.replace(/<svg\b([^>]*)>/, (_, attrs: string) => {
      const cleaned = attrs
        .replace(/\s+role="[^"]*"/g, '')
        .replace(/\s+aria-labelledby="[^"]*"/g, '')
        .replace(/\s+aria-hidden="[^"]*"/g, '')
        .replace(/\s+focusable="[^"]*"/g, '');
      return `<svg${cleaned} aria-hidden="true" focusable="false">`;
    });
  } else {
    scoped = scoped.replace(/<svg\b([^>]*)>/, (_, attrs: string) => {
      const cleaned = attrs.replace(/\s+focusable="[^"]*"/g, '');
      return `<svg${cleaned} focusable="false">`;
    });
  }

  return scoped;
}

export function BranchEmblem({
  branch,
  className,
  decorative = true,
}: {
  branch: BranchId;
  className?: string;
  decorative?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const html = useMemo(
    () => scopeSvgIds(BRANCH_SVGS[branch], `sine-${branch}-${uid}`, decorative),
    [branch, uid, decorative],
  );

  return (
    <span
      className={className ? `sine-branch-emblem ${className}` : 'sine-branch-emblem'}
      data-branch-emblem={branch}
      aria-hidden={decorative ? true : undefined}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
