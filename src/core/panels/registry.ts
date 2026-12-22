import { parameters, sources } from '../parameters'
import { profiles, type Profile } from '../profiles'
import { indices } from '../calculations'
import { derived, measure, review, type Panel } from './model'
import { lft, kft, thyroid } from './chemistry'
import { lipid } from './lipid'
import { glucose, hba1c } from './glucose'
import { urine } from './urine'

const computed: Record<string, ReturnType<typeof derived>> = {
  mcv: derived(parameters.mcv.formula!, ['hct', 'rbc'], indices.mcv),
  mch: derived(parameters.mch.formula!, ['hgb', 'rbc'], indices.mch),
  mchc: derived(parameters.mchc.formula!, ['hgb', 'hct'], indices.mchc),
}
const cbc: Panel = {
  title: 'Complete Blood Count',
  short: 'CBC',
  category: 'Hematology',
  review,
  sources: Object.values(sources),
  note: 'K/µL = thousands per microliter. M/µL = millions per microliter.',
  profiles: (Object.keys(profiles) as Profile[]).map((id) => ({
    id,
    name: profiles[id].name + ' · Iowa 18+',
    fields: Object.values(parameters).map((p) =>
      measure(
        p.id,
        p.abbr,
        p.name,
        p.unit,
        p.precision,
        profiles[id].intervals[p.id],
        p.description,
        sources[p.source],
        {
          calc: computed[p.id],
          max: p.id === 'hct' ? 100 : 9999,
        },
      ),
    ),
  })),
}
export const registry = { cbc, lft, kft, lipid, thyroid, glucose, hba1c, urine } satisfies Record<
  string,
  Panel
>
export type PanelId = keyof typeof registry
export const panelIds = Object.keys(registry) as PanelId[]
export function getProfile(panel: PanelId, id: string) {
  const profile = registry[panel].profiles.find((p) => p.id === id)
  if (!profile) throw new RangeError('Unknown reference profile')
  return profile
}
