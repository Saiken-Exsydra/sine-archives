import catalogRaw from '../content/soundtracks/catalog.json?raw';
import {
  loadSoundtracksPublication,
  type Recording,
} from '../content/soundtracks-publication';

export type { Recording };

export const { recordings } = loadSoundtracksPublication(catalogRaw, {
  includeDrafts: Boolean(import.meta.env.DEV),
});
