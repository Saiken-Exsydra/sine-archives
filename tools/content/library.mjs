import { readdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { loadLibraryPublication } from '../../src/content/library-publication.ts';
import { slugId } from '../../src/content/status.ts';

const content = new URL('../../src/content/', import.meta.url);
const allowedFiles = new Set(['record.json', 'en.md', 'pt-br.md']);

async function readText(file) {
  const bytes = await readFile(new URL(file, content));
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error(`${file}: Save as UTF-8`);
  }
}

export async function readLibraryPublication() {
  const files = {};
  const directories = await readdir(new URL('library/', content), { withFileTypes: true });
  for (const directory of directories) {
    if (!directory.isDirectory() || !slugId.test(directory.name)) {
      throw new Error(`library/${directory.name}: Expected a lowercase hyphenated publication directory`);
    }
    const folder = `./library/${directory.name}`;
    const entries = await readdir(new URL(`${folder}/`, content), { withFileTypes: true });
    for (const entry of entries) {
      const file = `${folder}/${entry.name}`;
      if (!entry.isFile()) {
        throw new Error(`${file}: Expected a regular library publication file`);
      }
      if (!allowedFiles.has(entry.name)) {
        throw new Error(`${file}: Unexpected library filename (expected record.json, en.md, or pt-br.md)`);
      }
      files[file] = await readText(file);
    }
  }
  const manifest = JSON.parse(await readFile(new URL('../../src/images/manifest.json', import.meta.url), 'utf8'));
  return loadLibraryPublication(files, { assets: manifest });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const { publications, allPublications } = await readLibraryPublication();
    const drafts = allPublications.filter(p => p.status === 'draft').length;
    const retired = allPublications.filter(p => p.status === 'retired').length;
    console.log(
      `${publications.length} library publications validated` +
      (drafts || retired ? ` (${drafts} draft, ${retired} retired).` : '.'),
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
