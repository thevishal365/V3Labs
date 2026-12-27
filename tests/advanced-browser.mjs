import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const app = process.env.APP_URL || 'http://localhost:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
mkdirSync('.qa/advanced', { recursive: true })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 950 },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.setDefaultTimeout(6000)
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(app).origin)
      errors.push(r.url())
  })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => button(name).click()
  const route = async (id) => {
    await page.goto(app + '/' + id)
    await page.locator('h1').first().waitFor()
  }
  async function audit(name) {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: '.qa/advanced/' + name + '.png', fullPage: true })
    const spills = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          'html,main,article,.panel,.field-row,.preview,.series-chart,.comparison-row',
        ),
      ]
        .filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 1)
        .map((n) => n.className),
    )
    if (spills.length) errors.push([name, spills])
    if (!(await page.evaluate(() => !!window.axe)))
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    const findings = await page.evaluate(async () =>
      (await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    )
    if (findings.length) errors.push([name, findings])
  }
  await route('templates')
  await click('Exam')
  assert.equal(await page.locator('.exam').count(), 5)
  await click('Show all layouts')
  assert.equal(await page.locator('.paper').count(), 28)
  await route('generator')
  const neut = page.locator('#neut')
  const original = await neut.inputValue()
  await neut.fill(String(Number(original) + 1))
  assert.ok(await button('Save report').isDisabled())
  assert.ok(await button('Export PDF').isDisabled())
  await page.getByText(/Differential totals 101%/).waitFor()
  await click('Undo')
  await click('Lock Neutrophils')
  await page.locator('#profile').selectOption('male')
  await page.getByText(/Unlock fields absent/).waitFor()
  assert.equal(await neut.inputValue(), original)
  await click('Generate report')
  assert.equal(await neut.inputValue(), original)
  await click('Unlock all')
  const h = page.locator('#hgb')
  await h.fill('13.8')
  await click('Lock Hemoglobin')
  assert.ok(await h.isDisabled())
  await page.keyboard.press('Control+z')
  assert.ok(await h.isEnabled())
  await page.keyboard.press('Control+Shift+z')
  assert.ok(await h.isDisabled())
  await page.getByLabel('Generation seed', { exact: true }).fill('replay-22')
  await click('Generate report')
  const snapshot = () => page.locator('.result-line').allInnerTexts()
  const rows = await snapshot()
  assert.equal(await h.inputValue(), '13.8')
  await click('Generate report')
  assert.deepEqual(await snapshot(), rows)
  await click('Undo')
  await click('Redo')
  await click('Visual')
  await click('Set as default')
  await audit('locks')
  await click('Save report')
  await click('Lock all')
  assert.ok(await button('Generate report').isDisabled())
  await click('Unlock all')
  await h.fill('1')
  await click('Lock Hemoglobin')
  await click('Within range')
  await click('Generate report')
  await page
    .getByText(/No valid sample found/)
    .first()
    .waitFor()
  assert.equal(await h.inputValue(), '1')
  await click('Unlock all')
  await click('Generate report')
  await click('Save report')
  await click('Fullscreen preview')
  await page.getByRole('dialog').getByRole('button', { name: 'Zoom in' }).click()
  await page.getByRole('dialog').getByText('125%').waitFor()
  await page.keyboard.press('Escape')
  await click('Exam')
  await click('Show answers')
  await page.getByText('Answer key', { exact: true }).first().waitFor()
  await click('Hide answers')
  await route('comparison')
  await page.locator('.comparison-row').first().waitFor()
  await audit('comparison')
  await click('Swap reports')
  await route('trends')
  await page.getByLabel('Observations', { exact: true }).fill('5')
  await page.getByLabel('Days apart').fill('9')
  await page.getByRole('combobox', { name: 'Pattern', exact: true }).selectOption('Descending')
  await click('Generate series')
  await page.locator('.recharts-line-curve').first().waitFor()
  await page.getByText('Day 36', { exact: true }).first().waitFor()
  await click('Save series')
  await audit('trends')
  await page.reload()
  await click('Open series')
  await page.getByText('Day 36', { exact: true }).first().waitFor()
  await page.getByRole('combobox', { name: 'Report type', exact: true }).selectOption('urine')
  await click('Generate series')
  await click('Protein')
  assert.equal(await page.locator('.finding-strip strong').count(), 5)
  await page.locator('.recharts-surface').first().focus()
  await page.keyboard.press('ArrowRight')
  await page.locator('.recharts-tooltip-wrapper').first().waitFor({ state: 'visible' })
  await audit('urine-trends')
  await click('Switch to dark theme')
  for (const w of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width: w, height: 844 })
    for (const id of ['comparison', 'trends', 'generator', 'templates']) {
      await route(id)
      if (id === 'trends') await page.locator('.recharts-line-curve').first().waitFor()
      if (id === 'generator' && w < 960) await page.getByRole('tab', { name: 'Preview' }).click()
      if (id === 'generator')
        assert.equal(await button('Visual').getAttribute('aria-pressed'), 'true')
      await audit(id + w)
    }
  }
  await route('history')
  await button('Open report').last().click()
  assert.ok(await h.isDisabled())
  assert.equal(await h.inputValue(), '13.8')
  assert.deepEqual(errors, [])
  console.log(
    'Locks, seeds, shortcuts, fullscreen, answer key, comparison, charts, preferences, reload, mobile and accessibility passed.',
  )
} finally {
  await browser.close()
}
