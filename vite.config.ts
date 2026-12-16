/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Repo name per PLAN §6 Q3; CI overrides via the BASE env var.
const base = process.env.BASE ?? '/barelang-rig-designer/';

export default defineConfig({
  base,
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto', // emits registerSW.js + a script tag; no 'virtual:pwa-register' import (zero runtime deps)
      // I3: globPatterns already precache every icon; don't list them a second time
      includeManifestIcons: false,
      manifest: {
        id: base,
        name: 'Barelang Rig Designer',
        short_name: 'Rig Designer',
        description:
          'Design offshore fishing rigs for the Barelang waters: live rig diagrams, line-lean physics and tackle checks.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        theme_color: '#0B1F2A',
        background_color: '#0B1F2A',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-css', cacheableResponse: { statuses: [0, 200] } },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-files',
              expiration: { maxEntries: 20, maxAgeSeconds: 31536000 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // CP8p: hotlinked fish photos. All three hosts send CORS headers → never store opaque responses.
            urlPattern: /^https:\/\/((upload|thumb)\.wikimedia\.org|inaturalist-open-data\.s3\.amazonaws\.com)\//i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'fish-photos',
              expiration: { maxEntries: 60, maxAgeSeconds: 31536000, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    fsModuleCache: false, // F4: on-disk module cache corrupts under concurrent vitest runs
  },
});
