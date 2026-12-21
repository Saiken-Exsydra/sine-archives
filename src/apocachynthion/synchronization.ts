import type { AssetId } from '../images/publication';

export type SyncRelationId = 'correspondence' | 'interrelation' | 'convergence';

const relationsFor = (pt: boolean): readonly {
  id: SyncRelationId;
  code: string;
  name: string;
  subtitle: string;
  accent: 'aqua' | 'lilac';
  asset: AssetId;
  summary: string;
}[] => [
  {
    id: 'correspondence',
    code: '01',
    name: pt ? 'Correspondência' : 'Correspondence',
    subtitle: pt ? 'Linhas separadas' : 'Separate lines',
    accent: 'aqua',
    asset: 'apocachynthion-sync-correspondence',
    summary: pt
      ? 'Anchors parecidas entram em ressonância. As duas linhas continuam separadas, mas o outro Dive pode dar mais firmeza ao Redactor ou tirá-lo do equilíbrio.'
      : 'Similar Anchors resonate. The two lines stay separate, but the other Dive can steady a Redactor or pull them off balance.',
  },
  {
    id: 'interrelation',
    code: '02',
    name: pt ? 'Inter-relação' : 'Interrelation',
    subtitle: pt ? 'Linhas entrelaçadas' : 'Entangled lines',
    accent: 'aqua',
    asset: 'apocachynthion-sync-interrelation',
    summary: pt
      ? 'As linhas de duas Anchors se entrelaçam. Cada Redactor pode seguir a Anchor do outro pra voltar. Se um entrar em Drowning enquanto estiverem conectados, os dois entram.'
      : 'Two Anchor Lines become entangled. Either Redactor can follow the other’s Anchor back. If one Drowns while they are joined, both Drown.',
  },
  {
    id: 'convergence',
    code: '03',
    name: pt ? 'Convergência' : 'Convergence',
    subtitle: pt ? 'Contato estabelecido' : 'Contact established',
    accent: 'lilac',
    asset: 'apocachynthion-sync-convergence',
    summary: pt
      ? 'O eixo de contato indica onde um Synchronizer se conectou à linha da Anchor. Ele pode ajudar o Redactor a achar o caminho de volta, mas o retorno ainda pode falhar.'
      : 'The contact axis shows where a Synchronizer has connected to the Anchor Line. They can help the Redactor find the way back, but the return can still fail.',
  },
];

export const syncRelations = { en: relationsFor(false), 'pt-br': relationsFor(true) };
