export const fleetPath = '/history/wvs-fleet';
export const blackIds = ['black-basilica', 'black-choir', 'black-reliquary', 'black-sepulcher'] as const;
export const classIds = [
  'transept',
  'belfry',
  'procession',
  'cloister',
  'vesper',
  'mercy-nave',
  'sacristy',
  'ossuary',
] as const;
export const chapters = ['fleet', 'victorian-rite', 'black-cores', 'convergence'] as const;
export type BlackId = (typeof blackIds)[number];
export type VesselId = BlackId | (typeof classIds)[number];
export type FleetView = VesselId | (typeof chapters)[number];

export function fleetRoute(path: string) {
  if (path === fleetPath) return 'fleet';
  return [...blackIds, ...classIds, ...chapters].find((id) => path === fleetPath + '/' + id);
}
export const fleetHref = (id: FleetView) => '#' + fleetPath + (id === 'fleet' ? '' : '/' + id);
export const isBlack = (id: VesselId): id is BlackId => blackIds.some((value) => id === value);
