import { it, expect, describe } from 'vitest'
import { calculate } from '../src/core/calculations'
import { classify, rows, explain } from '../src/core/results'
import { profiles } from '../src/core/profiles'
import { parseField, inputsSchema, editValues, validateDraft } from '../src/core/validation'
import { generate } from '../src/core/generation'

const base = { hgb: 15, rbc: 5, hct: 45, wbc: 6, plt: 263, rdw: 12.1, mpv: 10.2 }

// Independent transcription of the ten LAB294 adult entries. Check the actual
// rendered row data, so a unit error or a swapped profile fails the suite.
it('prints the Iowa adult intervals in the correct units and columns', () => {
  const female = rows(base, 'female')
  const male = rows(base, 'male')
  expect(female.map((r, i) => [r.abbr, r.unit, r.range, male[i].range])).toEqual([
    ['HGB', 'g/dL', '11.9–15.5', '13.2–17.7'],
    ['RBC', 'M/µL', '4.00–5.20', '4.50–6.20'],
    ['WBC', 'K/µL', '3.7–10.5', '3.7–10.5'],
    ['PLT', 'K/µL', '150–400', '150–400'],
    ['HCT', '%', '35.0–47.0', '40.0–52.0'],
    ['MCV', 'fL', '82.0–99.0', '82.0–99.0'],
    ['MCH', 'pg', '25.0–35.0', '25.0–35.0'],
    ['MCHC', 'g/dL', '32.0–36.0', '32.0–36.0'],
    ['RDW-CV', '%', '9.0–14.5', '9.0–14.5'],
    ['MPV', 'fL', '9.4–12.3', '9.4–12.3'],
  ])
})

describe('red cell calculations', () => {
  it('recomputes all affected indices when any operand changes', () => {
    expect(calculate(base)).toEqual({ mcv: 90, mch: 30, mchc: 33.3 })
    expect(calculate({ ...base, hgb: 14 })).toEqual({ mcv: 90, mch: 28, mchc: 31.1 })
    expect(calculate({ ...base, hct: 40 })).toEqual({ mcv: 80, mch: 30, mchc: 37.5 })
    expect(calculate({ ...base, rbc: 4 })).toEqual({ mcv: 112.5, mch: 37.5, mchc: 33.3 })
  })
  it('rounds a decimal tie up before comparing with a boundary', () => {
    expect(calculate({ ...base, hgb: 14.3, rbc: 4 }).mch).toBe(35.8)
    expect(
      rows({ ...base, hgb: 14.4, hct: 45 }, 'female').find((r) => r.id === 'mchc'),
    ).toMatchObject({ result: '32.0', flag: 'In range' })
  })
  it('never divides by zero', () => {
    for (const key of ['rbc', 'hct']) expect(() => calculate({ ...base, [key]: 0 })).toThrow()
  })
})
it('uses inclusive endpoints for every interval in both profiles', () => {
  for (const p of Object.values(profiles))
    for (const range of Object.values(p.intervals)) {
      const [low, high] = range
      expect(classify(low, range)).toBe('In range')
      expect(classify(high, range)).toBe('In range')
      expect(classify(low - 0.01, range)).toBe('Low')
      expect(classify(high + 0.01, range)).toBe('High')
    }
  expect(() => classify(NaN, [1, 2])).toThrow()
})
it('uses distinct adult references and deterministic, non-diagnostic explanations', () => {
  const data = { ...base, hgb: 12.2 }
  const result = rows(data, 'male').find((r) => r.id === 'hgb')!
  expect(result).toMatchObject({ result: '12.2', range: '13.2–17.7', unit: 'g/dL', flag: 'Low' })
  expect(rows(data, 'female').find((r) => r.id === 'hgb')?.flag).toBe('In range')
  expect(explain(result)).toContain('below')
  expect(explain(result)).toContain('13.2–17.7')
})
it.each([
  '',
  ' ',
  'NaN',
  'Infinity',
  '-3',
  '0',
  '121.102',
  '1e2',
  '12 mg',
  '0xF',
  '1,4',
  '123456789123456',
])('rejects invalid HGB input %j', (value) => {
  expect(parseField('hgb', value, 'g/dL').success).toBe(false)
})
it('rejects mismatched units, missing data, fractional platelets, invalid percentages and supplied dependent results', () => {
  expect(parseField('hgb', '14', 'g/L').success).toBe(false)
  expect(parseField('hgb', '14.0', 'g/dL').success).toBe(true)
  for (const change of [
    { hct: 101 },
    { plt: 90.1 },
    { rbc: undefined },
    { hgb: Infinity },
    { hgb: 0 },
    { mcv: 70 },
    { hgb: 12.02 },
    { hct: 0.1, hgb: 90 },
  ]) {
    expect(inputsSchema.safeParse({ ...base, ...change }).success).toBe(false)
  }
})
it('checks decimal places before conversion and clears results for an invalid draft', () => {
  const draft = editValues(base)
  expect(validateDraft({ ...draft, rbc: '5.0000000000000001' }).values).toBeNull()
  expect(validateDraft({ ...draft, plt: '25.0' }).errors.plt).toBeTruthy()
  expect(validateDraft({ ...draft, hct: '0' }).values).toBeNull()
  expect(validateDraft({ ...draft, hct: '40' }).values).toMatchObject({ hct: 40 })
})
it('uses the displayed result when the unrounded MCHC falls just below the interval', () => {
  const values = rows({ ...base, hgb: 14.8, hct: 46.3 }, 'male')
  expect(values.find((row) => row.id === 'mchc')).toMatchObject({
    result: '32.0',
    flag: 'In range',
  })
})
for (const profile of ['male', 'female'] as const)
  for (const mode of ['random', 'within'] as const) {
    it('generates 2,500 consistent ' + profile + ' ' + mode + ' worksheets', () => {
      let flagged = 0
      const variants = new Set<number>()
      for (let i = 0; i < 2500; i++) {
        const input = generate(profile, mode)
        const values = rows(input, profile)
        variants.add(input.wbc)
        if (values.length !== 10 || !inputsSchema.safeParse(input).success)
          throw Error('Incomplete sample')
        if (values.some((r) => r.flag !== 'In range')) flagged++
        const calculated = calculate(input)
        const raw = [
          (10 * input.hct) / input.rbc,
          (10 * input.hgb) / input.rbc,
          (100 * input.hgb) / input.hct,
        ]
        for (const [idx, n] of [calculated.mcv, calculated.mch, calculated.mchc].entries()) {
          if (!Number.isFinite(n) || Math.abs(n - raw[idx]) > 0.05000001)
            throw Error('Rounding mismatch')
        }
      }
      expect(variants.size).toBeGreaterThan(10)
      if (mode === 'within') expect(flagged).toBe(0)
      else expect(flagged).toBeGreaterThan(0)
    })
  }
