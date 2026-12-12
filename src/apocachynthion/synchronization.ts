import type { AssetId } from '../images/publication';

export type SyncRelationId = 'correspondence' | 'interrelation' | 'convergence';

export const syncRelations: readonly {
  id: SyncRelationId;
  code: string;
  name: string;
  subtitle: string;
  accent: 'aqua' | 'lilac';
  asset: AssetId;
  summary: string;
}[] = [
  {
    id: 'correspondence',
    code: '01',
    name: 'Correspondence',
    subtitle: 'Separate lines',
    accent: 'aqua',
    asset: 'apocachynthion-sync-correspondence',
    summary: 'Similar Anchors resonate. The two lines stay separate, but the other Dive can steady a Redactor or pull them off balance.',
  },
  {
    id: 'interrelation',
    code: '02',
    name: 'Interrelation',
    subtitle: 'Entangled lines',
    accent: 'aqua',
    asset: 'apocachynthion-sync-interrelation',
    summary: 'Two Anchor Lines become entangled. Either Redactor can follow the other’s Anchor back. If one Drowns while they are joined, both Drown.',
  },
  {
    id: 'convergence',
    code: '03',
    name: 'Convergence',
    subtitle: 'Contact established',
    accent: 'lilac',
    asset: 'apocachynthion-sync-convergence',
    summary: 'The contact axis shows where a Synchronizer has connected to the Anchor Line. They can help the Redactor find the way back, but the return can still fail.',
  },
];
