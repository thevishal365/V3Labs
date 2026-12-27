import './metadata.mjs'
import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const csp = readFileSync('netlify.toml', 'utf8').match(/Content-Security-Policy = "([^"]+)"/)[1]
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
mkdirSync('.qa', { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const errors = []
  page.setDefaultTimeout(6000)
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue()
    const response = await route.fetch()
    return route.fulfill({
      response,
      headers: { ...response.headers(), 'Content-Security-Policy': csp },
    })
  })
  const base = 'http://localhost:4173'
  for (const asset of [
    '/favicon.svg',
    '/v3labs-share.png',
    '/notices.txt',
    '/third-party-licenses.txt',
  ]) {
    const response = await page.request.get(base + asset)
    assert.equal(response.status(), 200)
    assert.doesNotMatch(response.headers()['content-type'], /text\/html/)
  }
  await page.goto(base + '/sources')
  const reportType = page.getByRole('combobox', { name: 'Report type' })
  const sources = new Set()
  for (const id of await reportType
    .locator('option')
    .evaluateAll((opts) => opts.map((o) => o.value))) {
    await reportType.selectOption(id)
    const text = await page.locator('.source-panel').innerText()
    if (id === 'lipid') {
      assert.doesNotMatch(text, /Interval endpoints are included/)
      assert.match(text, /strict/i)
    }
    assert.match(text, /independent clinical and educational review (is )?pending/i)
    for (const link of await page.locator('a.reading').all()) {
      const href = await link.getAttribute('href')
      assert.equal(new URL(href).protocol, 'https:')
      sources.add(href)
    }
  }
  assert.equal(sources.size, 50)
  console.log('Unique reading links', sources.size)
  await page.goto(base + '/generator')
  const button = (name) => page.getByRole('button', { name, exact: true })
  await page.getByRole('textbox', { name: 'Hemoglobin' }).fill('10.4')
  await page.getByRole('tab', { name: 'Configure' }).focus()
  await page.keyboard.press('ArrowRight')
  await page.getByRole('tab', { name: 'Preview', selected: true }).waitFor()
  await page.getByText('10.4', { exact: false }).first().waitFor()
  await button('HGB — Explain Hemoglobin').click()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.ok(
    await button('HGB — Explain Hemoglobin').evaluate((el) => el === document.activeElement),
  )
  await button('Switch to dark theme').click()
  await page.screenshot({ path: '.qa/mobile-csp.png' })
  const wait = page.waitForEvent('download', { timeout: 12000 })
  await button('Export PDF').click()
  const result = await wait
  assert.equal(await result.failure(), null)
  for (const w of [320, 390, 768, 960, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 820 })
    for (const route of [
      '/',
      '/dashboard',
      '/generator',
      '/templates',
      '/history',
      '/comparison',
      '/trends',
      '/cases',
      '/mystery',
      '/practice',
      '/find-error',
      '/flashcards',
      '/progress',
      '/sources',
      '/settings',
      '/about',
    ]) {
      await page.goto(base + route)
      await page.locator('h1').waitFor()
      assert.equal(await page.title(), 'V3Labs - Synthetic Medical Report Generator', route)
      const indexable = ['/', '/about', '/sources'].includes(route)
      assert.equal(
        await page.locator('meta[name="robots"]').getAttribute('content'),
        indexable ? 'index,follow' : 'noindex,follow',
        route,
      )
      assert.equal(await page.locator('link[rel="canonical"]').count(), indexable ? 1 : 0, route)
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('article,main,header,nav,.panel,table')]
          .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.className),
      )
      if (overflow.length) errors.push([w, route, overflow])
    }
  }
  assert.deepEqual(errors, [])
  const interrupted = await browser.newPage()
  await interrupted.route('**/assets/Trends-*.js', (route) => route.abort())
  await interrupted.goto(base + '/trends')
  await interrupted
    .getByRole('alert')
    .getByText(/could not load/i)
    .waitFor({ timeout: 5000 })
  await interrupted.unroute('**/assets/Trends-*.js')
  await interrupted.getByRole('button', { name: 'Reload page' }).click()
  await interrupted.getByRole('button', { name: 'Generate series' }).waitFor()
  console.log(
    'Production CSP, mobile PDF, keyboard tabs, direct routes, themes and container widths passed',
  )
} finally {
  await browser.close()
}
