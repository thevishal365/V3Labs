import { derived, measure, none, source, type Panel, type Field, type Source } from './model'

// Keep original profiles addressable. Their input sets and sampler stay intact.
export function expand(
  panel: Panel,
  label: string,
  note: string,
  sources: Source[],
  additions: (female: boolean) => Field[],
): Panel {
  const basic = panel.profiles.map((p) => ({ ...p, basic: true, note: panel.note }))
  return {
    ...panel,
    note,
    sources: [...panel.sources, ...sources],
    profiles: [
      ...basic.map((p) => ({
        id: p.id + '-v2',
        name: label + (p.id === 'male' || p.id === 'female' ? ' · ' + p.id : ''),
        fields: [...p.fields, ...additions(p.id === 'female')],
      })),
      ...basic,
    ],
  }
}
const mayo = (code: string, topic: string, id: string) =>
  source(
    'Mayo Clinic Laboratories · ' + code,
    topic,
    'https://www.mayocliniclabs.com/test-catalog/Overview/' + id,
  )
const ggt = mayo('GGT', 'Serum gamma-glutamyl transferase', '8677')
const ratio = source(
  'The De Ritis Ratio',
  'AST/ALT and interpretation limits',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC3866949/',
)
export function expandLiver(panel: Panel) {
  return expand(
    panel,
    'GGT · Mayo + Kootenai 24–45',
    'Composite serum example. GGT uses Mayo adult values. AST/ALT has no assigned cutoff or diagnostic interpretation.',
    [ggt, ratio],
    (female) => [
      measure(
        'ggt',
        'GGT',
        'Gamma-glutamyl transferase',
        'U/L',
        0,
        female ? [5, 36] : [8, 61],
        'Serum enzyme activity measured separately from ALP. Its source and cause cannot be inferred from this value alone.',
        ggt,
      ),
      measure(
        'astAlt',
        'AST/ALT',
        'AST to ALT ratio (SGOT/SGPT)',
        '',
        2,
        none,
        'Two enzyme activities in U/L give a unitless ratio. Method and timing matter. The ratio alone cannot establish a diagnosis.',
        ratio,
        { calc: derived('AST / ALT', ['ast', 'alt'], (a, b) => a / b) },
      ),
    ],
  )
}
const salts = mayo('ELPSR', 'Serum sodium, potassium and chloride', '113632')
const urea = source(
  'Urea mass conversion',
  'Nitrogen and whole urea mass concentrations',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC12046807/',
)
const kidney = source(
  'NIDDK · Adult eGFR',
  '2021 CKD-EPI creatinine equation, coefficients and limitations',
  'https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults',
)
export function expandKidney(panel: Panel) {
  return expand(
    panel,
    'Fictional age 40 · Mayo',
    'CKD-EPI 2021 assumes stable, standardized creatinine at fictional age 40. No staging. Serum electrolytes use ion-selective electrodes.',
    [
      urea,
      kidney,
      salts,
      source(
        'NIDDK · eGFR accuracy',
        'Stable creatinine and factors affecting interpretation',
        'https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/factors-affecting-egfr-accuracy/clinical-measurements',
      ),
    ],
    (female) => {
      const k = female ? 0.7 : 0.9
      const alpha = female ? -0.241 : -0.302
      return [
        measure(
          'urea',
          'Urea',
          'Blood urea',
          'mg/dL',
          1,
          none,
          'BUN measures only the nitrogen in urea. This approximate mass conversion gives whole urea from the same sample. Compare the BUN row separately.',
          urea,
          { calc: derived('BUN × 2.14', ['bun'], (n) => (n * 214) / 100) },
        ),
        measure(
          'egfr',
          'eGFR',
          'Estimated glomerular filtration rate',
          'mL/min/1.73 m²',
          0,
          none,
          '2021 CKD-EPI creatinine estimate for a fictional 40-year-old. Assumes stable IDMS-traceable serum creatinine. Muscle mass affects accuracy. No staging or acute changes modeled.',
          kidney,
          {
            calc: derived(
              '142 × min(Cr/' +
                k +
                ', 1)^(' +
                alpha +
                ') × max(Cr/' +
                k +
                ', 1)^(-1.2) × 0.9938^40' +
                (female ? ' × 1.012' : ''),
              ['creatinine'],
              (cr) =>
                142 *
                Math.min(cr / k, 1) ** alpha *
                Math.max(cr / k, 1) ** -1.2 *
                0.9938 ** 40 *
                (female ? 1.012 : 1),
            ),
          },
        ),
        measure(
          'sodium',
          'Na',
          'Sodium',
          'mmol/L',
          0,
          [135, 145],
          'Serum sodium concentration. A concentration alone cannot specify total body sodium or water balance.',
          salts,
        ),
        measure(
          'potassium',
          'K',
          'Potassium',
          'mmol/L',
          1,
          [3.6, 5.2],
          'Serum potassium concentration. Specimen effects such as hemolysis are outside this exercise.',
          salts,
        ),
        measure(
          'chloride',
          'Cl',
          'Chloride',
          'mmol/L',
          0,
          [98, 107],
          'Serum chloride is measured independently. These three electrolytes alone do not supply a bicarbonate value.',
          salts,
        ),
      ]
    },
  )
}
const lipids = source(
  'Lipoprotein ratios',
  'Total/HDL and LDL/HDL cholesterol ratios',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC2747394/',
)
export function expandLipids(panel: Panel) {
  return expand(
    panel,
    'Fasting adult · EAS/EFLM + ratios',
    'Fasting 2016 decision limits. Ratios are unrated. TG of 400 mg/dL or more excludes LDL-C and LDL/HDL. Low estimates can be inaccurate.',
    [lipids],
    () => [
      measure(
        'tcHdl',
        'TC/HDL',
        'Total cholesterol to HDL ratio',
        '',
        2,
        none,
        'Total cholesterol divided by HDL cholesterol in the same units. No individual risk category is assigned.',
        lipids,
        { calc: derived('TC / HDL-C', ['tc', 'hdl'], (a, b) => a / b) },
      ),
      measure(
        'ldlHdl',
        'LDL/HDL',
        'LDL to HDL cholesterol ratio',
        '',
        2,
        none,
        'Uses the unrounded fasting LDL estimate. The ratio is unavailable at TG of 400 mg/dL or more and shares the limitations of the estimate.',
        lipids,
        { calc: derived('Unrounded LDL-C / HDL-C', ['ldl', 'hdl'], (a, b) => a / b) },
      ),
    ],
  )
}
const t3 = mayo('T3', 'Total serum triiodothyronine', '8613')
const t4 = mayo('T4', 'Total serum thyroxine', '800095')
export function expandThyroid(panel: Panel) {
  return expand(
    panel,
    'Mayo 20+ · Free and total',
    'Serum total hormone includes bound and free fractions. Binding proteins affect results. Pregnancy-specific comparisons are excluded.',
    [t3, t4],
    () => [
      measure(
        't3',
        'Total T3',
        'Total triiodothyronine',
        'ng/dL',
        0,
        [80, 200],
        'Includes protein-bound and free T3. Free T3 alone cannot determine total T3. Check the different units.',
        t3,
      ),
      measure(
        't4',
        'Total T4',
        'Total thyroxine',
        'µg/dL',
        1,
        [4.5, 11.7],
        'Both bound and unbound T4 contribute to the total. Changes in binding can affect the total even when the free fraction is unchanged.',
        t4,
      ),
    ],
  )
}
const microscopy = source(
  'OHSU · Urine microscopy',
  'Hyaline casts, crystals and yeast',
  'https://www.ohsu.edu/lab-services/urine-microscopic',
)
export function expandUrine(panel: Panel) {
  return expand(
    panel,
    'UCF + OHSU · Microscopy',
    'HPF and LPF denote high- and low-power fields. OHSU supplies the cast, crystal and yeast comparisons. Descriptions are simplified.',
    [microscopy],
    () => [
      measure(
        'hyaline',
        'Hyaline casts',
        'Hyaline casts',
        '/LPF',
        0,
        [0, 2],
        'A low-power field is used for this cast count. Do not substitute a cell count per high-power field.',
        microscopy,
        { min: 0, kind: 'microscopy' },
      ),
      ...['Crystals', 'Yeast'].map((name): Field => ({
        id: name.toLowerCase(),
        abbr: name,
        name: name + ' on microscopy',
        kind: 'microscopy',
        unit: '',
        precision: 0,
        options: ['None', 'Present'],
        ref: { kind: 'expected', value: 'None' },
        source: microscopy,
        description:
          name === 'Yeast'
            ? 'Yeast seen in sediment is a descriptive finding. Microscopy alone cannot establish infection or identify a species.'
            : 'Presence records visible crystals in sediment. Type and quantity are outside this exercise.',
      })),
    ],
  )
}
