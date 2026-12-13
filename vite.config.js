import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { resolve } from 'node:path';
import {
  SITE, PAGES, headTags, appJsonLd, faqJsonLd, exercisesJsonLd, faqHTML, exercisesHTML,
  robotsTxt, sitemapXml, llmsTxt, esc
} from './seo/site.js';

// Domínio público, só no build de produção (ex.: SITE_URL=https://exemplo.com).
const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');
const STATIC_PAGES = ['sobre', 'exercicios', 'privacidade'];

/** Preenche as páginas públicas e gera robots.txt, sitemap.xml e llms.txt. */
function sitePages() {
  const header = (path) => `<header class="site-header">
        <a class="site-brand" href="${path === '/' ? './' : '../'}">${esc(SITE.name)}</a>
        <nav class="site-nav" aria-label="Site">
            ${[['/sobre/', 'Como funciona'], ['/exercicios/', 'Exercícios']].map(([href, label]) =>
              `<a href="..${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`).join('\n            ')}
        </nav>
    </header>`;
  const footer = () => `<footer class="site-footer">
        <p>${esc(SITE.name)} · ${esc(SITE.tagline)}</p>
        <p><a href="../sobre/">Como funciona</a> · <a href="../exercicios/">Exercícios</a> · <a href="../privacidade/">Privacidade</a></p>
        <p class="disclaimer-text">O ${esc(SITE.name)} não trata nem previne doenças e não substitui acompanhamento médico.</p>
    </footer>`;
  return {
    name: 'mentis-site-pages',
    transformIndexHtml(html, ctx) {
      const path = ctx.path.replace(/index\.html$/, '') || '/';
      const page = PAGES.find(p => p.path === path) || PAGES[0];
      const extra = path === '/' ? appJsonLd(SITE_URL)
        : path === '/sobre/' ? faqJsonLd()
        : path === '/exercicios/' ? exercisesJsonLd(SITE_URL) : '';
      return html
        .replace('<!--@title-->', esc(page.title))
        .replace('<!--@head-->', headTags(path, SITE_URL) + (extra ? '\n    ' + extra : ''))
        .replace('<!--@header-->', header(path))
        .replace('<!--@footer-->', footer())
        .replace('<!--@faq-->', faqHTML())
        .replace('<!--@exercises-->', exercisesHTML());
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(SITE_URL) });
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt(SITE_URL) });
      if (SITE_URL) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(SITE_URL) });
    }
  };
}


export default defineConfig({
  server: {
    port: 3050,
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    // Fontes nunca viram data: URL, porque a CSP (font-src 'self') bloquearia.
    assetsInlineLimit: (filePath) => (/\.(woff2?|ttf)$/.test(filePath) ? false : undefined),
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        ...Object.fromEntries(STATIC_PAGES.map(name => [name, resolve(import.meta.dirname, name, 'index.html')]))
      }
    }
  },
  plugins: [
    sitePages(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // As páginas públicas abrem como páginas, não como o app.
        navigateFallbackDenylist: [/^\/(sobre|exercicios|privacidade)(\/|$)/, /\.(txt|xml)$/]
      },
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'img/*.webp', 'img/*.svg'],
      manifest: {
        name: 'Mentis: o ginásio da mente',
        short_name: 'Mentis',
        id: './',
        start_url: './',
        scope: './',
        lang: 'pt-BR',
        dir: 'ltr',
        categories: ['education', 'health', 'games'],
        description: 'Treinos diários de memória, atenção e raciocínio que ficam mais difíceis conforme você evolui.',
        theme_color: '#E7E6E2',
        background_color: '#E7E6E2',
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
