import { readdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { loadSoundtracksPublication } from '../../src/content/soundtracks-publication.ts';

const content = new URL('../../src/content/', import.meta.url);
const tracksDir = new URL('../../public/music/tracks/', import.meta.url);

async function readText(file) {
  const bytes = await readFile(new URL(file, content));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error(`${file}: Save as UTF-8`);
  }
}

export async function readSoundtracksPublication() {
  const [catalogRaw, manifestRaw, trackEntries] = await Promise.all([
    readText('./soundtracks/catalog.json'),
    readFile(new URL('../../src/images/manifest.json', import.meta.url), 'utf8'),
    readdir(tracksDir, { withFileTypes: true }),
  ]);
  const assets = JSON.parse(manifestRaw);
  const audioFiles = new Set(
    trackEntries.filter(entry => entry.isFile()).map(entry => entry.name),
  );
  return loadSoundtracksPublication(catalogRaw, { assets, audioFiles });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const { recordings, allRecordings } = await readSoundtracksPublication();
    const drafts = allRecordings.filter(r => r.status === 'draft').length;
    const retired = allRecordings.filter(r => r.status === 'retired').length;
    console.log(
      `${recordings.length} soundtrack recordings validated` +
      (drafts || retired ? ` (${drafts} draft, ${retired} retired).` : '.'),
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
