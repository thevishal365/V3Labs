import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const origin = 'https://v3labs.netlify.app'
const pages = ['/', '/sources', '/about']
const workspace = [
  '/generator',
  '/templates',
  '/history',
  '/settings',
  '/comparison',
  '/trends',
  '/dashboard',
  '/cases',
  '/practice',
  '/progress',
  '/mystery',
  '/flashcards',
  '/find-error',
]
const live = process.argv.includes('--live')
async function fetchText(path) {
  const response = await fetch(origin + path)
  assert.equal(response.status, 200, path)
  assert.equal(response.url, origin + path)
  return response.text()
}
const read = (path) => (live ? fetchText('/' + path) : readFileSync('dist/' + path, 'utf8'))
const sitemap = await read('sitemap.xml')
assert.deepEqual(
  [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).sort(),
  pages.map((path) => origin + path).sort(),
)
assert.ok((await read('robots.txt')).includes('Sitemap: ' + origin + '/sitemap.xml'))
for (const path of [...pages, ...workspace]) {
  const indexable = pages.includes(path)
  const file = indexable ? (path === '/' ? 'index' : path.slice(1)) : 'workspace'
  const html = live ? await fetchText(path) : readFileSync('dist/' + file + '.html', 'utf8')
  assert.ok(html.includes('<title>V3Labs - Synthetic Medical Report Generator</title>'))
  assert.ok(
    html.includes('name="robots" content="' + (indexable ? 'index' : 'noindex') + ',follow"'),
  )
  assert.equal(html.includes('rel="canonical"'), indexable)
  if (indexable) assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'))
  assert.ok(html.includes('property="og:url" content="' + origin + (indexable ? path : '/') + '"'))
  for (const name of [
    'twitter:card',
    'twitter:title',
    'twitter:description',
    'twitter:image:alt',
    'og:title',
    'og:description',
    'og:image:alt',
  ])
    assert.ok(html.includes('"' + name + '"'), path)
  for (const tag of ['og:image', 'twitter:image'])
    assert.ok(html.includes(tag + '" content="' + origin + '/v3labs-share.png"'))
}
console.log('Production metadata passed')
