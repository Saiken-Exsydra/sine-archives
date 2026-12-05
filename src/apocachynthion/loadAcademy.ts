type Academy = typeof import('./Apocachynthion').Apocachynthion;

export let LoadedAcademy: Academy | undefined;
let loading: Promise<Academy> | undefined;

export function loadAcademy() {
  return loading ??= import('./Apocachynthion').then(({ Apocachynthion }) => {
    LoadedAcademy = Apocachynthion;
    return Apocachynthion;
  });
}
