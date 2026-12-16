export const systemsArchivePath = '/systems/archive';
export const archiveTopics = ['archive', 'book', 'pages', 'primordials', 'precursors', 'time'] as const;
export type ArchiveTopic = typeof archiveTopics[number];
export type ArchiveView = 'singularity' | 'map' | ArchiveTopic;

export function archivePath(view: ArchiveView) {
  if (view === 'singularity') return systemsArchivePath;
  return systemsArchivePath + (view === 'map' ? '/map' : '/read/' + view);
}

export function archiveView(path: string): ArchiveView | undefined {
  if (path === systemsArchivePath) return 'singularity';
  if (path === archivePath('map')) return 'map';
  return archiveTopics.find(topic => path === archivePath(topic));
}
