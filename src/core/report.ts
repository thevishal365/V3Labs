import { z } from 'zod'
import type { Mode } from './generation'
import type { Profile } from './profiles'
import { panelIds, registry, type PanelId } from './panels/registry'
import { generatorVersion, randomSeed, seeded } from './seed'
import { checkValues, generatePanel, validLocks, type Values } from './panels/engine'

export const templates = [
  'Classic',
  'Modern',
  'Minimal',
  'Visual',
  'Learning',
  'Exam',
  'Laboratory Letterhead',
] as const
export type Template = (typeof templates)[number]
export const reportSchema = z
  .strictObject({
    id: z.string().regex(/^SYN-[A-F0-9]{8}$/),
    panel: z.enum(panelIds),
    created: z.iso.datetime(),
    profile: z.string(),
    template: z.enum(templates),
    seed: z
      .string()
      .min(1)
      .max(64)
      .refine((s) => !!s.trim())
      .optional(),
    generatorVersion: z.string().min(1).max(32).optional(),
    mode: z.enum(['within', 'random']).optional(),
    locks: z.array(z.string()).optional(),
    generatedWith: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
    values: z.record(z.string(), z.union([z.number(), z.string()])),
  })
  .superRefine((r, ctx) => {
    const locks = r.locks ?? []
    if (
      new Set(locks).size !== locks.length ||
      locks.some((id) => !Object.hasOwn(r.values, id)) ||
      !validLocks(r.panel, r.profile, r.generatedWith ?? {})
    )
      ctx.addIssue({ code: 'custom', message: 'Invalid locked fields' })
    for (const [field, message] of Object.entries(checkValues(r.panel, r.profile, r.values)))
      ctx.addIssue({ code: 'custom', path: ['values', field], message })
  })
export type Report = z.infer<typeof reportSchema>
function makeReport(
  panel: PanelId,
  profile: string,
  values: Values,
  template: Template,
  metadata: Partial<
    Pick<Report, 'locks' | 'generatorVersion' | 'seed' | 'generatedWith' | 'mode'>
  > = {},
): Report {
  return reportSchema.parse({
    id: 'SYN-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
    created: new Date().toISOString(),
    panel,
    template,
    profile,
    values,
    ...metadata,
  })
}
export function newPanelReport(
  panel: PanelId,
  profile: string = registry[panel].profiles[0].id,
  mode: Mode = 'random',
  template: Template = 'Modern',
  seed = randomSeed(),
  fixed: Values = {},
) {
  return makeReport(
    panel,
    profile,
    generatePanel(panel, profile, mode, seeded(seed), fixed),
    template,
    { seed, generatorVersion, mode, locks: Object.keys(fixed), generatedWith: fixed },
  )
}
export function createReport(profile: Profile, values: Values, template: Template) {
  return makeReport('cbc', profile, values, template)
}
export function newReport(profile: Profile, mode: Mode, template: Template) {
  return newPanelReport('cbc', profile, mode, template)
}
