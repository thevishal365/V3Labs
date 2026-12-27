import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const app = process.env.APP_URL || 'http://localhost:5173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
mkdirSync('.qa/panels', { recursive: true })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.setDefaultTimeout(6000)
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(app).origin)
      errors.push(r.url())
  })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => button(name).click()
  const types = [
    ['lft', 'Liver Function Test', 12],
    ['kft', 'Kidney Function Test', 8],
    ['lipid', 'Lipid Profile', 7],
    ['thyroid', 'Thyroid Profile', 5],
    ['glucose', 'Blood Glucose', 3],
    ['hba1c', 'HbA1c', 1],
    ['urine', 'Urine Routine & Microscopy', 19],
    ['cbc', 'Complete Blood Count', 23],
  ]
  async function check(label, axe = true) {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: '.qa/panels/' + label + '.png', fullPage: true })
    const spills = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          'html,article,main,.panel,table,dialog[open],.field-row,.catalog',
        ),
      ]
        .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.className),
    )
    if (spills.length) errors.push([label, spills])
    if (!axe) return
    if (!(await page.evaluate(() => !!window.axe)))
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    const violations = await page.evaluate(async () =>
      (await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    )
    if (violations.length) errors.push([label, violations])
  }
  async function choose(title) {
    await page.getByRole('button', { name: /^Choose report type/ }).click()
    const search = page.getByRole('searchbox')
    await search.fill('xyz123')
    await page.getByText('No matching reports').waitFor()
    await search.fill(title.slice(0, 5))
    await page.getByRole('button', { name: 'Start ' + title }).click()
    await page.getByRole('dialog').waitFor({ state: 'hidden' })
  }
  await page.goto(app + '/generator')
  await page.getByRole('heading', { level: 1 }).waitFor()
  for (const [id, title, count] of types) {
    await choose(title)
    await click(id === 'lipid' ? 'Meet cutoffs' : id === 'urine' ? 'Expected' : 'Within range')
    await click('Generate report')
    const papers = page.locator('.paper')
    assert.equal(await papers.locator('tbody tr').count(), count)
    if (id === 'lft') {
      await page.locator('#albumin').fill('8')
      assert.ok(await button('Export PDF').isDisabled())
      await click('Reset parameters')
    }
    if (id === 'lipid') await page.locator('#tg').fill('400')
    if (id === 'urine') await page.locator('#protein').selectOption('2+')
    await check(id)
    for (const template of [
      'Classic',
      'Minimal',
      'Visual',
      'Learning',
      'Exam',
      'Answers',
      'Laboratory Letterhead',
      'Modern',
    ]) {
      await click(template === 'Answers' ? 'Show answers' : template)
      if (id === 'urine' || id === 'lft' || id === 'cbc') await check(id + template)
      assert.equal(await papers.locator('.result-line').count(), count)
      const wait = page.waitForEvent('download', { timeout: 30000 })
      await click(template === 'Answers' ? 'Export key PDF' : 'Export PDF')
      const path = '.qa/panels/' + id + '-' + template + '.pdf'
      await (await wait).saveAs(path)
      if (process.env.CHECK_PDF) {
        const pages = execFileSync(
          'pdftotext',
          [
            ['Classic', 'Modern'].includes(template) ? '-layout' : '-raw',
            '-enc',
            'UTF-8',
            path,
            '-',
          ],
          {
            encoding: 'utf8',
          },
        )
          .split('\f')
          .filter((s) => s.trim())
        assert.equal(
          pages.length,
          Math.ceil(
            count / (['Learning', 'Answers'].includes(template) ? 3 : template === 'Exam' ? 5 : 10),
          ),
        )
        assert.equal(await papers.count(), pages.length)
        for (const [i, pdf] of pages.entries()) {
          const sheet = papers.nth(i)
          const parts = [
            title,
            ...(template === 'Laboratory Letterhead'
              ? [
                  'Generate. Analyze. Learn.',
                  'v3labs.netlify.app',
                  'Page ' + (i + 1) + ' / ' + pages.length,
                  await sheet.locator('.lab-context').innerText(),
                  ...(await sheet.locator('.lab-group').allInnerTexts()),
                ]
              : []),
            'SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY',
            'Invalid for clinical, diagnostic, employment, insurance, or other official purposes.',
            ...(await sheet.locator('.meta span').allInnerTexts()),
            ...(await sheet.locator('.result-line').evaluateAll((rows) =>
              rows.map((r) => {
                const clone = r.cloneNode(true)
                clone.querySelector('.range-tip')?.remove()
                const fallback = clone.querySelector('.no-scale')
                if (fallback) fallback.prepend(' ')
                return [...clone.cells].map((c) => c.textContent).join(' ')
              }),
            )),
            ...(await sheet
              .locator('.study-row p,.study-row strong,.study-row a,.answer-line')
              .allInnerTexts()),
            ...(await sheet.locator('.paper-foot p').allInnerTexts()),
            ...(template === 'Answers' ? ['Answer key'] : []),
          ]
          for (const part of parts)
            assert.ok(
              pdf
                .replace(/-\s*\n\s*/g, '-')
                .replace(/\s+/g, ' ')
                .includes(part.trim().replace(/\s+/g, ' ')) ||
                pdf
                  .replace(/-\s*\n\s*/g, '')
                  .replace(/\s+/g, ' ')
                  .includes(part.trim().replace(/\s+/g, ' ')) ||
                pdf.replace(/\s+/g, ' ').includes(part.trim().replace(/\s+/g, ' ')),
              path + ' missing ' + part,
            )
        }
      }
    }
    await click('Save report')
    await button('Saved').waitFor()
    if (id === 'hba1c') {
      await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
      assert.match(await page.locator('.dashboard-start p').innerText(), /1 parameter$/)
      await page.getByRole('link', { name: 'Launch Generator' }).click()
    }
  }
  await page.goto(app + '/history')
  await page.locator('.history').waitFor()
  assert.equal(await button('Open report').count(), 8)
  await page
    .locator('.history li')
    .filter({ hasText: 'Urinalysis' })
    .getByRole('button', { name: 'Open report' })
    .click()
  assert.equal(await page.locator('#protein').inputValue(), '2+')
  await click('Switch to dark theme')
  await page.setViewportSize({ width: 320, height: 844 })
  for (const [id, title] of types) {
    await choose(title)
    await check(id + '-mobile', false)
    await page.getByRole('tab', { name: 'Preview' }).click()
    await check(id + '-preview', true)
    await click('Laboratory Letterhead')
    await check(id + '-mobile-letterhead', true)
    await click('Modern')
    await page.getByRole('tab', { name: 'Configure' }).click()
  }
  await page.getByRole('button', { name: /^Choose report type/ }).click()
  await check('selector')
  await page.keyboard.press('Escape')
  assert.deepEqual(errors, [])
  console.log(
    'All eight reports passed desktop and phone workflows, history, and 64 PDF downloads.',
  )
} finally {
  await browser.close()
}
