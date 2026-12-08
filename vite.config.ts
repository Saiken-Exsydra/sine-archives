import { defineConfig } from 'vite';
import { characterReviewPlugin } from './tools/content/review-preview.mjs';
import { localServer, localStatusPlugin } from './tools/local-server.mjs';

const privateArchivePaths = ['**/The Archive', '**/The Archive/**'];
const watchIgnoredPaths = [...privateArchivePaths, '**/test-results/**', '**/backups/**', '**/dist/**', '**/.asset-pipeline/**'];

export default defineConfig({
  plugins: [localStatusPlugin(), characterReviewPlugin()],
  esbuild: { jsx: 'automatic' },
  resolve: { preserveSymlinks: true },
  build: {
    rollupOptions: {
      preserveSymlinks: true,
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom/') || id.includes('node_modules/react/') || id.includes('node_modules/scheduler/')) {
            return 'react-vendor';
          }
        },
      },
    },
  },
  server: {
    ...localServer,
    watch: { ignored: watchIgnoredPaths },
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.asset-sources.local.json',
        '**/.character-sources.local.json', '**/.asset-pipeline/**', '**/.soundtrack-sources/**', ...privateArchivePaths],
    },
  },
});
