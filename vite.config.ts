import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const BUILD_ID = String(Date.now());

// Relative base + HashRouter means the build works under any GitHub Pages
// sub-path (e.g. /arthrovault/) and never 404s on refresh.
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_ID__: JSON.stringify(BUILD_ID),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10))
  },
  plugins: [
    react(),
    {
      // version.json is never precached: the app fetches it fresh to learn that a new build is live.
      name: 'av-version-file',
      apply: 'build',
      closeBundle() {
        writeFileSync(resolve('dist/version.json'), JSON.stringify({ id: BUILD_ID, version: pkg.version }));
      }
    },
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['apple-touch-icon.png', 'icons/*.png', 'brand/*.webp', 'illustrations/*.svg'],
      manifestFilename: 'manifest.webmanifest',
      manifest: {
        id: './',
        name: 'ArthroVault',
        short_name: 'ArthroVault',
        description: 'Arthroplasty & Arthroscopy Knowledge Vault — One Place. Every Joint. Every Procedure.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0B3D4A',
        theme_color: '#0B3D4A',
        lang: 'en',
        categories: ['medical', 'education', 'reference'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Only same-origin app files are precached. External papers/guideline
        // sites are never cached by the service worker.
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true
      }
    })
  ],
  build: { target: 'es2020', chunkSizeWarningLimit: 900 }
});
