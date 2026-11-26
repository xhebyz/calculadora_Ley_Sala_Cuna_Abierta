import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const configured = loadEnv(mode, process.cwd(), '').SITE_URL
  const site = configured ? new URL(configured) : null
  if (
    site &&
    (site.protocol !== 'https:' ||
      site.pathname !== '/' ||
      site.search ||
      site.hash ||
      site.username ||
      site.password)
  ) {
    throw new Error('SITE_URL debe ser el origen público HTTPS, sin ruta ni parámetros.')
  }
  const image = site ? new URL('social.png', site).href : '/social.png'
  return {
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    plugins: [
      react(),
      tailwind(),
      {
        name: 'site-metadata',
        transformIndexHtml() {
          const schema = {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'Sala Cuna Abierta',
            inLanguage: 'es-CL',
            applicationCategory: 'UtilitiesApplication',
            ...(site ? { url: site.href, image } : {}),
          }
          return [
            { tag: 'meta', attrs: { property: 'og:image', content: image } },
            { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
            {
              tag: 'meta',
              attrs: {
                name: 'twitter:image:alt',
                content: 'Sala Cuna Abierta, simulador ciudadano de copago',
              },
            },
            ...(site
              ? [
                  { tag: 'link', attrs: { rel: 'canonical', href: site.href } },
                  { tag: 'meta', attrs: { property: 'og:url', content: site.href } },
                ]
              : []),
            {
              tag: 'script',
              attrs: { type: 'application/ld+json' },
              children: JSON.stringify(schema).replaceAll('<', '\\u003c'),
            },
          ]
        },
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'robots.txt',
            source: site
              ? 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', site).href + '\n'
              : 'User-agent: *\nDisallow: /\n',
          })
          if (site)
            this.emitFile({
              type: 'asset',
              fileName: 'sitemap.xml',
              source:
                '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
                site.href +
                '</loc></url></urlset>\n',
            })
        },
      },
    ],
    build: {
      modulePreload: { polyfill: false },
      rollupOptions: {
        output: {
          onlyExplicitManualChunks: true,
          manualChunks(id) {
            if (id.includes('/node_modules/katex/')) return 'math'
            if (id.includes('/node_modules/zod/')) return 'validation'
            if (id.includes('/node_modules/recharts/')) return 'charts'
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/tests/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
    },
  }
})
