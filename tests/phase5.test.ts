import { it, expect } from 'vitest'
import { panelIds, registry } from '../src/core/panels/registry'
import { panelRows, checkValues, generatePanel, type Values } from '../src/core/panels/engine'
import { newPanelReport, reportSchema, templates } from '../src/core/report'
import { compareReports } from '../src/core/comparison'
import { seeded } from '../src/core/seed'
import { worksheet } from '../src/features/templates/content'
import { makeSeries, seriesSchema } from '../src/core/trends'
import { defaults, loadLocal } from '../src/stores/storage'

it('expands eight current profiles and adds the letterhead', () => {
  expect(panelIds.map((id) => registry[id].profiles[0].fields.length)).toEqual([
    23, 12, 8, 7, 5, 3, 1, 19,
  ])
  expect(templates).toContain('Laboratory Letterhead')
})
const diff = { neut: 55, lymph: 32, eos: 4, mono: 8, baso: 1 }
function example(
  panel: (typeof panelIds)[number],
  overrides: Values = {},
  profile = registry[panel].profiles[0].id,
) {
  const values = { ...generatePanel(panel, profile, 'within', seeded('lesson')), ...overrides }
  const rows = panelRows(panel, profile, values)
  return {
    values,
    rows,
    find: (id: string) => rows.find((r) => r.id === id),
    invalid: (patch: Values) => checkValues(panel, profile, { ...values, ...patch }),
  }
}
it('calculates the five absolute counts and platelet volume fraction', () => {
  const { rows, find, invalid } = example('cbc', {
    ...diff,
    wbc: 6.5,
    plt: 250,
    mpv: 10.2,
    rdwSd: 43,
    plcr: 20,
  })
  expect(rows.slice(15, 20).map((r) => r.result)).toEqual(['3.58', '2.08', '0.26', '0.52', '0.07'])
  expect(find('pct')).toMatchObject({ unit: '%', result: '0.26' })
  expect(find('rdwSd')?.calc).toBeUndefined()
  expect(find('plcr')?.calc).toBeUndefined()
  for (const v of [
    { neut: 54 },
    { baso: 2 },
    { mono: 8.1 },
    { plcr: 101 },
    { plt: 9999, mpv: 9999 },
    { anc: 5 },
  ] as Values[])
    expect(invalid(v)).not.toEqual({})
})
it('honours fixed proportions, fills the remainder and reports impossible locks', () => {
  const profile = registry.cbc.profiles[0].id
  for (const mode of ['random', 'within'] as const) {
    const fixed = { neut: 55, lymph: 32, eos: 4, mono: 8 }
    expect(generatePanel('cbc', profile, mode, seeded('sum'), fixed)).toMatchObject(diff)
    expect(() =>
      generatePanel('cbc', profile, mode, seeded('bad'), { neut: 80, lymph: 30 }),
    ).toThrow(/100/)
  }
  expect(generatePanel('cbc', profile, 'random', seeded('zero'), { mono: 100 })).toMatchObject({
    mono: 100,
    neut: 0,
    baso: 0,
  })
})
it('keeps unavailable LDL out of downstream ratios and uses unrounded dependencies', () => {
  const { find, invalid } = example('lipid', { tc: 190, tg: 153, hdl: 40 })
  expect(find('tcHdl')).toMatchObject({ result: '4.75', flag: 'Unrated' })
  expect(find('ldlHdl')?.result).toBe('2.99')
  expect(invalid({ hdl: 0 })).not.toEqual({})
  expect(example('lipid', { tg: 400 }).find('ldlHdl')?.flag).toBe('Omitted')
  const liver = example('lft', { ast: 50, alt: 40 })
  expect(liver.find('astAlt')).toMatchObject({ result: '1.25', flag: 'Unrated' })
  expect(liver.invalid({ alt: 0 })).not.toEqual({})
})
it('uses CKD-EPI 2021 branches at fictional age 40 and converts whole urea once', () => {
  for (const [profile, cr, expected] of [
    ['male-v2', 1, 98],
    ['female-v2', 1, 73],
    ['male-v2', 0.6, 125],
    ['female-v2', 0.5, 122],
  ] as const) {
    const { find, invalid } = example('kft', { creatinine: cr, bun: 20 }, profile)
    expect(find('urea')?.result).toBe('42.8')
    expect(find('egfr')).toMatchObject({
      result: String(expected),
      flag: 'Unrated',
      unit: 'mL/min/1.73 m²',
    })
    expect(invalid({ creatinine: 0 })).not.toEqual({})
  }
})
it('keeps total hormone units and low power counts separate', () => {
  expect(
    example('thyroid')
      .rows.slice(3)
      .map((r) => r.unit),
  ).toEqual(['ng/dL', 'µg/dL'])
  const urine = example('urine', { hyaline: 3, yeast: 'Present' })
  expect(urine.find('hyaline')).toMatchObject({ flag: 'High', unit: '/LPF' })
  expect(urine.find('yeast')?.flag).toBe('Different')
  expect(urine.invalid({ hyaline: 0.5 })).not.toEqual({})
})
it('opens original seeded reports and series without creating differential data', () => {
  const legacy = {
    ...newPanelReport('cbc', 'male', 'random', 'Modern', 'old', { wbc: 7 }),
    generatorVersion: '3.0',
  }
  const series = makeSeries({
    panel: 'cbc',
    profile: 'male',
    parameter: 'wbc',
    count: 3,
    spacing: 1,
    pattern: 'Stable',
  })
  const current = newPanelReport('cbc')
  const data = { ...defaults(), history: [legacy, current], series: [series] }
  expect(loadLocal({ getItem: () => JSON.stringify(data), setItem() {}, removeItem() {} })).toEqual(
    data,
  )
  expect(worksheet(legacy).rows).toHaveLength(10)
  expect(compareReports(current, legacy)).toHaveLength(10)
  expect(compareReports(legacy, current)).toHaveLength(10)
  expect(reportSchema.safeParse({ ...legacy, profile: current.profile }).success).toBe(false)
  expect(seriesSchema.safeParse({ ...series, profile: current.profile }).success).toBe(false)
})

it('checks the differential and analyzer comparison columns independently', () => {
  for (const profile of ['male-v2', 'female-v2']) {
    const female = profile === 'female-v2'
    expect(
      example('cbc', {}, profile)
        .rows.slice(10)
        .map((r) => r.range),
    ).toEqual([
      '36–71',
      '20–50',
      '0–6',
      '6–13',
      '0–1',
      '1.50–7.20',
      '1.20–4.00',
      '0.00–0.50',
      '0.10–1.10',
      '0.00–0.20',
      '35.1–46.3',
      female ? '0.18–0.37' : '0.16–0.35',
      female ? '17.8–47.8' : '17.6–47.0',
    ])
  }
})
it('keeps fasting, random, meal and HbA1c validation specific to their units', () => {
  const glucose = example('glucose')
  expect(glucose.invalid({ fasting: 0 }).fasting).toContain('mg/dL')
  expect(glucose.invalid({ post: 7.5 })).toHaveProperty('post')
  expect(glucose.invalid({ random: 0 })).toHaveProperty('random')
  expect(example('hba1c').invalid({ a1c: 100.1 }).a1c).toContain('%')
  expect(example('hba1c', { a1c: 6.5 }).rows[0].flag).toBe('High')
})
it('identifies the fixed inputs when a guided differential is impossible', () => {
  expect(() =>
    generatePanel('cbc', 'male-v2', 'within', seeded('conflict'), { wbc: 10, lymph: 50 }),
  ).toThrow(/WBC.*Lymphocytes/i)
})
for (const panel of panelIds) {
  it(panel + ' keeps every editable lock and recalculates trends for all numeric rows', () => {
    const p = registry[panel].profiles[0]
    const sample = generatePanel(panel, p.id, 'within', seeded('reference'))
    for (const f of p.fields) {
      if (!f.calc) {
        const locked = { [f.id]: sample[f.id] }
        const draw = () => generatePanel(panel, p.id, 'within', seeded('fixed'), locked)
        expect(draw()).toMatchObject(locked)
        expect(draw()).toEqual(draw())
      }
      if (f.options) continue
      const series = makeSeries({
        panel,
        profile: p.id,
        parameter: f.id,
        count: 3,
        spacing: 3,
        pattern: 'Ascending',
      })
      const values = series.samples.map((v) =>
        Number(panelRows(panel, p.id, v).find((row) => row.id === f.id)!.result),
      )
      expect(values.every(Number.isFinite)).toBe(true)
      expect(values[0]).toBeLessThan(values[2])
    }
  })
}
