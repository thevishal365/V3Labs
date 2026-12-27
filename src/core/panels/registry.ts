import {
  expand,
  expandLiver,
  expandKidney,
  expandLipids,
  expandThyroid,
  expandUrine,
} from './expanded'
import { differentialErrors, differentialFields, differentialSources } from './differential'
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
  validate: differentialErrors,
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
function sections(panel: Panel, specimen: string, starts: Record<string, string>): Panel {
  return {
    ...panel,
    specimen,
    profiles: panel.profiles.map((p) => {
      let group = panel.title
      return {
        ...p,
        fields: p.fields.map((f) => {
          group = starts[f.id] ?? group
          return { ...f, group }
        }),
      }
    }),
  }
}
export const registry = {
  cbc: sections(
    expand(
      cbc,
      'CBC with differential · 18–91',
      'Five leukocyte percentages total 100%. K/µL and M/µL mean thousands and millions per microliter. Composite analyzer comparisons.',
      differentialSources,
      differentialFields,
    ),
    'EDTA whole blood',
    {
      hgb: 'Basic blood counts',
      mcv: 'Red cell and platelet indices',
      neut: 'Differential leukocyte counts',
      anc: 'Absolute leukocyte counts',
      rdwSd: 'Additional indices',
    },
  ),
  lft: sections(expandLiver(lft), 'Serum', {
    totalBili: 'Bilirubin fractions',
    ast: 'Enzyme activities',
    protein: 'Serum proteins',
    ggt: 'GGT and enzyme ratio',
  }),
  kft: sections(expandKidney(kft), 'Serum', {
    creatinine: 'Serum measurements',
    urea: 'Calculated results',
    sodium: 'Electrolytes',
  }),
  lipid: sections(expandLipids(lipid), 'Fasting serum', {
    tc: 'Fasting measurements',
    ldl: 'Calculated cholesterol',
    tcHdl: 'Cholesterol ratios',
  }),
  thyroid: sections(expandThyroid(thyroid), 'Serum', {
    tsh: 'TSH and free hormones',
    t3: 'Total hormones',
  }),
  glucose: sections(glucose, 'Plasma', { fasting: 'Separate sample contexts' }),
  hba1c: sections(hba1c, 'Whole blood', { a1c: 'HPLC measurement' }),
  urine: sections(expandUrine(urine), 'Urine', {
    color: 'Physical observations',
    ph: 'Chemistry',
    rbc: 'Microscopy',
  }),
} satisfies Record<string, Panel>
export type PanelId = keyof typeof registry
export const panelIds = Object.keys(registry) as PanelId[]
export function getProfile(panel: PanelId, id: string) {
  const profile = registry[panel].profiles.find((p) => p.id === id)
  if (!profile) throw new RangeError('Unknown reference profile')
  return profile
}

export const parameterCount = panelIds.reduce(
  (n, id) => n + registry[id].profiles[0].fields.length,
  0,
)
