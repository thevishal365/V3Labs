import { derived, limit, measure, review, source, type Panel } from './model'

const consensus = source(
  'EAS / EFLM · Fasting lipids',
  'Table 5 flagging limits and Friedewald applicability',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC4929379/',
)
const formulas = source(
  'Hypercholesterolaemia · Box 6',
  'Friedewald and non-HDL calculations',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC5778427/',
)
const caveats = source(
  'The Future of LDL Cholesterol',
  'Limitations of Friedewald estimation',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC5747316/',
)
export const lipid: Panel = {
  title: 'Lipid Profile',
  short: 'Lipids',
  category: 'Clinical biochemistry',
  review,
  sources: [consensus, formulas, caveats],
  modeLabel: 'Meet cutoffs',
  note: 'Fasting adult decision limits, not treatment targets. Friedewald LDL-C is omitted at TG of 400 mg/dL or more. Low LDL-C estimates can be inaccurate.',
  profiles: [
    {
      id: 'fasting',
      name: 'Fasting adult · EAS/EFLM 2016',
      fields: [
        measure(
          'tc',
          'TC',
          'Total cholesterol',
          'mg/dL',
          0,
          limit('<', 190, true),
          'Total cholesterol includes the cholesterol in HDL and other lipoprotein fractions.',
          consensus,
          { simulation: [130, 260] },
        ),
        measure(
          'tg',
          'TG',
          'Triglycerides',
          'mg/dL',
          0,
          limit('<', 150, true),
          'The fasting triglyceride concentration is also used to estimate the VLDL cholesterol component in the Friedewald equation.',
          consensus,
          { simulation: [50, 450] },
        ),
        measure(
          'hdl',
          'HDL-C',
          'HDL cholesterol',
          'mg/dL',
          0,
          limit('>', 40, true),
          'HDL-C measures cholesterol carried by high-density lipoproteins. This example uses the consensus table’s combined cutoff.',
          consensus,
          { simulation: [30, 80] },
        ),
        measure(
          'ldl',
          'LDL-C',
          'LDL cholesterol',
          'mg/dL',
          0,
          limit('<', 115, true),
          'This is a Friedewald estimate under fasting assumptions. It assumes a fixed ratio of triglycerides to VLDL cholesterol. Accuracy can fall at low LDL-C or higher triglycerides. At TG of 400 mg/dL or more, no estimate is reported.',
          formulas,
          {
            calc: derived('TC - HDL-C - TG / 5', ['tc', 'hdl', 'tg'], (tc, hdl, tg) =>
              tg >= 400 ? null : (5 * (tc - hdl) - tg) / 5,
            ),
          },
        ),
        measure(
          'nonhdl',
          'Non-HDL-C',
          'Non-HDL cholesterol',
          'mg/dL',
          0,
          limit('<', 145, true),
          'Non-HDL cholesterol includes cholesterol carried outside the HDL fraction. It does not require a triglyceride estimate.',
          formulas,
          { calc: derived('TC - HDL-C', ['tc', 'hdl'], (tc, hdl) => tc - hdl) },
        ),
      ],
    },
  ],
  validate: ({ tc, hdl, tg }) => {
    const errors: Record<string, string> = {}
    if (Number(tc) < Number(hdl)) errors.hdl = 'HDL-C cannot exceed total cholesterol.'
    else if (Number(tg) < 400 && 5 * (Number(tc) - Number(hdl)) < Number(tg))
      errors.tg = 'These inputs give a negative LDL-C estimate. Check the three values.'
    return errors
  },
}
