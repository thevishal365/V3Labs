import { it, expect } from 'vitest'
import { rows as cbcRows } from '../src/core/results'
import { generate as cbcGenerate } from '../src/core/generation'
import { registry, panelIds, type PanelId } from '../src/core/panels/registry'
import {
  generatePanel,
  panelRows,
  parseDraft,
  toDraft,
  checkValues,
  type Values,
} from '../src/core/panels/engine'
import { reportSchema, newPanelReport } from '../src/core/report'
import { loadLocal, writeLocal, defaults, storageKey } from '../src/stores/storage'

function example(panel: PanelId, profile = registry[panel].profiles[0].id) {
  const config = registry[panel].profiles.find((p) => p.id === profile)!
  const values = generatePanel(panel, profile, 'within')
  return {
    values,
    config,
    view: (overrides: Values = {}) => panelRows(panel, profile, { ...values, ...overrides }),
    valid: (overrides: Values) => checkValues(panel, profile, { ...values, ...overrides }),
  }
}

it('keeps a Phase 1 CBC when adjacent records or preferences are damaged', () => {
  const legacy = {
    id: 'SYN-1A2B3C4D',
    panel: 'cbc',
    created: '2026-12-21T11:12:13.000Z',
    profile: 'female',
    template: 'Modern',
    values: { hgb: 15, rbc: 5, hct: 45, wbc: 6, plt: 263, rdw: 12.1, mpv: 10.2 },
  }
  const other = newPanelReport('urine', 'adult', 'within', 'Classic')
  let raw = JSON.stringify({
    ...defaults(),
    theme: 'old',
    history: [{ ...legacy, panel: 'retired' }, legacy, other, null],
  })
  const port = {
    getItem: () => raw,
    setItem: (k: string, s: string) => {
      expect(k).toBe(storageKey)
      raw = s
    },
    removeItem: () => {},
  }
  expect(loadLocal(port).history).toEqual([legacy, other])
  expect(writeLocal(port, loadLocal(port))).toBe(true)
  expect(JSON.parse(raw).history).toContainEqual({ ...legacy, panel: 'retired' })
  expect(loadLocal(port).history).toEqual([legacy, other])
  expect(reportSchema.safeParse({ ...other, profile: 'male' }).success).toBe(false)
})

it('computes bilirubin fractions, protein difference and A/G without invalid divisions', () => {
  const { view, valid } = example('lft')
  const input = { totalBili: 1.2, directBili: 0.2, protein: 7.5, albumin: 4.5 }
  expect(view(input).find((r) => r.id === 'indirect')?.result).toBe('1.0')
  expect(view(input).find((r) => r.id === 'globulin')?.result).toBe('3.0')
  expect(view(input).find((r) => r.id === 'ag')?.result).toBe('1.50')
  expect(view({ ...input, albumin: 4 }).find((r) => r.id === 'ag')?.result).toBe('1.14')
  for (const change of [
    { protein: 4.5 },
    { albumin: 8 },
    { directBili: 1.3 },
    { indirect: 1 },
  ] as Values[])
    expect(valid({ ...input, ...change })).not.toEqual({})
})
it('keeps renal units and the selected adult profile without estimating GFR', () => {
  const male = example('kft', 'male'),
    female = example('kft', 'female')
  expect(male.view({ creatinine: 1.2 }).find((r) => r.id === 'creatinine')).toMatchObject({
    result: '1.20',
    unit: 'mg/dL',
    flag: 'In range',
  })
  expect(female.view({ creatinine: 1.2 }).find((r) => r.id === 'creatinine')?.flag).toBe('High')
  expect(male.view().map((r) => r.id)).toEqual(['creatinine', 'bun', 'uric'])
})
it('applies fasting decision limits and suppresses invalid Friedewald estimates', () => {
  const { view, valid } = example('lipid')
  const input = { tc: 190, hdl: 40, tg: 150 }
  const find = (id: string, tg = 150) => view({ ...input, tg }).find((r) => r.id === id)!
  expect(find('ldl')).toMatchObject({ result: '120', flag: 'Outside' })
  expect(find('nonhdl').result).toBe('150')
  expect(find('hdl').flag).toBe('Outside')
  expect(find('tc').flag).toBe('Outside')
  expect(find('tg', 149).flag).toBe('Meets')
  expect(find('tg', 150).flag).toBe('Outside')
  expect(find('ldl', 399).result).toBe('70')
  expect(find('ldl', 400).flag).toBe('Omitted')
  expect(find('nonhdl', 410).result).toBe('150')
  expect(valid({ ...input, hdl: 200 })).not.toEqual({})
  expect(valid({ tc: 90, hdl: 60, tg: 300 })).not.toEqual({})
})
it('distinguishes free thyroid hormones from totals', () => {
  const results = example('thyroid', 'adult').view()
  expect(results.map((r) => r.id)).toEqual(['tsh', 'ft4', 'ft3'])
  for (const r of results.slice(1)) expect(r.name).toMatch(/free/i)
})
it('keeps all three glucose collection contexts distinct', () => {
  expect(
    example('glucose')
      .view()
      .map((r) => r.id),
  ).toEqual(['fasting', 'random', 'post'])
  expect(
    example('glucose')
      .view()
      .every((r) => r.unit === 'mg/dL'),
  ).toBe(true)
})
it('uses the UW HbA1c interval, not a diagnostic label', () => {
  const { view, valid } = example('hba1c')
  expect(view({ a1c: 5.6 })[0]).toMatchObject({ flag: 'In range', range: '4.0–5.6', unit: '%' })
  expect(view({ a1c: 5.7 })[0].flag).toBe('High')
  expect(valid({ a1c: 101 })).not.toEqual({})
})
it('grades urine findings by vocabulary and counts cells by field', () => {
  const { view, valid } = example('urine')
  const rows = view({ protein: 'Trace', nitrite: 'Positive', rbc: 3, sg: 1.005 })
  expect(rows.find((r) => r.id === 'sg')).toMatchObject({ result: '1.005', flag: 'In range' })
  expect(rows.find((r) => r.id === 'protein')?.flag).toBe('Different')
  expect(rows.find((r) => r.id === 'nitrite')?.flag).toBe('Different')
  expect(rows.find((r) => r.id === 'rbc')).toMatchObject({ unit: '/HPF', flag: 'High' })
  for (const change of [
    { nitrite: 0 },
    { protein: '5+' },
    { rbc: 0.1 },
    { ph: 15 },
    { color: 'unknown' },
  ] as Values[])
    expect(valid(change)).not.toEqual({})
})
function repeatable() {
  let state = 17
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}
it('keeps the Phase 1 CBC precision, labels and dependencies in the registry', () => {
  for (const profile of ['male', 'female'] as const) {
    const input = cbcGenerate(profile, 'random', repeatable())
    const prior = cbcRows(input, profile).map(({ id, result, range, flag, unit }) => ({
      id,
      result,
      range,
      flag,
      unit,
    }))
    expect(panelRows('cbc', profile, input)).toMatchObject(prior)
  }
})
it('prints source-specific intervals, sample contexts and units', () => {
  const expected: Record<string, string[]> = {
    'lft.male': [
      '0.0–1.2 mg/dL',
      '0.0–0.3 mg/dL',
      '0.3–1.0 mg/dL',
      '8–48 U/L',
      '7–55 U/L',
      '45–115 U/L',
      '6.3–7.9 g/dL',
      '3.5–5.0 g/dL',
      '1.8–3.5 g/dL',
      '1.00–2.70',
    ],
    'lft.female': [
      '0.0–1.2 mg/dL',
      '0.0–0.3 mg/dL',
      '0.3–1.0 mg/dL',
      '8–43 U/L',
      '7–45 U/L',
      '37–98 U/L',
      '6.3–7.9 g/dL',
      '3.5–5.0 g/dL',
      '1.8–3.5 g/dL',
      '1.00–2.70',
    ],
    'kft.male': ['0.74–1.35 mg/dL', '8–24 mg/dL', '3.7–8.0 mg/dL'],
    'kft.female': ['0.59–1.04 mg/dL', '6–21 mg/dL', '2.7–6.1 mg/dL'],
    'thyroid.adult': ['0.30–4.20 mIU/L', '0.9–1.7 ng/dL', '2.0–4.4 pg/mL'],
    'lipid.fasting': ['< 190 mg/dL', '< 150 mg/dL', '> 40 mg/dL', '< 115 mg/dL', '< 145 mg/dL'],
    'glucose.adult': ['70–99 mg/dL', '65–139 mg/dL', '70–139 mg/dL'],
    'hba1c.adult': ['4.0–5.6 %'],
    'urine.adult': [
      'Yellow',
      'Clear',
      '1.005–1.030',
      '5.0–7.5',
      'Negative',
      'Negative',
      'Negative',
      'Negative',
      'Negative',
      '0.2–1.0 mg/dL',
      'Negative',
      'Negative',
      '0–2 /HPF',
      '0–5 /HPF',
      '0–5 /HPF',
      'None',
    ],
  }
  for (const panel of panelIds.filter((k) => k !== 'cbc'))
    for (const profile of registry[panel].profiles) {
      const actual = example(panel, profile.id)
        .view()
        .map((r) => (r.range + ' ' + r.unit).trim())
      const key = panel + '.' + profile.id.replace('-v2', '')
      const extra: Record<string, string[]> = {
        'lft.male': ['8–61 U/L', '—'],
        'lft.female': ['5–36 U/L', '—'],
        'kft.male': [
          '— mg/dL',
          '— mL/min/1.73 m²',
          '135–145 mmol/L',
          '3.6–5.2 mmol/L',
          '98–107 mmol/L',
        ],
        'thyroid.adult': ['80–200 ng/dL', '4.5–11.7 µg/dL'],
        'lipid.fasting': ['—', '—'],
        'urine.adult': ['0–2 /LPF', 'None', 'None'],
      }
      extra['kft.female'] = extra['kft.male']
      expect(actual).toEqual([...expected[key], ...(profile.id.endsWith('-v2') ? extra[key] : [])])
    }
})
it('uses the same 110 mg/dL differently across specimen contexts', () => {
  expect(
    example('glucose')
      .view({ fasting: 110, random: 110, post: 110 })
      .map((r) => r.flag),
  ).toEqual(['High', 'In range', 'In range'])
})
it('keeps estimates unavailable across the entire exclusion range', () => {
  const lipid = example('lipid')
  for (const tg of [400, 401, 9999]) {
    const r = lipid.view({ tc: 200, tg, hdl: 40 })
    expect(r.find((row) => row.id === 'ldl')).toMatchObject({ flag: 'Omitted', result: '—' })
    expect(r.find((row) => row.id === 'nonhdl')).toMatchObject({ result: '160' })
  }
})
for (const panel of panelIds) {
  it(
    panel + ' rejects missing values, extra fields, wrong units, precision and invalid input types',
    () => {
      const { config, values, valid } = example(panel)
      const draft = toDraft(panel, config.id, values)
      expect(parseDraft(panel, config.id, draft).values).toEqual(values)
      expect(valid({ extra: 0 })).not.toEqual({})
      for (const field of config.fields.filter((f) => !f.calc)) {
        const id = field.id
        const partial = { ...values }
        delete partial[id]
        expect(checkValues(panel, config.id, partial)).not.toEqual({})
        for (const raw of ['', 'NaN', '-1', '1e3', '0.000001', '12 g/dL'])
          expect(parseDraft(panel, config.id, { ...draft, [id]: raw }).values).toBeNull()
        expect(parseDraft(panel, config.id, draft, { [id]: 'wrong' }).values).toBeNull()
        expect(valid({ [id]: field.options ? 1 : '9' })).not.toEqual({})
      }
    },
  )
  it(panel + ' generates 2,000 checked reports across modes and profiles', () => {
    const profiles = registry[panel].profiles
    const rng = repeatable()
    for (const p of profiles)
      expect(generatePanel(panel, p.id, 'random', repeatable())).toEqual(
        generatePanel(panel, p.id, 'random', repeatable()),
      )
    for (let i = 0; i < 2000; i++) {
      const mode = i % 2 ? 'within' : 'random'
      const p = profiles[Math.floor(i / 2) % profiles.length]
      const values = generatePanel(panel, p.id, mode, rng)
      const rows = panelRows(panel, p.id, values)
      if (
        rows.length !== p.fields.length ||
        rows.some((r) => !r.result || /NaN|Infinity/.test(r.result))
      )
        throw Error('Incomplete ' + panel)
      if (
        mode === 'within' &&
        rows.some((r) => ['High', 'Low', 'Outside', 'Different', 'Omitted'].includes(r.flag))
      )
        throw Error('Comparison failed ' + panel)
      for (const f of p.fields)
        if (f.options && !f.options.includes(String(values[f.id]))) throw Error('Unknown finding')
    }
  })
}
