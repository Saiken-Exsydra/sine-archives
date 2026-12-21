import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadHistoryPublication } from '../../src/content/history-publication.ts';

function fixture() {
  const eras = [
    {
      id: 'before-fracture',
      roman: 'I',
      label: 'Before the Fracture',
      span: 'Pre-0',
      summary: 'Deep history.',
      atmosphere: {
        primary: '226, 203, 239',
        secondary: '126, 102, 186',
        deep: '26, 20, 42',
        accent: '#E2CBEF',
        anchorX: 28,
        anchorY: 30,
      },
    },
  ];
  const events = [
    {
      id: 'published-node',
      status: 'published',
      era: 'before-fracture',
      year: 'Pre-0',
      shortYear: 'PRE',
      title: 'Published Event',
      category: 'Cosmology',
      teaser: 'A teaser.',
      summary: ['First paragraph.'],
      significance: 'Why it matters.',
      image: {
        asset: 'demo-image',
        alt: 'Demo',
        caption: 'Caption',
        fit: 'cover',
      },
      links: [
        { label: 'Character', href: '#/characters/demo-person' },
        { label: 'Library', href: '#/systems/redactory/library/index-theorem' },
        { label: 'Book', href: '#/systems/redactory/book' },
        { label: 'Garden', href: '#/systems/bloom/garden' },
        { label: 'Paths', href: '#/systems/shores/paths' },
      ],
    },
    {
      id: 'draft-node',
      status: 'draft',
      era: 'before-fracture',
      year: 'Pre-0',
      shortYear: 'PRE',
      title: 'Draft Event',
      category: 'Anomaly',
      teaser: 'Draft teaser.',
      summary: ['Draft paragraph.'],
      significance: 'Draft significance.',
    },
    {
      id: 'retired-node',
      status: 'retired',
      retiredNote: 'Replaced during canon pass.',
      era: 'before-fracture',
      year: 'Pre-0',
      shortYear: 'PRE',
      title: 'Retired Event',
      category: 'Anomaly',
      teaser: 'Retired teaser.',
      summary: ['Retired paragraph.'],
      significance: 'Retired significance.',
      links: [{ label: 'Old link', href: '#/characters/no-longer-here' }],
    },
  ];
  const assets = { 'demo-image': { profile: 'hero' } };
  const knownTargets = {
    characterIds: new Set(['demo-person']),
    libraryIds: new Set(['index-theorem']),
  };
  return { eras, events, assets, knownTargets };
}

test('filters published, draft, and retired events appropriately for prod and dev', () => {
  const f = fixture();
  const prod = loadHistoryPublication(JSON.stringify(f.eras), JSON.stringify(f.events), {
    includeDrafts: false,
    assets: f.assets,
    knownTargets: f.knownTargets,
  });
  assert.deepEqual(prod.events.map(e => e.id), ['published-node']);

  const dev = loadHistoryPublication(JSON.stringify(f.eras), JSON.stringify(f.events), {
    includeDrafts: true,
    assets: f.assets,
    knownTargets: f.knownTargets,
  });
  assert.deepEqual(dev.events.map(e => e.id), ['published-node', 'draft-node']);
  assert.equal(dev.allEvents.length, 3);
});

test('rejects unknown era, duplicate id, missing asset, and broken published links', () => {
  const f = fixture();

  const badEra = structuredClone(f.events);
  badEra[0].era = 'missing-era';
  assert.throws(
    () => loadHistoryPublication(JSON.stringify(f.eras), JSON.stringify(badEra)),
    /unknown era "missing-era"/,
  );

  const dup = structuredClone(f.events);
  dup[1].id = 'published-node';
  assert.throws(
    () => loadHistoryPublication(JSON.stringify(f.eras), JSON.stringify(dup)),
    /Duplicate event id/,
  );

  const badAsset = structuredClone(f.events);
  badAsset[0].image.asset = 'missing-asset';
  assert.throws(
    () => loadHistoryPublication(JSON.stringify(f.eras), JSON.stringify(badAsset), { assets: f.assets }),
    /unknown image asset "missing-asset"/,
  );

  const badLink = structuredClone(f.events);
  badLink[0].links = [{ label: 'Missing', href: '#/characters/ghost' }];
  assert.throws(
    () => loadHistoryPublication(JSON.stringify(f.eras), JSON.stringify(badLink), { knownTargets: f.knownTargets }),
    /unknown character "ghost"/,
  );
});
