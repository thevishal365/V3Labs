import { z } from 'zod'
import { calculate } from './calculations'
import { inputIds, parameters, type InputId, type Inputs } from './parameters'

// These limits define the worksheet's numeric format, not clinical limits.
function numberFor(id: InputId) {
  const p = parameters[id]
  return z
    .number()
    .positive('Enter a value above zero.')
    .max(
      id === 'hct' ? 100 : 9999,
      id === 'hct' ? 'Hematocrit cannot exceed 100%.' : 'Maximum worksheet value is 9999.',
    )
    .refine(
      (n) => Number(n.toFixed(p.precision)) === n,
      p.precision ? 'Use at most ' + p.precision + ' decimal places.' : 'Use a whole number.',
    )
}
const fields = {
  hgb: numberFor('hgb'),
  rbc: numberFor('rbc'),
  wbc: numberFor('wbc'),
  plt: numberFor('plt'),
  hct: numberFor('hct'),
  rdw: numberFor('rdw'),
  mpv: numberFor('mpv'),
}
// A transform runs only after the typed inputs pass all field checks.
export const inputsSchema = z.strictObject(fields).transform((values, ctx) => {
  if (Object.values(calculate(values)).some((n) => n <= 0 || n > 9999)) {
    ctx.addIssue({
      code: 'custom',
      message: 'These inputs produce indices outside the worksheet format. Check RBC, HCT and HGB.',
    })
  }
  return values
})

export function parseField(id: InputId, raw: string, unit: string) {
  const p = parameters[id]
  return z
    .string()
    .refine(() => unit === p.unit, 'Use ' + p.unit + '.')
    .regex(/^\d+(?:\.\d+)?$/, 'Enter a number.')
    .refine(
      (s) => (s.split('.')[1]?.length ?? 0) <= p.precision,
      p.precision
        ? 'Use at most ' + p.precision + ' decimal place' + (p.precision === 1 ? '' : 's') + '.'
        : 'Use a whole number.',
    )
    .transform(Number)
    .pipe(fields[id])
    .safeParse(raw)
}
export type Draft = Record<InputId, string>
export function editValues(values: Inputs) {
  return Object.fromEntries(
    inputIds.map((id) => [id, values[id].toFixed(parameters[id].precision)]),
  ) as Draft
}
export function validateDraft(draft: Draft) {
  const errors: Partial<Record<InputId, string>> = {}
  const values = {} as Inputs
  for (const id of inputIds) {
    const parsed = parseField(id, draft[id], parameters[id].unit)
    if (parsed.success) values[id] = parsed.data
    else errors[id] = parsed.error.issues[0].message
  }
  if (Object.keys(errors).length) return { errors, values: null }
  const result = inputsSchema.safeParse(values)
  if (!result.success) errors.hct = result.error.issues[0].message
  return { errors, values: result.data ?? null }
}
