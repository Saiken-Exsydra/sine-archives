import { test as base, expect, type BrowserContext } from '@playwright/test';
import path from 'node:path';
import { readFile } from 'node:fs/promises';

// Chromium reads the built site without starting or contacting a development server.
export async function serveBuild(context: BrowserContext, baseURL: string) {
  const dist = path.resolve('dist');
  await context.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, route =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  );
  await context.route(`${baseURL}/**`, async route => {
    const pathname = new URL(route.request().url()).pathname;
    const file = path.resolve(dist, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(dist + path.sep)) return route.abort();
    const bytes = route.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);
    if (file.endsWith('.mp3') && bytes) {
      const data = await readFile(file);
      const start = Number(bytes[1]);
      const end = bytes[2] ? Math.min(Number(bytes[2]), data.length - 1) : data.length - 1;
      if (start > end) return route.fulfill({ status: 416, headers: { 'Content-Range': 'bytes */' + data.length } });
      return route.fulfill({ status: 206, contentType: 'audio/mpeg', body: data.subarray(start, end + 1),
        headers: { 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${data.length}` } });
    }
    await route.fulfill({ path: file });
  });
}

export const test = base.extend({
  context: async ({ context, baseURL }, use) => {
    if (!baseURL) throw new Error('Set Playwright baseURL before serving the build.');
    await serveBuild(context, baseURL);
    await use(context);
  },
});
export { expect };

