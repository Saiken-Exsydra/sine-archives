type Archive = typeof import('./ArchiveEntry').default;
export let LoadedArchive: Archive | undefined;
let loading: Promise<Archive> | undefined;

export function loadArchive() {
  return loading ??= import('./ArchiveEntry').then(module => LoadedArchive = module.default);
}
