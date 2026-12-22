import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const app = process.env.APP_URL || 'http://localhost:5173'
mkdirSync('.qa/learning', { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    reducedMotion: 'reduce',
    hasTouch: true,
  })
  const page = await context.newPage()
  const errors = []
  page.setDefaultTimeout(7000)
  page.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) errors.push(m.text())
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(app).origin)
      errors.push(r.url())
  })
  const by = (name, role = 'button') => page.getByRole(role, { name, exact: true })
  const click = (name, role) => by(name, role).click()
  const visit = async (id) => {
    await page.goto(app + '/' + id)
    await page.locator('h1').first().waitFor()
  }
  const select = (label, value) => by(label, 'combobox').selectOption(value)
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('v3labs.learning.v1')))
  async function audit(label) {
    await page.evaluate(() => document.fonts.ready)
    for (const sheet of await page.locator('.study-sheet:visible').all()) {
      assert.match(await sheet.innerText(), /SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY/)
      assert.match(
        await sheet.innerText(),
        /Invalid for clinical, diagnostic, employment, insurance, or other official purposes./,
      )
    }
    await page.screenshot({ path: '.qa/learning/' + label + '.png', fullPage: true })
    const spills = await page.evaluate(() =>
      [...document.querySelectorAll('html,main,article,.panel,table,.study-sheet,fieldset,select')]
        .filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 2)
        .map((n) => [n.className, n.scrollWidth, n.clientWidth]),
    )
    if (spills.length) errors.push([label, spills])
    if (!(await page.evaluate(() => !!window.axe)))
      await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    const findings = await page.evaluate(async () =>
      (await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((v) => [
        v.id,
        v.nodes[0].target,
        v.nodes[0].failureSummary,
      ]),
    )
    if (findings.length) errors.push([label, findings])
  }
  await visit('generator')
  await click('Save report')
  const reports = await page.evaluate(() => localStorage.getItem('v3labs.v1'))
  await click('Learning Progress', 'link')
  await page.getByText('No study activity yet').waitFor()
  await audit('empty')
  await click('Case Studies', 'link')
  await page.locator('.case-tile').first().waitFor()
  assert.equal(await page.locator('.case-tile').count(), 16)
  await audit('library')
  await select('Category', 'Hematology')
  await select('Difficulty', 'Beginner')
  await page.getByRole('searchbox').fill('boundary')
  assert.equal(await page.locator('.case-tile').count(), 1)
  await click('Bookmark CBC-01')
  await click('A count at the boundary', 'link')
  await click('Reveal answer 1')
  await click('Reveal answer 2')
  await audit('study')
  await page.reload()
  await by('Remove bookmark CBC-01').waitFor()
  assert.equal((await stored()).revealed.length, 2)
  await visit('practice')
  await by('Questions', 'spinbutton').fill('2')
  await click('Start quiz')
  await page.locator('.answer-options input').first().check()
  await click('Check answer')
  await page.locator('.rationale').first().waitFor()
  await audit('learning')
  await click('Next question')
  await page.locator('.answer-options input').first().check()
  await click('Check answer')
  await click('Finish quiz')
  await page.getByText('Quiz results').waitFor()
  assert.equal((await stored()).quizzes, 1)
  await visit('practice')
  await click('Exam')
  await by('Questions', 'spinbutton').fill('2')
  await click('Start quiz')
  await page.locator('.answer-options input').first().check()
  await click('Next question')
  assert.equal(await page.locator('.rationale').count(), 0)
  await page.locator('.answer-options input').last().check()
  await click('Finish quiz')
  await audit('exam')
  assert.equal((await stored()).quizzes, 2)
  const attempts = async () => (await stored()).stats.reduce((n, s) => n + s.attempts, 0)
  assert.equal(await attempts(), 4)
  await visit('practice')
  await page.clock.install()
  await click('Exam')
  await by('Questions', 'spinbutton').fill('2')
  await by('Use a timer', 'checkbox').check()
  await by('Minutes', 'spinbutton').fill('1')
  await click('Start quiz')
  await page.getByRole('timer').waitFor()
  await page.clock.fastForward(60500)
  await page.getByText(/Time expired/).waitFor()
  assert.equal(await attempts(), 4)
  assert.equal((await stored()).quizzes, 3)
  await by('Show only incorrect and unanswered', 'checkbox').check()
  assert.equal(await page.locator('.study-question').count(), 2)
  await click('Retry incorrect')
  await page.getByText('Question 1 of 2').waitFor()
  await page.clock.fastForward(35000)
  await page.locator('.answer-options input').first().check()
  await click('Next question')
  await page.clock.fastForward(30000)
  await page.getByText(/Time expired/).waitFor()
  assert.equal(await attempts(), 5)
  assert.equal((await stored()).quizzes, 4)
  await visit('mystery')
  await select('Panel', 'lft')
  await select('Difficulty', 'Advanced')
  await by('Challenge seed', 'textbox').fill('replay-42')
  await click('Start challenge')
  const sheet = await page.locator('.study-sheet').innerText()
  assert.equal(await page.locator('.study-sheet thead th').count(), 2)
  assert.equal(await page.locator('.rationale').count(), 0)
  for (const s of await page.locator('.mystery-input select').all())
    await s.selectOption({ index: 1 })
  await click('Check findings')
  await page.locator('.rationale').first().waitFor()
  assert.equal(await page.locator('.study-sheet thead th').count(), 4)
  await audit('mystery')
  await click('Try again')
  assert.equal(await page.locator('.study-sheet').innerText(), sheet)
  await visit('find-error')
  await page
    .getByText(/deliberate error/i)
    .first()
    .waitFor()
  await page.locator('#error-field').selectOption({ index: 1 })
  await page.locator('#error-kind').selectOption({ index: 1 })
  await click('Check error')
  await page.locator('.rationale').first().waitFor()
  await audit('error')
  await click('Next exercise')
  assert.equal(await page.locator('#error-field').inputValue(), '')
  assert.equal(await page.locator('.rationale').count(), 0)
  await visit('flashcards')
  await click('Bookmark card')
  await page.locator('main').focus()
  await page.keyboard.press('Space')
  await by('Good').waitFor()
  await page.locator('.flashcard summary').focus()
  await page.keyboard.press('Space')
  await page.locator('.lesson-sources a').first().waitFor()
  await click('Good')
  assert.equal(Object.keys((await stored()).cards).length, 1)
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Space')
  await audit('flashcards')
  await by('Show front').waitFor()
  await select('Review set', 'Due now')
  await page.getByText('1 / 50', { exact: true }).waitFor()
  await select('Review set', 'Bookmarked')
  await page.getByText('1 / 1', { exact: true }).waitFor()
  await visit('progress')
  await page.getByText(/1 card review ·/).waitFor()
  await audit('progress')
  assert.equal(await page.evaluate(() => localStorage.getItem('v3labs.v1')), reports)
  const secondTab = await context.newPage()
  await secondTab.goto(app + '/cases?case=CBC-01')
  await secondTab.getByText('Hide answer 1').waitFor()
  await click('Reset learning progress')
  await click('Reset progress')
  await secondTab.getByText('0 of 2 explanations reviewed').waitFor()
  assert.equal(await secondTab.locator('.rationale').count(), 0)
  await secondTab.close()
  assert.equal(await stored(), null)
  assert.equal(await page.evaluate(() => localStorage.getItem('v3labs.v1')), reports)
  await click('Switch to dark theme')
  for (const w of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width: w, height: 844 })
    for (const route of [
      'cases',
      'cases?case=UA-02',
      'practice',
      'mystery',
      'find-error',
      'flashcards',
      'progress',
    ]) {
      await visit(route)
      if (route === 'mystery') {
        await select('Panel', 'urine')
        await click('Start challenge')
      }
      if (route === 'practice') {
        await click('Start quiz')
      }
      if (route === 'flashcards') await click('Show answer')
      await audit(route.replace('?case=', '-') + w)
    }
  }
  await by('Open navigation').tap()
  await by('Practice Mode', 'link').tap()
  await by('Start quiz').waitFor()
  await page.goto(app + '/cases?case=CBC-02')
  await page.getByText('?', { exact: true }).waitFor()
  await click('Reveal answer 1')
  assert.equal(await page.locator('.study-sheet').getByText('76.4', { exact: true }).count(), 1)
  await visit('practice')
  await click('Exam')
  await by('Questions', 'spinbutton').fill('80')
  await click('Start quiz')
  let calculations = 0
  for (let n = 1; n <= 80; n++) {
    await page.getByText('Question ' + n + ' of 80', { exact: true }).waitFor()
    if ((await page.locator('.quiz-box .study-topic').innerText()) === 'Calculation') {
      calculations++
      await page.locator('.study-sheet').getByText('?', { exact: true }).waitFor()
    }
    if (n === 2) {
      await click('Previous')
      assert.equal(await page.locator('.answer-options input').first().isChecked(), true)
      await click('Next question')
    }
    await page.locator('.answer-options input').first().check()
    await click(n === 80 ? 'Finish quiz' : 'Next question')
  }
  await page.getByText('Quiz results').waitFor()
  assert.equal(calculations, 4)
  assert.equal(await attempts(), 80)
  assert.equal(await page.locator('.study-question').count(), 80)
  assert.equal(await page.locator('.rationale').count(), 80)
  await page
    .locator('.study-question summary')
    .filter({ hasText: 'Review worksheet' })
    .first()
    .click()
  await page.locator('.study-sheet:visible').first().waitFor()
  await visit('settings')
  await click('Clear local data')
  await click('Clear data')
  assert.equal(await stored(), null)
  assert.equal(await page.evaluate(() => localStorage.getItem('v3labs.v1')), null)
  assert.deepEqual(errors, [])
  console.log(
    'All six learning modules passed browser workflows, feedback, accessibility, persistence and isolated reset.',
  )
} finally {
  await browser.close()
}
