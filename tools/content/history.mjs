import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { loadHistoryPublication } from '../../src/content/history-publication.ts';

const content = new URL('../../src/content/', import.meta.url);

async function readText(file) {
  const bytes = await readFile(new URL(file, content));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error(`${file}: Save as UTF-8`);
  }
}

export async function readHistoryPublication(knownTargets) {
  const [erasRaw, eventsRaw, manifestRaw] = await Promise.all([
    readText('./history/eras.json'),
    readText('./history/events.json'),
    readFile(new URL('../../src/images/manifest.json', import.meta.url), 'utf8'),
  ]);
  const assets = JSON.parse(manifestRaw);
  return loadHistoryPublication(erasRaw, eventsRaw, { assets, knownTargets });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const { eras, events, allEvents } = await readHistoryPublication();
    const drafts = allEvents.filter(e => e.status === 'draft').length;
    const retired = allEvents.filter(e => e.status === 'retired').length;
    console.log(
      `${eras.length} history eras and ${events.length} published events validated` +
      (drafts || retired ? ` (${drafts} draft, ${retired} retired).` : '.'),
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
