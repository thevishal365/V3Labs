import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const url = process.env.APP_URL || 'http://localhost:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
mkdirSync('.qa', { recursive: true })
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(url).origin)
      errors.push(r.url())
  })
  const click = async (name, role = 'button') => {
    const control = page.getByRole(role, { name, exact: true })
    const route = role === 'link' ? await control.getAttribute('href') : null
    await control.click()
    if (route) await page.waitForURL(url + route)
  }
  const size = async (width, height = 900) => {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(150)
  }
  async function check(name) {
    await page.evaluate(() => document.fonts.ready)
    for (const link of await page.getByRole('link', { name: 'V3 Labs home' }).all()) {
      assert.equal(await link.innerText(), 'Labs')
      assert.equal(await link.locator('img').getAttribute('src'), '/favicon.svg')
    }
    for (const logo of await page.locator('.brand-logo:visible').all()) {
      const { gap, offset } = await logo.evaluate((el) => {
        const mark = el.querySelector('img').getBoundingClientRect()
        const word = el.querySelector('span').getBoundingClientRect()
        // The visible V3 ends five units above the bottom of the 54-unit viewBox.
        const bottom = mark.bottom - (mark.height * 5) / 54
        return { gap: word.left - mark.right, offset: word.bottom - bottom }
      })
      assert.ok(gap >= 0 && gap <= 2 && Math.abs(offset) < 0.5, name + ' logo alignment')
    }
    await page.screenshot({ path: '.qa/' + name + '.png', fullPage: true })
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      name + ' scrolls sideways',
    )
    if (!(await page.evaluate(() => !!window.axe)))
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    const issues = await page.evaluate(async () =>
      (await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    )
    if (issues.length) errors.push([name, issues])
  }
  async function checkAudience() {
    const tabs = page.getByRole('tablist', { name: 'Use cases' }).getByRole('tab')
    assert.deepEqual(await tabs.allTextContents(), ['Students', 'Educators'])
    const panel = page.getByRole('tabpanel')
    await panel.getByRole('heading', { name: 'Practice reading a CBC' }).waitFor()
    await click('Educators', 'tab')
    await panel.getByRole('heading', { name: 'Build a classroom exercise' }).waitFor()
    await page.keyboard.press('ArrowRight')
    await page.getByRole('tab', { name: 'Students', selected: true }).waitFor()
    await panel.getByRole('heading', { name: 'Practice reading a CBC' }).waitFor()
    assert.equal(
      await page.locator('.privacy p').innerText(),
      'V3Labs keeps reports on your device. Use fictional values only. Worksheets are for educational purposes and have no clinical or official validity.',
    )
  }
  await page.goto(url)
  await page.getByRole('heading', { level: 1, name: 'Generate. Analyze. Learn.' }).waitFor()
  const footer = page.getByRole('contentinfo')
  const year = await page.evaluate(() => new Date().getFullYear())
  assert.equal(await footer.getByText('© ' + year + ' V3Labs', { exact: true }).count(), 1)
  const credit = footer.getByText('Created by Vishal with LLMs', { exact: true })
  const author = credit.getByRole('link')
  assert.equal(await author.innerText(), 'Vishal')
  assert.equal(await author.getAttribute('href'), 'https://x.com/thevishal365')
  assert.equal(await author.getAttribute('target'), '_blank')
  assert.equal(await author.getAttribute('rel'), 'noopener noreferrer')
  assert.equal(await author.evaluate((a) => getComputedStyle(a).textDecorationLine), 'underline')
  await checkAudience()
  for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) {
    assert.match(
      await page.locator(selector).getAttribute('content'),
      /medical laboratory students and educators/i,
    )
  }
  await check('home')
  await click('Switch to dark theme')
  await check('home-dark')
  await click('Switch to light theme')
  await click('Hemoglobin')
  await page
    .getByRole('dialog')
    .getByText(/carries oxygen/)
    .waitFor()
  await page.keyboard.press('Escape')
  if (
    !(await page
      .getByRole('button', { name: 'Hemoglobin', exact: true })
      .evaluate((el) => el === document.activeElement))
  )
    errors.push('Focus was lost closing the explanation')
  await click('New sample')
  await click('View full report')
  await page.getByRole('dialog').getByText('SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY').waitFor()
  assert.match(await page.locator('dialog .paper-label').first().innerText(), /^Labs\b/)
  await page.keyboard.press('Escape')
  await click('Launch Generator', 'link')
  await click('Collapse sidebar')
  assert.equal(await page.locator('.sidebar .brand').innerText(), '')
  assert.equal(await page.locator('.sidebar .brand img').isVisible(), true)
  await click('Expand sidebar')
  await page.locator('#profile').selectOption('female')
  await page
    .getByText('Adult female · Iowa 18+', { exact: true })
    .filter({ visible: true })
    .first()
    .waitFor()
  await page.locator('#profile').selectOption('male')
  await check('generator')
  await click('Within range')
  await click('Generate report')
  assert.equal(await page.locator('tbody tr').count(), 10)
  assert.equal(await page.getByText('In range', { exact: true }).count(), 10)
  const hgb = page.getByRole('textbox', { name: 'Hemoglobin', exact: true })
  await hgb.fill('0')
  assert.ok(await page.getByRole('button', { name: 'Export PDF' }).isDisabled())
  await click('Reset parameters')
  await hgb.fill('11.2')
  await page.getByText('Low', { exact: true }).first().waitFor()
  for (const template of ['Classic', 'Modern']) {
    await click(template)
    const wait = page.waitForEvent('download', { timeout: 30000 })
    await click('Export PDF')
    const path = '.qa/' + template + '.pdf'
    await (await wait).saveAs(path)
    if (process.env.CHECK_PDF) {
      const pdf = execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', path, '-'], {
        encoding: 'utf-8',
      }).replace(/\s+/g, ' ')
      const expected = [
        'SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY',
        'Invalid for clinical, diagnostic, employment, insurance, or other official purposes.',
        'K/µL = thousands per microliter. M/µL = millions per microliter.',
        'Adult male · Iowa 18+',
        await page.locator('.case-id').innerText(),
        ...(await page.locator('tbody tr').allInnerTexts()),
      ]
      for (const text of expected)
        assert.ok(pdf.includes(text.trim().replace(/\s+/g, ' ')), 'PDF missing ' + text)
    }
  }
  await click('Save report')
  await page.getByRole('button', { name: 'Saved', exact: true }).waitFor()
  assert.ok(await page.getByRole('button', { name: 'Saved', exact: true }).isDisabled())
  await click('Report History', 'link')
  await page.reload()
  await click('Open report')
  assert.equal(await hgb.inputValue(), '11.2')
  await click('Switch to dark theme')
  await check('dark')
  const second = await page.context().newPage()
  await second.goto(url + '/history')
  await second.getByRole('button', { name: 'Open report' }).waitFor()
  for (const name of ['Dashboard', 'Report Templates', 'Scientific Sources', 'About', 'Settings']) {
    await click(name, 'link')
    await page.getByRole('heading', { level: 1, name }).waitFor()
    await check(name.replaceAll(' ', '-'))
    if (name === 'About')
      await page.getByText(/medical laboratory students and educators/i).waitFor()
  }
  await click('Clear local data')
  await click('Clear data')
  await page.getByText('Local data cleared.').waitFor()
  await second.getByText('No saved reports').waitFor()
  await second.getByRole('button', { name: /Switch to .* theme/ }).click()
  await second.close()
  await page.reload()
  await click('Report History', 'link')
  await page.getByText('No saved reports').waitFor()
  const denied = await browser.newPage()
  await denied.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem'])
      Storage.prototype[method] = () => {
        throw new DOMException('Blocked', 'SecurityError')
      }
  })
  await denied.goto(url + '/generator')
  await denied.getByRole('button', { name: 'Save report' }).click()
  await denied.getByRole('alert').waitFor()
  assert.ok(await denied.getByRole('button', { name: 'Retry save' }).isEnabled())
  await denied.getByRole('link', { name: 'Settings' }).click()
  await denied.getByRole('button', { name: 'Clear local data' }).click()
  await denied.getByRole('button', { name: 'Clear data' }).click()
  await denied.getByRole('link', { name: 'Report History' }).click()
  await denied.waitForURL(url + '/history')
  await denied.getByText('No saved reports').waitFor()
  await denied.close()
  assert.deepEqual(errors, [])
  const examples = new Set()
  for (let i = 0; i < 2; i++) {
    await click('V3 Labs home', 'link')
    await click('View full report')
    await click('Open in generator', 'link')
    examples.add(await page.locator('.case-id').innerText())
    if (i === 0) {
      await click('Classic')
      await click('Save report')
      await click('Report History', 'link')
      await click('Open report')
      await click('Generate report')
      if (
        (await page
          .getByRole('button', { name: 'Modern', exact: true })
          .getAttribute('aria-pressed')) !== 'true'
      )
        errors.push('Generated report ignored default template')
    }
  }
  if (examples.size !== 2) errors.push('Revisiting the homepage reused a saved sample ID')
  for (const w of [1024, 768, 390, 320]) {
    await size(w, 844)
    await page.goto(url)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await check('home' + w)
    await checkAudience()
    await click('Launch Generator', 'link')
    await page.getByRole('button', { name: 'Generate report', exact: true }).waitFor()
    await check('edit' + w)
    if (w < 960) {
      await click('Preview', 'tab')
      await check('preview' + w)
      await click('Open navigation')
      await click('Dashboard', 'link')
      await page.getByRole('heading', { name: 'Dashboard' }).waitFor()
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    'Browser flows, layout, local-only requests and automated accessibility checks passed.',
  )
} finally {
  await browser.close()
}
