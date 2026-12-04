import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const inventory = JSON.parse(readFileSync(new URL('./astro-routes.json', import.meta.url), 'utf8'));
const academy = '/systems/redactory';
const publications = new Map([
  ['/', '/'],
  ['/characters', '/characters'],
  ['/systems', '/systems'],
  ['/systems/observatory', '/systems'],
  ['/systems/bloom', '/systems/bloom'],
  ['/systems/divinationsystem', '/systems/divination'],
  ['/systems/redactorysystem', academy],
  ['/organizations/apocachynthion', academy],
  [academy, academy],
  [academy + '/dive', academy + '?section=dive'],
  [academy + '/index-theorem', academy + '/library/index-theorem'],
  ['/systems/index-theorem', academy + '/library/index-theorem'],
  ['/cosmology/the-archive', '/systems/archive'],
]);

function replacement(path, root) {
  const known = publications.get(path);
  if (known) return known;

  const [, section, id, detail] = path.split('/');
  if (section === 'characters') {
    const record = join(root, 'src/content/characters', id);
    if (detail === 'codex' && existsSync(join(record, 'dossier.en.md'))) return '/characters/' + id + '/dossier';
    if (!detail && existsSync(join(record, 'record.json'))) return '/characters/' + id;
  }
  return '/pending/' + section;
}

export function legacyRedirects(root, base = '/') {
  const redirects = new Map();
  for (const [locale, prefix] of [['en', ''], ['pt-br', '/pt-br']]) {
    const paths = [...inventory.shared, ...inventory[locale]];
    for (const path of paths) {
      const from = (base.slice(0, -1) + prefix + path).replace(/\/$/, '');
      if (!prefix && path === '/') continue;
      const to = base + '?lang=' + locale + '#' + replacement(path, root);
      redirects.set(from, to);
      redirects.set(from + '/', to);
    }
  }
  return redirects;
}

export function legacyRedirectPlugin() {
  let redirects = new Map();
  const install = server => {
    server.middlewares.use((request, response, next) => {
      const path = new URL(request.url ?? '/', 'http://localhost').pathname;
      const to = redirects.get(path);
      if (!to || (request.method !== 'GET' && request.method !== 'HEAD')) return next();
      response.writeHead(302, { Location: to });
      response.end();
    });
  };
  return {
    name: 'sine-legacy-redirects',
    configResolved({ root, base }) {
      redirects = legacyRedirects(root, base);
    },
    configureServer: install,
    configurePreviewServer: install,
    generateBundle() {
      const content = [...redirects].map(([from, to]) => from + ' ' + to + ' 302').join('\n');
      this.emitFile({ type: 'asset', fileName: '_redirects', source: content + '\n' });
    },
  };
}
