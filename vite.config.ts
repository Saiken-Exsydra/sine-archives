import { defineConfig } from 'vite';
import { legacyRedirectPlugin } from './tools/cutover/redirects.mjs';
import { characterReviewPlugin } from './tools/content/review-preview.mjs';
import { localServer, localStatusPlugin } from './tools/local-server.mjs';

export default defineConfig({
  plugins: [localStatusPlugin(), characterReviewPlugin(), legacyRedirectPlugin()],
  esbuild: { jsx: 'automatic' },
  resolve: { preserveSymlinks: true },
  build: { rollupOptions: { preserveSymlinks: true } },
  server: { ...localServer, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**',
    '**/.asset-sources.local.json', '**/.character-sources.local.json', '**/.asset-pipeline/**'] } },
});
