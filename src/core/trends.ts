import { z } from 'zod'
import { panelIds, registry } from './panels/registry'
import { checkValues, generatePanel, panelRows, type Values } from './panels/engine'
import { randomSeed, seeded } from './seed'

export const patterns = ['Ascending', 'Descending', 'Stable', 'Fluctuating'] as const
const config = z.strictObject({
  panel: z.enum(panelIds),
  profile: z.string(),
  parameter: z.string(),
  pattern: z.enum(patterns),
  count: z.number().int().min(3).max(24),
  spacing: z.number().int().min(1).max(365),
})
type Config = z.infer<typeof config>
function supported(c: Config) {
  return !!registry[c.panel].profiles
    .find((p) => p.id === c.profile)
    ?.fields.some((f) => f.id === c.parameter && !f.options)
}
export const seriesSchema = config
  .extend({
    id: z.uuid(),
    created: z.iso.datetime(),
    samples: z.array(z.record(z.string(), z.union([z.number(), z.string()]))).max(24),
  })
  .refine(
    (s) =>
      supported(s) &&
      s.samples.length === s.count &&
      s.samples.every((v) => Object.keys(checkValues(s.panel, s.profile, v)).length === 0),
  )
export type Series = z.infer<typeof seriesSchema>

export function makeSeries(input: Config): Series {
  const c = config.refine(supported).parse(input)
  const { panel, profile, count, pattern, parameter } = c
  const rng = seeded(randomSeed())
  // Order whole valid samples. Sorting only the target values would break dependencies.
  const pool: { value: number; sample: Values }[] = []
  for (let i = 0; i < Math.max(48, count * 4); i++) {
    const sample = generatePanel(panel, profile, 'random', rng)
    const value = Number(panelRows(panel, profile, sample).find((r) => r.id === parameter)?.result)
    if (Number.isFinite(value)) pool.push({ value, sample })
  }
  pool.sort((a, b) => a.value - b.value)
  const distinct = pool.filter((p, i) => !i || p.value !== pool[i - 1].value)
  if (distinct.length < 2) throw new Error('Too little variation. Generate another series.')
  const samples = Array.from({ length: count }, (_, i) => {
    let fraction = i / (count - 1)
    if (pattern === 'Stable') fraction = 0.5
    if (pattern === 'Descending') fraction = 1 - fraction
    if (pattern === 'Fluctuating') fraction = i % 2 ? 0.65 + rng() * 0.35 : rng() * 0.35
    return distinct[Math.round(fraction * (distinct.length - 1))].sample
  })
  return seriesSchema.parse({
    ...c,
    samples,
    id: crypto.randomUUID(),
    created: new Date().toISOString(),
  })
}
