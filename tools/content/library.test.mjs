import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadLibraryPublication } from '../../src/content/library-publication.ts';

function fixture() {
  const assets = { 'demo-plate': { profile: 'figure' } };
  const files = {
    './library/index-theorem/record.json': JSON.stringify({
      status: 'published',
      editions: {
        en: {
          title: 'The Index Theorem',
          description: 'On the Page.',
          attribution: 'The Apocachynthion',
        },
        'pt-br': {
          title: 'O Index Theorem',
          description: 'Sobre a Página.',
          attribution: 'O Apocachynthion',
        },
      },
    }),
    './library/index-theorem/en.md': '# Index Theorem\n\nBody.',
    './library/index-theorem/pt-br.md': '# Index Theorem\n\nCorpo.',
    './library/english-only-draft/record.json': JSON.stringify({
      status: 'draft',
      editions: {
        en: {
          title: 'English Draft',
          description: 'Draft description.',
          attribution: 'Academy',
          illustration: { asset: 'demo-plate', alt: 'Plate' },
        },
      },
    }),
    './library/english-only-draft/en.md': '# Draft\n\nEnglish text.',
    './library/old-paper/record.json': JSON.stringify({
      status: 'retired',
      retiredNote: 'Superseded by new treatise.',
      editions: {
        en: {
          title: 'Old Paper',
          description: 'Retired.',
          attribution: 'Academy',
        },
      },
    }),
    './library/old-paper/en.md': '# Old\n\nRetired text.',
  };
  return { files, assets };
}

test('auto-discovers library entries, falls back pt-br to en, and filters by status', () => {
  const f = fixture();
  const prod = loadLibraryPublication(f.files, { includeDrafts: false, assets: f.assets });
  assert.deepEqual(prod.publications.map(p => p.id), ['index-theorem']);
  assert.equal(prod.publications[0].editions['pt-br']?.title, 'O Index Theorem');

  const dev = loadLibraryPublication(f.files, { includeDrafts: true, assets: f.assets });
  assert.deepEqual(dev.publications.map(p => p.id), ['english-only-draft', 'index-theorem']);
  const draft = dev.publications.find(p => p.id === 'english-only-draft');
  assert.equal(draft?.editions['pt-br']?.title, 'English Draft');
  assert.equal(draft?.editions['pt-br']?.markdown, '# Draft\n\nEnglish text.');
});

test('rejects missing en.md, partial pt-br mismatch, and invalid illustration asset', () => {
  const f = fixture();

  const missingBody = { ...f.files };
  delete missingBody['./library/english-only-draft/en.md'];
  assert.throws(
    () => loadLibraryPublication(missingBody, { assets: f.assets }),
    /Missing or empty required English library body/,
  );

  const partialPt = { ...f.files, './library/english-only-draft/pt-br.md': '# Só texto' };
  assert.throws(
    () => loadLibraryPublication(partialPt, { assets: f.assets }),
    /Found pt-br\.md without editions\["pt-br"\] metadata/,
  );

  const badAsset = {
    ...f.files,
    './library/english-only-draft/record.json': JSON.stringify({
      status: 'draft',
      editions: {
        en: {
          title: 'English Draft',
          description: 'Draft description.',
          attribution: 'Academy',
          illustration: { asset: 'missing-asset', alt: 'Plate' },
        },
      },
    }),
  };
  assert.throws(
    () => loadLibraryPublication(badAsset, { assets: f.assets }),
    /unknown asset "missing-asset"/,
  );
});
