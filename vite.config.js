import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  server: {
    port: 3050,
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    // Fontes nunca viram data: URL, porque a CSP (font-src 'self') bloquearia.
    assetsInlineLimit: (filePath) => (/\.(woff2?|ttf)$/.test(filePath) ? false : undefined),
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'img/*.webp', 'img/*.svg'],
      manifest: {
        name: 'Mentis: o ginásio da mente',
        short_name: 'Mentis: o ginásio da mente',
        description: 'Treinos diários de memória, atenção e raciocínio que ficam mais difíceis conforme você evolui.',
        theme_color: '#EEEBE5',
        background_color: '#EEEBE5',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ]
});
