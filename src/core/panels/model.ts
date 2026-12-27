import type { Interval } from '../profiles'
export type Values = Record<string, number | string>
export type Source = { title: string; url: string; topic: string }
export type Comparison =
  | { kind: 'interval'; bounds: Interval }
  | { kind: 'limit'; operator: '<' | '>' | '<=' | '>='; threshold: number; decision: boolean }
  | { kind: 'expected'; value: string }
  | { kind: 'none' }
export type Calculation = {
  formula: string
  dependencies: string[]
  run: (...values: number[]) => number | null
}
export type Field = {
  group?: string
  id: string
  abbr: string
  name: string
  unit: string
  precision: number
  kind: 'numeric' | 'categorical' | 'qualitative' | 'semi-quantitative' | 'microscopy'
  ref: Comparison
  description: string
  source: Source
  options?: readonly string[]
  calc?: Calculation
  min?: number
  max?: number
  simulation?: Interval
}
export type ReferenceProfile = {
  id: string
  name: string
  fields: Field[]
  basic?: boolean
  note?: string
}
export const categories = [
  'Hematology',
  'Clinical biochemistry',
  'Endocrinology',
  'Clinical pathology',
] as const
export type Panel = {
  title: string
  specimen?: string
  short: string
  category: (typeof categories)[number]
  profiles: ReferenceProfile[]
  note: string
  sources: Source[]
  review: string
  modeLabel?: string
  validate?: (input: Values) => Record<string, string>
}
export const review = 'Source checked · independent clinical and educational review pending'
export function source(title: string, topic: string, url: string): Source {
  return { title, topic, url }
}
export function measure(
  id: string,
  abbr: string,
  name: string,
  unit: string,
  precision: number,
  reference: Interval | Comparison,
  description: string,
  source: Source,
  extras: Partial<Pick<Field, 'calc' | 'min' | 'max' | 'simulation' | 'kind'>> = {},
): Field {
  const ref: Comparison = 'kind' in reference ? reference : { kind: 'interval', bounds: reference }
  return { id, abbr, name, unit, precision, description, source, kind: 'numeric', ref, ...extras }
}
export function limit(
  operator: '<' | '>' | '<=' | '>=',
  threshold: number,
  decision = false,
): Comparison {
  return { kind: 'limit', operator, threshold, decision }
}
export function derived(
  formula: string,
  dependencies: string[],
  run: Calculation['run'],
): Calculation {
  return { formula, dependencies, run }
}
export const none: Comparison = { kind: 'none' }
export function difference(a: number, b: number) {
  return (Math.round(a * 1000) - Math.round(b * 1000)) / 1000
}
export function formatRef(f: Field) {
  const { ref } = f
  switch (ref.kind) {
    case 'interval':
      return ref.bounds.map((n) => n.toFixed(f.precision)).join('–')
    case 'expected':
      return ref.value
    case 'limit':
      return ref.operator + ' ' + ref.threshold.toFixed(f.precision)
    case 'none':
      return '—'
  }
}
