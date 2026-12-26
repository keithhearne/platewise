import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { writeFileSync } from 'node:fs';

// Dev only: lets /embed.html save the label embeddings it computes into public/data.
// Transformers.js references extra ONNX Runtime builds we never load (we serve our own from /ort).
function dropUnusedWasm(): Plugin {
  return {
    name: 'drop-unused-ort-wasm',
    apply: 'build',
    generateBundle(_, bundle) {
      for (const k of Object.keys(bundle)) if (/ort-wasm.*\.(wasm|mjs)$/.test(k)) delete bundle[k];
    },
  };
}

function saveEmbeddings(): Plugin {
  return {
    name: 'save-label-embeddings',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__save-label-embeds', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
        const chunks: Buffer[] = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => {
          writeFileSync(new URL('./public/data/label-embeds.bin', import.meta.url), Buffer.concat(chunks));
          res.end('saved');
        });
      });
    },
  };
}

export default defineConfig({
  // Relative base works for any GitHub Pages repo name (routes use the URL hash).
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    saveEmbeddings(),
    dropUnusedWasm(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Platewise – food & nutrition tracker',
        short_name: 'Platewise',
        description: 'Snap your plate, estimate calories and nutrients on your device, and track your goals.',
        theme_color: '#1D4A2A',
        background_color: '#EEF6E6',
        display: 'standalone',
        start_url: './',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,json,onnx,wasm,mjs,bin}'],
        // The 37 MB model + runtime are fetched the first time you open Snap, then kept for offline use.
        globIgnores: ['**/*asyncify*', '**/*jsep*', '**/*jspi*', 'models/**', 'ort/**'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [{
          urlPattern: ({ url }) => /\/(models|ort)\//.test(url.pathname),
          handler: 'CacheFirst',
          options: { cacheName: 'platewise-model', expiration: { maxEntries: 20 }, cacheableResponse: { statuses: [0, 200] } },
        }],
      },
    }),
  ],
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@huggingface/transformers'] },
});
