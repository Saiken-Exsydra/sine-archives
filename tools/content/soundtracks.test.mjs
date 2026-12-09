import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadSoundtracksPublication } from '../../src/content/soundtracks-publication.ts';

function fixture() {
  const assets = { 'cover-demo': { profile: 'cover' } };
  const audioFiles = new Set(['published-track.mp3', 'draft-track.mp3']);
  const catalog = [
    {
      id: 'published-track',
      status: 'published',
      title: 'Published Track',
      artist: 'Skadi',
      album: null,
      duration: 180,
      cover: 'cover-demo',
      subtitle: 'English-only subtitle',
      mood: { en: 'Quiet', 'pt-br': 'Quieto' },
      summary: 'English-only summary.',
      year: '1127',
    },
    {
      id: 'draft-track',
      status: 'draft',
      title: 'Draft Track',
      artist: null,
      album: null,
      duration: 120,
      cover: 'cover-demo',
      subtitle: 'Draft subtitle',
      mood: 'Draft mood',
      summary: 'Draft summary.',
      year: '1127',
    },
    {
      id: 'retired-track',
      status: 'retired',
      retiredNote: 'Replaced by new master.',
      title: 'Retired Track',
      artist: null,
      album: null,
      duration: 90,
      cover: 'cover-demo',
      subtitle: 'Retired',
      mood: 'Retired',
      summary: 'Retired.',
      year: '1127',
    },
  ];
  return { catalog, assets, audioFiles };
}

test('normalizes English-only fields to pt-br fallback and filters by status', () => {
  const f = fixture();
  const prod = loadSoundtracksPublication(JSON.stringify(f.catalog), {
    includeDrafts: false,
    assets: f.assets,
    audioFiles: f.audioFiles,
  });
  assert.deepEqual(prod.recordings.map(r => r.id), ['published-track']);
  assert.deepEqual(prod.recordings[0].subtitle, {
    en: 'English-only subtitle',
    'pt-br': 'English-only subtitle',
  });
  assert.deepEqual(prod.recordings[0].mood, { en: 'Quiet', 'pt-br': 'Quieto' });

  const dev = loadSoundtracksPublication(JSON.stringify(f.catalog), {
    includeDrafts: true,
    assets: f.assets,
    audioFiles: f.audioFiles,
  });
  assert.deepEqual(dev.recordings.map(r => r.id), ['published-track', 'draft-track']);
});

test('rejects duplicate id, missing cover asset, and missing mp3 for non-retired tracks', () => {
  const f = fixture();

  const dup = structuredClone(f.catalog);
  dup[1].id = 'published-track';
  assert.throws(
    () => loadSoundtracksPublication(JSON.stringify(dup), { assets: f.assets, audioFiles: f.audioFiles }),
    /Duplicate recording id/,
  );

  const badCover = structuredClone(f.catalog);
  badCover[0].cover = 'missing-cover';
  assert.throws(
    () => loadSoundtracksPublication(JSON.stringify(badCover), { assets: f.assets, audioFiles: f.audioFiles }),
    /unknown cover asset "missing-cover"/,
  );

  const missingAudio = new Set(['draft-track.mp3']);
  assert.throws(
    () => loadSoundtracksPublication(JSON.stringify(f.catalog), { assets: f.assets, audioFiles: missingAudio }),
    /missing audio file "public\/music\/tracks\/published-track\.mp3"/,
  );
});
