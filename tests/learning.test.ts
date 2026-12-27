import { it, expect } from 'vitest'
import { panelIds, registry } from '../src/core/panels/registry'
import { panelRows } from '../src/core/panels/engine'
import * as bank from '../src/core/learning/bank'
import { validateBank, correct, chooseQuestions, score, types } from '../src/core/learning/model'
import { loadLocal, storageKey } from '../src/stores/storage'
import { mystery, exercises, errorSheet, identifiesError } from '../src/core/learning/challenges'
import {
  blank,
  record,
  schedule,
  summary,
  loadLearning,
  writeLearning,
  learningKey,
  resetLearning,
} from '../src/stores/learning'

it('covers all panels, topics and question types with real references', () => {
  expect(bank.studies).toHaveLength(17)
  expect(bank.questions).toHaveLength(87)
  expect(bank.cards).toHaveLength(78)
  expect(new Set(bank.cards.map((c) => c.id)).size).toBe(78)
  expect(new Set(bank.questions.map((q) => q.kind))).toEqual(new Set(types))
  expect(() => validateBank(bank.studies, bank.questions)).not.toThrow()
  for (const panel of panelIds) {
    expect(bank.studies.filter((c) => c.panel === panel)).toHaveLength(panel === 'cbc' ? 3 : 2)
    expect(bank.questions.filter((q) => q.panel === panel)).toHaveLength(
      panel === 'cbc' ? 12 : ['glucose', 'hba1c'].includes(panel) ? 10 : 11,
    )
    for (const level of ['Beginner', 'Intermediate', 'Advanced'])
      expect(bank.questions.some((q) => q.panel === panel && q.level === level)).toBe(true)
  }
  for (const q of bank.questions) {
    expect(q.explanation.length).toBeGreaterThan(35)
    expect(q.sources.every((s) => registry[q.panel].sources.some((x) => x.url === s.url))).toBe(
      true,
    )
    expect(correct(q, q.answer)).toBe(true)
    expect(correct(q, [])).toBe(false)
    expect(correct(q, [...q.answer, 999])).toBe(false)
  }
})
it('rejects duplicate IDs, missing answers, invalid scoring and broken content references', () => {
  const [q, ...rest] = bank.questions
  const [c, ...others] = bank.studies
  for (const change of [
    { id: rest[0].id },
    { answer: [] },
    { answer: [99] },
    { answer: [0, 0] },
    { answer: [0, 1], kind: 'choice' },
    { caseId: 'gone' },
    { explanation: '' },
    { sources: [] },
    { sources: [{ url: 'https://example.org/', title: 'Test', topic: 'Invalid' }] },
    { options: ['x', 'x'] },
  ]) {
    expect(() => validateBank(bank.studies, [{ ...q, ...change }, ...rest])).toThrow()
  }
  for (const change of [
    { id: others[0].id },
    { profile: 'gone' },
    { values: {} },
    { objectives: [] },
    { focus: 'none' },
    { panel: 'none' },
  ]) {
    expect(() => validateBank([{ ...c, ...change }, ...others], bank.questions)).toThrow()
  }
})
it('scores exact sets, counts only submitted responses and calculates from the real engine', () => {
  const multi = bank.questions.find((q) => q.kind === 'multiple')!
  expect(correct(multi, multi.answer.slice(1))).toBe(false)
  expect(correct(multi, [...multi.answer].reverse())).toBe(true)
  expect(correct(multi, [multi.answer[0], multi.answer[0]])).toBe(false)
  expect(score([multi, bank.questions[0]], [multi.answer, []])).toEqual({
    right: 1,
    attempted: 1,
    total: 2,
  })
  const calc = bank.questions.filter((q) => q.kind === 'calculation')
  expect(calc.length).toBeGreaterThanOrEqual(3)
  for (const q of calc) {
    const c = bank.studies.find((c) => c.id === q.caseId)!
    const row = panelRows(c.panel, c.profile, c.values).find((r) => r.id === c.focus)!
    expect(row.calc).toBeDefined()
    expect(q.options[q.answer[0]]).toBe((row.result + ' ' + row.unit).trim())
  }
})
it('filters and samples without replacement, with repeatable order', () => {
  const a = chooseQuestions(bank.questions, 'urine', 'All', 7, 'a')
  expect(a).toHaveLength(7)
  expect(new Set(a.map((q) => q.id)).size).toBe(7)
  expect(a.every((q) => q.panel === 'urine')).toBe(true)
  expect(a).toEqual(chooseQuestions(bank.questions, 'urine', 'All', 7, 'a'))
  expect(a).not.toEqual(chooseQuestions(bank.questions, 'urine', 'All', 7, 'b'))
  expect(
    chooseQuestions(bank.questions, 'All', 'Advanced', 80, 'a').every(
      (q) => q.level === 'Advanced',
    ),
  ).toBe(true)
})
for (const p of panelIds)
  it('reproduces mystery findings for ' + p, () => {
    for (const level of ['Beginner', 'Intermediate', 'Advanced'] as const) {
      const m = mystery(p, level, 'abc')
      expect(m).toEqual(mystery(p, level, 'abc'))
      const rows = panelRows(p, m.profile, m.values)
      expect(m.targets.length).toBeGreaterThan(0)
      for (const item of m.targets) {
        const r = rows.find((r) => r.id === item.field)!
        expect(item.options[item.answer[0]]).toBe(r.flag)
      }
    }
  })
it('isolates each deliberate display error from validated findings', () => {
  expect(exercises).toHaveLength(21)
  expect(new Set(exercises.map((c) => c.id)).size).toBe(21)
  expect(new Set(exercises.map((c) => c.kind)).size).toBe(6)
  for (const exercise of exercises) {
    const study = bank.studies.find((c) => c.id === exercise.caseId)!
    const rows = panelRows(study.panel, study.profile, study.values)
    const displayed = errorSheet(exercise)
    expect(
      displayed.filter((r, i) => JSON.stringify(r) !== JSON.stringify(rows[i])).map((r) => r.id),
    ).toEqual([exercise.field])
    expect(panelRows(study.panel, study.profile, study.values)).toEqual(rows)
  }
})
it('schedules new, again, recalled and easy cards by real time', () => {
  const t = 1800000000000
  const a = schedule(undefined, 'Again', t)
  expect(a.due).toBe(t + 600000)
  const b = schedule(a, 'Good', t)
  expect(b.due).toBe(t + 86400000)
  expect(schedule(b, 'Easy', t).due).toBeGreaterThan(schedule(b, 'Good', t).due)
})
it('keeps activity local, computes real accuracy, resets only education and tolerates malformed data', () => {
  const map = new Map([['v3labs.v1', 'untouched']])
  const store = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
    removeItem: (k: string) => {
      map.delete(k)
    },
  }
  expect(loadLearning(store)).toEqual(blank())
  expect(summary(blank()).accuracy).toBeNull()
  const q = bank.questions[0]
  const first = record(blank(), [{ id: q.id, panel: q.panel, hit: false }], {
    label: 'Practice',
    quiz: true,
  })
  const next = record(first, [{ id: q.id, panel: q.panel, hit: true }], { label: 'Review' })
  expect(summary(next)).toMatchObject({ attempted: 2, accuracy: 50 })
  expect(next.quizzes).toBe(1)
  expect(writeLearning(store, next)).toBe(true)
  expect(loadLearning(store)).toEqual(next)
  expect(resetLearning(store)).toBe(true)
  expect(map.get('v3labs.v1')).toBe('untouched')
  for (const raw of ['{', 'null', '{}', '{"version":2}']) {
    map.set(learningKey, raw)
    expect(loadLearning(store)).toEqual(blank())
  }
})

it('checks all seventeen finding answers against worked examples', () => {
  const expected: Record<string, string> = {
    'CBC-03': '4.80 K/µL',
    'CBC-01': 'In range',
    'CBC-02': '76.4 fL',
    'LFT-01': '1.2 mg/dL',
    'LFT-02': '3.00',
    'KFT-01': 'High',
    'KFT-02': 'High',
    'LIP-01': '120 mg/dL',
    'LIP-02': 'Omitted',
    'THY-01': 'In range',
    'THY-02': 'High',
    'GLU-01': 'High',
    'GLU-02': 'High',
    'A1C-01': 'In range',
    'A1C-02': 'High',
    'UA-01': 'Different',
    'UA-02': 'In range',
  }
  for (const study of bank.studies) {
    const [finding, context] = bank.caseQuestions(study.id)
    expect(finding.options[finding.answer[0]], study.id).toBe(expected[study.id])
    expect(context.kind).toBe('case')
  }
})
it('rejects invalid boolean options, orphaned sources and incomplete multiple-select keys', () => {
  for (const kind of ['multiple', 'boolean'] as const) {
    const item = bank.questions.find((q) => q.kind === kind)!
    const rows = bank.questions.map((q) =>
      q === item ? { ...q, options: ['A', 'B'], answer: [0] } : q,
    )
    expect(() => validateBank(bank.studies, rows)).toThrow()
  }
  const other = bank.studies.map((c) => ({
    ...c,
    sources: c.sources.map((s) => ({ ...s, topic: 'unrelated' })),
  }))
  expect(() => validateBank(other, bank.questions)).toThrow()
})
it('replays random panel selection and grades every advanced row for several seeds', () => {
  for (let i = 0; i < 30; i++) {
    const task = mystery('All', 'Advanced', 'challenge-' + i)
    expect(task).toEqual(mystery('All', 'Advanced', 'challenge-' + i))
    expect(task.targets.length).toBe(registry[task.panel].profiles[0].fields.length)
    expect(task.targets.every((t) => t.answer[0] >= 0)).toBe(true)
  }
})
it('keeps only the last 25 events and caps recall intervals at 30 days', () => {
  let data = blank()
  let flag = schedule(undefined, 'Good', 0)
  for (let i = 1; i <= 40; i++) {
    data = record(data, [{ id: 'cbc-rdw', panel: 'cbc', hit: true }], { label: 'Activity ' + i })
    flag = schedule(flag, 'Easy', 0)
  }
  expect(data.recent).toHaveLength(25)
  expect(data.recent[0].label).toBe('Activity 40')
  expect(summary(data, 'cbc').attempted).toBe(40)
  expect(summary(data, 'lft').accuracy).toBeNull()
  expect(flag.due).toBe(30 * 86400000)
  expect(schedule(flag, 'Again', 0).due).toBe(600000)
})
it('preserves malformed or newer learning records and rejects invalid calendar times', () => {
  for (const raw of [
    'bad',
    '{"version":99}',
    JSON.stringify({ ...blank(), recent: [{ at: Number.MAX_SAFE_INTEGER, label: 'Bad date' }] }),
  ]) {
    let saved = raw
    const port = {
      getItem: () => saved,
      setItem: (_k: string, v: string) => {
        saved = v
      },
      removeItem: () => {},
    }
    expect(loadLearning(port)).toEqual(blank())
    expect(writeLearning(port, blank())).toBe(false)
    expect(saved).toBe(raw)
  }
})

it('requires both the affected parameter and its discrepancy in all twenty-one exercises', () => {
  for (const exercise of exercises) {
    expect(identifiesError(exercise, exercise.field, exercise.kind)).toBe(true)
    expect(identifiesError(exercise, '', exercise.kind)).toBe(false)
    expect(identifiesError(exercise, exercise.field, '')).toBe(false)
    expect(exercise.explanation.length).toBeGreaterThan(35)
  }
})
it('adds learning to a pre-seed CBC workspace without changing its records or preferences', () => {
  const legacy = {
    history: [
      {
        id: 'SYN-AFAFA123',
        created: '2026-01-01T12:00:00.000Z',
        panel: 'cbc',
        profile: 'female',
        template: 'Modern',
        values: bank.studies.find((c) => c.id === 'CBC-01')!.values,
      },
    ],
    theme: 'dark',
    template: 'Classic',
    collapsed: true,
  }
  const raw = JSON.stringify(legacy)
  const map = new Map([[storageKey, raw]])
  const port = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
    removeItem: (k: string) => {
      map.delete(k)
    },
  }
  expect(loadLearning(port)).toEqual(blank())
  expect(writeLearning(port, { ...blank(), bookmarks: ['CBC-01'] })).toBe(true)
  expect(loadLocal(port)).toEqual({ ...legacy, series: [] })
  expect(resetLearning(port)).toBe(true)
  expect(map.get(storageKey)).toBe(raw)
})
