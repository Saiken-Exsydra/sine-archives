export const sinePath = '/sine';
export const branchIds = [
  'entropy',
  'hourglass',
  'magi',
  'evanote',
  'advita',
  'clepsydra',
] as const;

export type BranchId = (typeof branchIds)[number];
export type SineView = 'overview' | BranchId;

export function sineRoute(path: string): SineView | undefined {
  if (path === sinePath) return 'overview';
  return branchIds.find(id => path === `${sinePath}/${id}`);
}

export function sineHref(view: SineView = 'overview'): string {
  return `#${sinePath}${view === 'overview' ? '' : `/${view}`}`;
}
