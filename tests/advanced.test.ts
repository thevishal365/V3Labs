import { indicator } from '../src/core/indicator'
import { expect, it } from 'vitest'
import { newPanelReport, reportSchema, templates } from '../src/core/report'
import { registry, panelIds } from '../src/core/panels/registry'
import { panelRows } from '../src/core/panels/engine'
import { defaults, loadLocal, writeLocal } from '../src/stores/storage'

it('offers all seven worksheet layouts', () =>
  expect(templates).toEqual([
    'Classic',
    'Modern',
    'Minimal',
    'Visual',
    'Learning',
    'Exam',
    'Laboratory Letterhead',
  ]))
for (const id of panelIds) {
  it(id + ' repeats inputs across layouts and honors the lock snapshot', () => {
    for (const profile of registry[id].profiles) {
      const a = newPanelReport(id, profile.id, 'random', 'Visual', 'abc-123')
      const b = newPanelReport(id, profile.id, 'random', 'Modern', 'abc-123')
      expect(a.seed).toBe('abc-123')
      expect(a.generatorVersion).toBe('5.0')
      expect(a.values).toEqual(b.values)
      expect(a.id).not.toBe(b.id)
      const field = profile.fields.find((f) => !f.calc)!
      const fixed = { [field.id]: a.values[field.id] }
      const c = newPanelReport(id, profile.id, 'random', 'Minimal', 'again', fixed)
      expect(c.values[field.id]).toEqual(fixed[field.id])
      expect(c.locks).toEqual([field.id])
      expect(c.generatedWith).toEqual(fixed)
      expect(c.values).toEqual(
        newPanelReport(id, profile.id, 'random', 'Learning', 'again', fixed).values,
      )
    }
  })
}
it('recalculates locked operands and rejects impossible constraints', () => {
  const r = newPanelReport('lft', 'male', 'within', 'Classic', 'lab', {
    protein: 7.5,
    albumin: 4.5,
  })
  expect(panelRows(r.panel, r.profile, r.values).find((f) => f.id === 'ag')?.result).toBe('1.50')
  expect(() =>
    newPanelReport('lft', 'male', 'within', 'Classic', 'lab', { protein: 4, albumin: 5 }),
  ).toThrow(/lock/i)
  expect(() => newPanelReport('cbc', 'male', 'within', 'Modern', 'lab', { hgb: 1 })).toThrow(
    /lock/i,
  )
  expect(() => newPanelReport('cbc', 'male', 'random', 'Modern', 'lab', { mcv: 10 })).toThrow(
    /lock/i,
  )
  expect(() =>
    newPanelReport('urine', 'adult', 'within', 'Modern', 'lab', { protein: '2+' }),
  ).toThrow(/lock/i)
  expect(() => newPanelReport('glucose', 'adult', 'random', 'Classic', ' ')).toThrow()
})
it('stores metadata, validates editable locks, preserves pre-seed reports and preferences', () => {
  const old = {
    id: 'SYN-12345678',
    created: '2026-12-20T00:00:00.000Z',
    panel: 'hba1c',
    profile: 'adult',
    template: 'Classic',
    values: { a1c: 5.1 },
  }
  const r = newPanelReport('urine', 'adult', 'random', 'Exam', 'case7', { protein: 'Trace' })
  let raw = JSON.stringify({ theme: 'dark', template: 'Classic', collapsed: true, history: [old] })
  const store = {
    getItem: () => raw,
    setItem: (_: string, x: string) => {
      raw = x
    },
    removeItem: () => {},
  }
  const data = loadLocal(store)
  expect(data).toEqual({
    ...defaults(),
    theme: 'dark',
    template: 'Classic',
    collapsed: true,
    history: [old],
  })
  expect(writeLocal(store, { ...data, history: [r, ...data.history] })).toBe(true)
  expect(loadLocal(store).history).toEqual([r, old])
  expect(reportSchema.safeParse({ ...r, locks: ['fake'] }).success).toBe(false)
  expect(reportSchema.safeParse({ ...r, generatedWith: { protein: 'bad' } }).success).toBe(false)
})
it('keeps reports accessible when the stored series list is unreadable', () => {
  const r = newPanelReport('lft')
  const raw = JSON.stringify({ ...defaults(), history: [r], series: 'other schema' })
  const store = {
    getItem: () => raw,
    setItem: () => {
      throw Error('must not overwrite')
    },
    removeItem: () => {},
  }
  expect(loadLocal(store).history).toEqual([r])
  expect(writeLocal(store, defaults())).toBe(false)
})

it('keeps track positions and comparisons distinct for limits, omissions and text', () => {
  const raw = newPanelReport('lipid', 'fasting', 'within')
  const [tc, tg, hdl, ldl] = panelRows('lipid', 'fasting', {
    ...raw.values,
    tc: 190,
    tg: 400,
    hdl: 50,
  })
  expect(indicator(tc).track).toEqual({ start: 0, width: 50, position: 50 })
  expect(tc.flag).toBe('Outside')
  expect(indicator(tg).track?.position).toBe(98)
  expect(indicator(hdl).track?.start).toBe(50)
  expect(indicator(ldl).track).toBeNull()
  expect(indicator({ ...tc, ref: { kind: 'none' } }).track).toBeNull()
  const sample = newPanelReport('urine', 'adult', 'within')
  expect(indicator(panelRows('urine', 'adult', sample.values)[0]).track).toBeNull()
  const at = (a1c: number) => indicator(panelRows('hba1c', 'adult', { a1c })[0]).track!.position
  expect(at(4)).toBe(25)
  expect(at(5.6)).toBe(75)
  expect(at(7)).toBeGreaterThan(75)
  expect(at(3)).toBeLessThan(25)
})
it('allows guided generation with locked input snapshots in every profile', () => {
  for (const panel of panelIds)
    for (const profile of registry[panel].profiles) {
      const a = newPanelReport(panel, profile.id, 'within', 'Modern', 'lesson')
      const only = profile.fields.find((f) => !f.calc)!.id
      const b = newPanelReport(panel, profile.id, 'within', 'Visual', 'retake', {
        [only]: a.values[only],
      })
      expect(b.values[only]).toBe(a.values[only])
      expect(
        panelRows(panel, profile.id, b.values).every((r) =>
          ['Meets', 'Expected', 'In range', 'Unrated'].includes(r.flag),
        ),
      ).toBe(true)
    }
})
