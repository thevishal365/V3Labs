import { generate, type Mode } from '../generation'
import { classify } from '../results'
import { inputIds } from '../parameters'
import { differentialIds, allocateDifferential } from './differential'
import { inputsSchema } from '../validation'
import { formatRef, type Field, type Values } from './model'
import { getProfile, registry, type PanelId } from './registry'

export type { Values }
export type Draft = Record<string, string>
type Errors = Record<string, string>

export function checkValues(panel: PanelId, profile: string, values: Values): Errors {
  const config = registry[panel].profiles.find((p) => p.id === profile)
  if (!config) return { profile: 'Unknown profile.' }
  const fields = config.fields.filter((f) => !f.calc)
  const errors: Errors = {}
  if (Object.keys(values).some((k) => !fields.some((f) => f.id === k)))
    errors.input = 'Unknown or calculated input.'
  for (const f of fields) {
    const n = values[f.id]
    if (f.options) {
      if (typeof n !== 'string' || !f.options.includes(n)) errors[f.id] = 'Choose a listed finding.'
    } else if (typeof n !== 'number' || !Number.isFinite(n)) errors[f.id] = 'Enter a number.'
    else if (n < (f.min ?? 10 ** -f.precision) || n > (f.max ?? 9999))
      errors[f.id] =
        'Enter a value from ' +
        (f.min ?? 10 ** -f.precision) +
        ' to ' +
        (f.max ?? 9999) +
        (f.unit ? ' ' + f.unit : '') +
        '.'
    else if (Number(n.toFixed(f.precision)) !== n) errors[f.id] = 'Check decimal precision.'
  }
  if (Object.keys(errors).length) return errors
  if (
    panel === 'cbc' &&
    !inputsSchema.safeParse(Object.fromEntries(inputIds.map((id) => [id, values[id]]))).success
  )
    return { hct: 'Check RBC, HCT and HGB. An index is outside the worksheet format.' }
  return registry[panel].validate?.(values) ?? {}
}
export function toDraft(panel: PanelId, profile: string, values: Values): Draft {
  return Object.fromEntries(
    getProfile(panel, profile)
      .fields.filter((f) => !f.calc)
      .map((f) => {
        const n = values[f.id]
        return [f.id, typeof n === 'number' ? n.toFixed(f.precision) : n]
      }),
  )
}
export function parseDraft(panel: PanelId, profile: string, draft: Draft, units: Draft = {}) {
  const errors: Errors = {}
  const values: Values = {}
  const fields = getProfile(panel, profile).fields.filter((f) => !f.calc)
  if (Object.keys(draft).some((id) => !fields.some((f) => f.id === id)))
    errors.input = 'Unknown or calculated field.'
  for (const f of fields) {
    const raw = draft[f.id]
    if (f.id in units && units[f.id] !== f.unit) errors[f.id] = 'Incorrect measurement unit.'
    else if (f.options) values[f.id] = raw
    else if (typeof raw !== 'string' || !/^\d+(?:\.\d+)?$/.test(raw))
      errors[f.id] = 'Enter a number.'
    else if ((raw.split('.')[1]?.length ?? 0) > f.precision)
      errors[f.id] = f.precision
        ? 'Use at most ' + f.precision + ' decimal place' + (f.precision === 1 ? '' : 's') + '.'
        : 'Use a whole number.'
    else values[f.id] = Number(raw)
  }
  if (!Object.keys(errors).length) Object.assign(errors, checkValues(panel, profile, values))
  return { errors, values: Object.keys(errors).length ? null : values }
}

function flagFor(field: Field, value: number | string | null) {
  const ref = field.ref
  if (value === null) return 'Omitted'
  if (ref.kind === 'none') return 'Unrated'
  if (ref.kind === 'expected') return value === ref.value ? 'Expected' : 'Different'
  if (typeof value !== 'number') throw new Error('Numeric comparison requires a number.')
  if (ref.kind === 'interval') return classify(value, ref.bounds)
  const t = ref.threshold
  const meets = { '<': value < t, '<=': value <= t, '>': value > t, '>=': value >= t }[ref.operator]
  if (ref.decision) return meets ? 'Meets' : 'Outside'
  return meets ? 'In range' : ref.operator.startsWith('<') ? 'High' : 'Low'
}

export function panelRows(panel: PanelId, profile: string, values: Values) {
  const errors = checkValues(panel, profile, values)
  if (Object.keys(errors).length) throw new RangeError(Object.values(errors)[0])
  const operands: Record<string, number | string | null> = { ...values }
  return getProfile(panel, profile).fields.map((f) => {
    let value: number | string | null = operands[f.id]
    if (f.calc) {
      const args = f.calc.dependencies.map((id) => {
        const v = operands[id]
        if (v === null) return null
        if (typeof v !== 'number') throw new TypeError('Missing operand ' + id)
        return v
      })
      const raw = args.every((arg) => arg !== null) ? f.calc.run(...args) : null
      operands[f.id] = raw
      if (raw === null) value = null
      else {
        if (!Number.isFinite(raw) || raw < 0) throw new RangeError('Invalid calculation')
        const scale = 10 ** f.precision
        value = Math.round((raw + Number.EPSILON * Math.max(1, raw)) * scale) / scale
      }
    }
    const result = typeof value === 'number' ? value.toFixed(f.precision) : (value ?? '—')
    return { ...f, result, range: formatRef(f), flag: flagFor(f, value), formula: f.calc?.formula }
  })
}
export type PanelRow = ReturnType<typeof panelRows>[number]
export function explainResult(row: PanelRow) {
  const comparison = {
    'In range': 'within the illustrative interval',
    High: 'above the illustrative interval',
    Low: 'below the illustrative interval',
    Expected: 'the expected finding',
    Different: 'different from the expected finding',
    Meets: 'on the unflagged side of the decision limit',
    Outside: 'outside the unflagged side of the decision limit',
    Omitted: 'unavailable',
    Unrated: 'unrated',
  }[row.flag]
  if (row.flag === 'Omitted' || row.flag === 'Unrated') return row.description
  return (
    row.description +
    ' This result is ' +
    comparison +
    ' (' +
    row.range +
    (row.unit ? ' ' + row.unit : '') +
    ').'
  )
}

function sample(f: Field, mode: Mode, rng: () => number) {
  if (f.options)
    return mode === 'within' || rng() < 0.75
      ? f.options[0]
      : f.options[1 + Math.floor(rng() * (f.options.length - 1))]
  const bounds = f.simulation ?? (f.ref.kind === 'interval' ? f.ref.bounds : undefined)
  if (!bounds) throw new Error('Missing simulation window for ' + f.id)
  const scale = 10 ** f.precision
  let [low, high] = bounds.map((n) => Math.round(n * scale))
  if (mode === 'random' && !f.simulation) {
    const variation = Math.ceil((high - low) * 0.25)
    low = Math.max(Math.round((f.min ?? 1 / scale) * scale), low - variation)
    high = Math.min((f.max ?? 9999) * scale, high + variation)
  }
  if (mode === 'within' && f.ref.kind === 'limit') {
    const t = Math.round(f.ref.threshold * scale)
    if (f.ref.operator.startsWith('<')) high = Math.min(high, t - (f.ref.operator === '<' ? 1 : 0))
    else low = Math.max(low, t + (f.ref.operator === '>' ? 1 : 0))
  }
  return (low + Math.floor(rng() * (high - low + 1))) / scale
}
export function validLocks(panel: PanelId, profile: string, fixed: Values) {
  const p = registry[panel].profiles.find((p) => p.id === profile)
  return (
    !!p &&
    Object.entries(fixed).every(([id, v]) => {
      const f = p.fields.find((f) => f.id === id && !f.calc)
      if (!f) return false
      if (f.options) return typeof v === 'string' && f.options.includes(v)
      return (
        typeof v === 'number' &&
        v >= (f.min ?? 10 ** -f.precision) &&
        v <= (f.max ?? 9999) &&
        Number(v.toFixed(f.precision)) === v
      )
    })
  )
}
export function generatePanel(
  panel: PanelId,
  profile: string,
  mode: Mode,
  rng = Math.random,
  fixed: Values = {},
): Values {
  const config = getProfile(panel, profile)
  const locked = Object.keys(fixed).length > 0
  if (!validLocks(panel, profile, fixed))
    throw new RangeError(
      'Check locked inputs. Unlock fields absent from the selected profile or outside its input limits.',
    )
  if (!locked && panel === 'cbc' && (profile === 'male' || profile === 'female'))
    return generate(profile, mode, rng)
  const expanded = panel === 'cbc' && !config.basic
  const editable = config.fields.filter((f) => !f.calc && !(expanded && differentialIds.has(f.id)))
  if (expanded) {
    const sum = Array.from(differentialIds).reduce((n, id) => n + Number(fixed[id] ?? 0), 0)
    if (sum > 100 || (sum !== 100 && Array.from(differentialIds).every((id) => id in fixed)))
      throw new RangeError('Locked differential cannot total 100%. Unlock a percentage and retry.')
  }
  // Rejection sampling enforces both cross-field rules and computed comparisons.
  const attempts = locked ? 1024 : 128
  for (let i = 0; i <= attempts; i++) {
    const draw = i === attempts ? () => 0.5 : rng
    const values = Object.fromEntries(
      editable.map((f) => [f.id, fixed[f.id] ?? sample(f, mode, draw)]),
    )
    if (expanded && !allocateDifferential(values, fixed, mode, draw)) continue
    if (Object.keys(checkValues(panel, profile, values)).length) continue
    if (
      mode === 'random' ||
      panelRows(panel, profile, values).every((r) =>
        ['In range', 'Expected', 'Meets', 'Unrated'].includes(r.flag),
      )
    )
      return values
  }
  throw new RangeError(
    locked
      ? 'No valid sample found with these locks (' +
          config.fields
            .filter((f) => Object.hasOwn(fixed, f.id))
            .map((f) => f.abbr)
            .join(', ') +
          '). Unlock a value or change the mode and retry.'
      : 'No sample meets this profile.',
  )
}
