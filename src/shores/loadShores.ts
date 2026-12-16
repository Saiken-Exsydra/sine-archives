type Shores = typeof import('./Shores').Shores;

export let LoadedShores: Shores | undefined;
export let beginSaltfall: typeof import('./Shores').beginSaltfall | undefined;
let loading: Promise<Shores> | undefined;

export function loadShores() {
  return loading ??= import('./Shores').then(({ Shores, beginSaltfall: begin }) => {
    beginSaltfall = begin;
    LoadedShores = Shores;
    return Shores;
  });
}
