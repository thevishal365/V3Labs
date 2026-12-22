import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const base = process.env.APP_URL || 'http://localhost:4173'
const dir = '.qa/release/screens'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const findings = []
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', hasTouch: true })
  page.setDefaultTimeout(8000)
  await page.goto(base + '/dashboard')
  const paths = [
    '/',
    ...(await page.locator('.sidebar nav a').evaluateAll((links) => links.map((a) => a.pathname))),
  ]
  assert.equal(new Set(paths).size, 16)
  await page.addInitScript({ path: 'node_modules/axe-core/axe.min.js' })
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch to dark theme' }).click()
    for (const [width, height] of [
      [1440, 960],
      [768, 1024],
      [320, 800],
    ]) {
      await page.setViewportSize({ width, height })
      for (const path of paths) {
        await page.goto(base + path)
        await page.locator('h1').first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        const name = [theme, width, path.slice(1) || 'home'].join('-')
        const errors = await page.evaluate(async (theme) => {
          const errors = []
          if (document.documentElement.dataset.theme !== theme) errors.push('theme')
          if (document.documentElement.scrollWidth > innerWidth) errors.push('horizontal scrolling')
          for (const a of document.links) {
            if (
              a.origin !== location.origin &&
              (a.protocol !== 'https:' || !a.relList.contains('noreferrer'))
            )
              errors.push(a.href)
            if (
              a.pathname === location.pathname &&
              a.hash &&
              !document.getElementById(a.hash.slice(1))
            )
              errors.push(a.href)
          }
          const result = await window.axe.run({
            runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
          })
          return [
            ...errors,
            ...result.violations.map((v) => [
              v.id,
              v.nodes.map((n) => n.target),
              v.nodes[0].failureSummary,
            ]),
          ]
        }, theme)
        if (errors.length) {
          console.log(name, JSON.stringify(errors))
          findings.push(name)
        }
        await page.screenshot({ path: dir + '/' + name + '.png', fullPage: true })
      }
      console.log(theme, width, 'checked', paths.length, 'routes')
    }
  }
  assert.deepEqual(findings, [])
} finally {
  await browser.close()
}
