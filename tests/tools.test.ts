import { it, expect } from 'vitest'
import { newPanelReport } from '../src/core/report'
import { registry, panelIds } from '../src/core/panels/registry'
import { panelRows } from '../src/core/panels/engine'
import { useWorkspace } from '../src/stores/workspace'
import { defaults, loadLocal, writeLocal } from '../src/stores/storage'
import * as results from '../src/core/comparison'
import * as generation from '../src/core/trends'

it('undo and redo restore edited inputs, lock sets, generated case IDs and clear redo on edits', () => {
  const w = useWorkspace.getState()
  const first = newPanelReport('hba1c')
  w.open(first)
  w.edit({ draft: { a1c: '5.9' } })
  w.edit({ locks: ['a1c'] })
  const next = newPanelReport('hba1c')
  w.replace(next)
  w.step(-1)
  expect(useWorkspace.getState()).toMatchObject({
    base: first,
    draft: { a1c: '5.9' },
    locks: ['a1c'],
  })
  w.step(-1)
  expect(useWorkspace.getState().locks).toEqual([])
  w.step(1)
  expect(useWorkspace.getState().locks).toEqual(['a1c'])
  w.edit({ locks: [] })
  expect(useWorkspace.getState().future).toHaveLength(0)
  for (let i = 0; i < 65; i++) w.edit({ draft: { a1c: String(i) } })
  expect(useWorkspace.getState().past).toHaveLength(50)
  w.open(newPanelReport('cbc'))
  expect(useWorkspace.getState().past).toHaveLength(0)
})
it('calculates signed relative change and absolute magnitude, guards zero, pH and incompatible units', () => {
  const make = (n: number) =>
    panelRows('urine', 'adult', { ...newPanelReport('urine', 'adult').values, rbc: n }).find(
      (r) => r.id === 'rbc',
    )!
  const a = make(4),
    b = make(1)
  expect(results.differenceOf(a, b)).toMatchObject({ absolute: 3, percentage: -75 })
  expect(results.differenceOf(make(0), a)?.percentage).toBeNull()
  expect(results.differenceOf(a, { ...b, unit: 'mg/dL' })).toBeNull()
  expect(results.differenceOf({ ...a, id: 'ph' }, { ...b, id: 'ph' })?.percentage).toBeNull()
})
it('compares named findings and avoids unrelated panels and missing estimates', () => {
  const a = newPanelReport('urine', 'adult', 'within')
  const b = { ...a, values: { ...a.values, protein: '2+' } }
  expect(results.compareReports(a, b).find((r) => r.a.id === 'protein')?.change).toEqual({
    changed: true,
  })
  expect(results.compareReports(a, newPanelReport('cbc'))).toEqual([])
  const c = newPanelReport('lipid', 'fasting', 'within')
  expect(
    results
      .compareReports(c, { ...c, values: { ...c.values, tg: 400 } })
      .find((r) => r.a.id === 'ldl')?.change,
  ).toBeNull()
})
for (const panel of panelIds)
  it(panel + ' simulates spaced complete samples and all four patterns', () => {
    const profile = registry[panel].profiles[0]
    const target = profile.fields.find((f) => !f.options)!
    for (const pattern of ['Ascending', 'Descending', 'Stable', 'Fluctuating'] as const) {
      const s = generation.makeSeries({
        panel,
        profile: profile.id,
        parameter: target.id,
        pattern,
        spacing: 5,
        count: 8,
      })
      expect(s.samples).toHaveLength(8)
      const v = s.samples.map((sample) =>
        Number(panelRows(panel, profile.id, sample).find((r) => r.id === target.id)?.result),
      )
      const d = v.slice(1).map((x, i) => x - v[i])
      if (pattern === 'Ascending') expect(d.every((x) => x >= 0) && v[0] < v[7]).toBe(true)
      if (pattern === 'Descending') expect(d.every((x) => x <= 0) && v[0] > v[7]).toBe(true)
      if (pattern === 'Stable') expect(d.every((x) => x === 0)).toBe(true)
      if (pattern === 'Fluctuating') expect(d.some((x) => x > 0) && d.some((x) => x < 0)).toBe(true)
    }
  })
it('persists a series with derived measurements and isolates corrupt series', () => {
  const cfg = {
    panel: 'cbc',
    profile: 'female',
    parameter: 'mcv',
    pattern: 'Ascending',
    spacing: 7,
    count: 6,
  } as const
  const series = generation.makeSeries(cfg)
  expect(() => generation.makeSeries({ ...cfg, spacing: 0 })).toThrow()
  expect(() => generation.makeSeries({ ...cfg, count: 1000 })).toThrow()
  let raw = JSON.stringify({ ...defaults(), series: [null, series, { ...series, samples: [{}] }] })
  const store = {
    getItem: () => raw,
    setItem: (_: string, v: string) => {
      raw = v
    },
    removeItem: () => {},
  }
  expect(loadLocal(store).series).toEqual([series])
  expect(writeLocal(store, loadLocal(store))).toBe(true)
  expect(JSON.parse(raw).series).toHaveLength(3)
})
