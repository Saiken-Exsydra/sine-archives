import { pathToFileURL } from 'node:url';
import { readCharacterPublication } from './characters.mjs';
import { readHistoryPublication } from './history.mjs';
import { readLibraryPublication } from './library.mjs';
import { readSoundtracksPublication } from './soundtracks.mjs';

export async function checkAllContent() {
  const { characters, featuredCharacter } = await readCharacterPublication();
  const { publications: library, allPublications: allLibrary } = await readLibraryPublication();
  const { eras, events, allEvents } = await readHistoryPublication({
    characterIds: new Set(characters.map(c => c.id)),
    libraryIds: new Set(library.map(p => p.id)),
  });
  const { recordings, allRecordings } = await readSoundtracksPublication();

  return {
    characters: { count: characters.length, featured: featuredCharacter.id },
    library: {
      published: library.length,
      drafts: allLibrary.filter(p => p.status === 'draft').length,
      retired: allLibrary.filter(p => p.status === 'retired').length,
    },
    history: {
      eras: eras.length,
      published: events.length,
      drafts: allEvents.filter(e => e.status === 'draft').length,
      retired: allEvents.filter(e => e.status === 'retired').length,
    },
    soundtracks: {
      published: recordings.length,
      drafts: allRecordings.filter(r => r.status === 'draft').length,
      retired: allRecordings.filter(r => r.status === 'retired').length,
    },
  };
}

function formatCounts(label, stats) {
  const notes = [];
  if (stats.drafts) notes.push(`${stats.drafts} draft`);
  if (stats.retired) notes.push(`${stats.retired} retired`);
  const suffix = notes.length ? ` (${notes.join(', ')})` : '';
  return `${label}: ${stats.published} published${suffix}`;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const summary = await checkAllContent();
    console.log(`Characters: ${summary.characters.count} published (featured: ${summary.characters.featured})`);
    console.log(formatCounts('Library', summary.library));
    console.log(`History: ${summary.history.eras} eras, ${summary.history.published} published events` +
      (summary.history.drafts || summary.history.retired
        ? ` (${[summary.history.drafts && `${summary.history.drafts} draft`, summary.history.retired && `${summary.history.retired} retired`].filter(Boolean).join(', ')})`
        : ''));
    console.log(formatCounts('Soundtracks', summary.soundtracks));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
