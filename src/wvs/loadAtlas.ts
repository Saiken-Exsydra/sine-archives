let loading: Promise<typeof import('./NavalAtlas')> | undefined;

export function loadNavalAtlas() {
  return loading ??= import('./NavalAtlas');
}
