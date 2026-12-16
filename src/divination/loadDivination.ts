type Divination = typeof import('./Divination').Divination;

export let LoadedDivination: Divination | undefined;
let loading: Promise<Divination> | undefined;

export function loadDivination() {
  return loading ??= import('./Divination').then(({ Divination }) => {
    LoadedDivination = Divination;
    return Divination;
  });
}
