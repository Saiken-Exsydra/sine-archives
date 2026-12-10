type Bloom = typeof import('./Bloom').Bloom;

export let LoadedBloom: Bloom | undefined;
let loading: Promise<Bloom> | undefined;

export function loadBloom() {
  return loading ??= import('./Bloom').then(({ Bloom }) => {
    LoadedBloom = Bloom;
    return Bloom;
  });
}
