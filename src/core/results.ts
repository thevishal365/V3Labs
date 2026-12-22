import { calculate } from './calculations'
import { parameters, type Inputs } from './parameters'
import { profiles, type Interval, type Profile } from './profiles'
import { inputsSchema } from './validation'

export function classify(value: number, [min, max]: Interval) {
  if (![value, min, max].every(Number.isFinite) || min > max)
    throw new RangeError('Invalid result or interval')
  if (value < min) return 'Low'
  if (value > max) return 'High'
  return 'In range'
}

export function rows(input: Inputs, profile: Profile) {
  const values = inputsSchema.parse(input)
  const all = { ...values, ...calculate(values) }
  return Object.values(parameters).map((p) => {
    const interval = profiles[profile].intervals[p.id]
    const value = all[p.id]
    return {
      ...p,
      value,
      interval,
      flag: classify(value, interval),
      result: value.toFixed(p.precision),
      range: interval.map((n) => n.toFixed(p.precision)).join('–'),
    }
  })
}
export type Row = ReturnType<typeof rows>[number]
export function explain(row: Row) {
  const relation = { 'In range': 'within', High: 'above', Low: 'below' }[row.flag]
  return (
    row.description +
    ' This result is ' +
    relation +
    ' the illustrative interval of ' +
    row.range +
    ' ' +
    row.unit +
    '.'
  )
}
