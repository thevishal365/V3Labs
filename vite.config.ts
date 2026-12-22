import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { metadata, origin, publicPages } from './src/metadata'

function pageHtml(html: string, path: string) {
  const { canonical, tags } = metadata(path)
  const head = Object.entries(tags).map(
    ([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${value}" />`,
  )
  if (canonical) head.push('<link rel="canonical" href="' + canonical + '" />')
  return html.replace('<!-- route-metadata -->', head.join('\n    '))
}

export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    {
      name: 'production-metadata',
      enforce: 'post',
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          const index = bundle['index.html']
          if (index?.type !== 'asset' || typeof index.source !== 'string')
            this.error('Missing HTML entry')
          const html = index.source
          const paths = [...publicPages.keys()]
          for (const path of [...paths.filter((path) => path !== '/'), '/workspace']) {
            this.emitFile({
              type: 'asset',
              fileName: path.slice(1) + '.html',
              source: pageHtml(html, path),
            })
          }
          index.source = pageHtml(html, '/')
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source:
              '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
              paths.map((path) => '  <url><loc>' + origin + path + '</loc></url>').join('\n') +
              '\n</urlset>\n',
          })
        },
      },
    },
  ],
  build: { license: { fileName: 'third-party-licenses.txt' } },
  server: { port: 5173, strictPort: true },
})
