import { chromium, firefox, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const base = process.env.APP_URL || 'http://localhost:4173'
const csp = readFileSync('netlify.toml', 'utf8').match(/Content-Security-Policy = "([^"]+)"/)[1]
const failures = []
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch({
    executablePath: engine === chromium ? process.env.CHROMIUM_PATH : undefined,
  })
  console.log(engine.name(), browser.version())
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      acceptDownloads: true,
    })
    const page = await context.newPage()
    page.setDefaultTimeout(10000)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await context.route('**/*', async (route) => {
      const req = route.request()
      if (/^https?:/.test(req.url()) && new URL(req.url()).origin !== new URL(base).origin) {
        errors.push(req.url())
        return route.abort()
      }
      if (req.resourceType() !== 'document') return route.continue()
      const response = await route.fetch()
      await route.fulfill({
        response,
        headers: { ...response.headers(), 'Content-Security-Policy': csp },
      })
    })
    const visit = async (path) => {
      await page.goto(base + path)
      await page.locator('h1').first().waitFor()
    }
    const button = (name) => page.getByRole('button', { name, exact: true })
    const click = (name) => button(name).click()
    const link = (name) => page.getByRole('link', { name, exact: true }).click()
    const check = (value, label) => {
      if (!value) failures.push([engine.name(), label])
    }
    await visit('/generator')
    await click('Switch to dark theme')
    await click('Generate report')
    await click('Laboratory Letterhead')
    await click('Set as default')
    assert.equal(await page.locator('.result-line').count(), 23)
    await click('Fullscreen preview')
    await page.getByRole('dialog').getByRole('button', { name: 'Zoom in' }).click()
    await page.keyboard.press('Escape')
    await page.locator('#hgb').fill('13.5')
    await click('Save report')
    const download = page.waitForEvent('download', { timeout: 30000 })
    await click('Export PDF')
    const pdf = await download
    assert.equal(await pdf.failure(), null)
    assert.equal(
      readFileSync(await pdf.path())
        .subarray(0, 5)
        .toString(),
      '%PDF-',
    )
    await visit('/history')
    await click('Open report')
    await page.locator('#hgb').waitFor()
    assert.equal(await page.locator('.lab-folio').count(), 3)
    assert.equal(await page.locator('#hgb').inputValue(), '13.5')
    await page.locator('#hgb').fill('13.6')
    await click('Update report')
    await button('Saved').waitFor()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
    const other = await context.newPage()
    await other.goto(base + '/history')
    await other.getByRole('button', { name: 'Open report' }).click()
    await other.locator('#hgb').fill('14.6')
    await other.getByRole('button', { name: 'Update report' }).click()
    await other.close()
    await page.locator('#plt').fill('251')
    const update = button('Update report')
    await update.click()
    await page.getByText(/changed in another tab/).waitFor()
    check(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem('v3labs.v1')).history[0].values.hgb === 14.6,
      ),
      'stale update',
    )
    await page.getByRole('button', { name: /^Choose report type/ }).click()
    await page.getByRole('button', { name: /^Start Liver Function Test/ }).click()
    await page.locator('#protein').fill('12.0')
    await page.locator('#albumin').fill('10.0')
    await click('Lock Serum albumin')
    await click('Reset parameters')
    check(
      (await page.locator('#protein').inputValue()) === '12.0' &&
        (await button('Export PDF').isEnabled()),
      'locked reset',
    )
    await click('Undo')
    await link('Settings')
    await click('Exam')
    await link('Report Generator')
    check(await button('Redo').isDisabled(), 'redo after layout change')
    await visit('/practice')
    await page.getByRole('spinbutton', { name: 'Questions', exact: true }).fill('1')
    await click('Start quiz')
    await page.locator('.answer-options input').first().check()
    await click('Check answer')
    await click('Finish quiz')
    await page.getByText('Quiz results').waitFor()
    await page.reload()
    assert.equal(
      await page.evaluate(() => JSON.parse(localStorage.getItem('v3labs.learning.v1')).quizzes),
      1,
    )
    await visit('/cases?case=CBC-01')
    await visit('/unknown/nested/path')
    await page.waitForURL(base + '/')
    check(
      (await page
        .locator('meta[name=theme-color]')
        .getAttribute('content', { timeout: 500 })
        .catch(() => null)) === '#0f172a',
      'theme color',
    )
    check((await page.locator('meta[property="og:image"]').count()) === 1, 'share metadata')
    assert.deepEqual(errors, [])
    console.log('completed workflows', engine.name())
  } catch (error) {
    console.error(error)
    failures.push([engine.name(), error.message])
  } finally {
    await browser.close()
  }
}
assert.deepEqual(failures, [])
