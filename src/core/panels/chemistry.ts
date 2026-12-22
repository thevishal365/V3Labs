import { derived, difference, measure, review, source, type Panel } from './model'

const mayo = (code: string, topic: string, id: string) =>
  source(
    'Mayo Clinic Laboratories · ' + code,
    topic,
    'https://www.mayocliniclabs.com/test-catalog/overview/' + id,
  )
const liver = mayo('LIVPR', 'Hepatic function panel · primary inputs', '113633')
const indirect = source(
  'Kootenai Health · LAB4028',
  'Calculated indirect bilirubin',
  'https://kootenaihealth.testcatalog.org/show/LAB4028-1',
)
const proteins = source(
  'Kootenai Health · LAB4060',
  'Globulin and A/G reference intervals',
  'https://kootenaihealth.testcatalog.org/show/LAB4060-1',
)
function adultProfiles(
  label: string,
  fields: (female: boolean) => Panel['profiles'][number]['fields'],
) {
  return ['male', 'female'].map((id) => ({
    id,
    name: 'Adult ' + id + ' · ' + label,
    fields: fields(id === 'female'),
  }))
}
export const lft: Panel = {
  title: 'Liver Function Test',
  short: 'LFT',
  category: 'Clinical biochemistry',
  review,
  sources: [
    liver,
    indirect,
    proteins,
    mayo('BILIT', 'Total bilirubin units', '81785'),
    source(
      'Clinical Methods · Serum albumin and globulin',
      'Calculated globulin',
      'https://www.ncbi.nlm.nih.gov/books/NBK204/',
    ),
    source(
      'MedlinePlus · A/G ratio',
      'Albumin and globulin',
      'https://medlineplus.gov/lab-tests/total-protein-and-albumin-globulin-a-g-ratio/',
    ),
    source(
      'MedlinePlus · Liver function',
      'Enzymes, bilirubin and serum proteins',
      'https://medlineplus.gov/lab-tests/liver-function-tests/',
    ),
    source(
      'University of Washington · Serum proteins',
      'Indirect bilirubin by subtraction',
      'https://courses.washington.edu/medch535/NEW/PDFs/3.Blood_Proteins.Serum_Enzymes.pdf#page=8',
    ),
  ],
  note: 'Composite example, ages 24–45. Mayo intervals for inputs and Kootenai Health intervals for calculated results.',
  profiles: adultProfiles('Mayo + Kootenai 24–45', (female) => [
    measure(
      'totalBili',
      'Total bili',
      'Total bilirubin',
      'mg/dL',
      1,
      [0, 1.2],
      'Total bilirubin includes both direct and indirect fractions of this pigment from heme breakdown.',
      liver,
      { min: 0 },
    ),
    measure(
      'directBili',
      'Direct bili',
      'Direct bilirubin',
      'mg/dL',
      1,
      [0, 0.3],
      'This measures the direct-reacting fraction of bilirubin. It must not exceed total bilirubin in this exercise.',
      liver,
      { min: 0 },
    ),
    measure(
      'indirect',
      'Indirect bili',
      'Indirect bilirubin',
      'mg/dL',
      1,
      [0.3, 1],
      'This worksheet estimates indirect bilirubin as the difference between total and direct bilirubin.',
      indirect,
      { calc: derived('Total bili - Direct bili', ['totalBili', 'directBili'], difference) },
    ),
    measure(
      'ast',
      'AST',
      'Aspartate aminotransferase',
      'U/L',
      0,
      [8, female ? 43 : 48],
      'AST activity can reflect an enzyme found in the liver and other tissues, including muscle.',
      liver,
    ),
    measure(
      'alt',
      'ALT',
      'Alanine aminotransferase',
      'U/L',
      0,
      [7, female ? 45 : 55],
      'ALT measures the activity of an enzyme found primarily in liver cells.',
      liver,
    ),
    measure(
      'alp',
      'ALP',
      'Alkaline phosphatase',
      'U/L',
      0,
      female ? [37, 98] : [45, 115],
      'ALP activity can come from several tissues, including liver and bone. The comparison depends on age.',
      liver,
    ),
    measure(
      'protein',
      'Total protein',
      'Total protein',
      'g/dL',
      1,
      [6.3, 7.9],
      'Total serum protein includes albumin and globulins.',
      liver,
    ),
    measure(
      'albumin',
      'Albumin',
      'Serum albumin',
      'g/dL',
      1,
      [3.5, 5],
      'Albumin is a protein made in the liver. The calculation uses it as one part of total protein.',
      liver,
    ),
    measure(
      'globulin',
      'Globulin',
      'Calculated globulin',
      'g/dL',
      1,
      [1.8, 3.5],
      'The remaining serum proteins after subtracting albumin are grouped here as globulins.',
      proteins,
      { calc: derived('Total protein - Albumin', ['protein', 'albumin'], difference) },
    ),
    measure(
      'ag',
      'A/G',
      'Albumin to globulin ratio',
      '',
      2,
      [1, 2.7],
      'This unitless ratio compares albumin with the calculated globulin fraction.',
      proteins,
      {
        calc: derived(
          'Albumin / Globulin',
          ['albumin', 'globulin'],
          (albumin, globulin) => albumin / globulin,
        ),
      },
    ),
  ]),
  validate: ({ totalBili, directBili, albumin, protein }) => {
    const errors: Record<string, string> = {}
    if (Number(directBili) > Number(totalBili))
      errors.directBili = 'Direct bilirubin cannot exceed total bilirubin.'
    if (Number(albumin) >= Number(protein))
      errors.albumin = 'Albumin must be below total protein for a positive globulin denominator.'
    return errors
  },
}
const cr = mayo('Creatinine', 'Serum creatinine', '48216')
const bun = mayo('BUN', 'Serum urea nitrogen', '81793')
const uric = mayo('Uric acid', 'Serum uric acid', '8440')
export const kft: Panel = {
  title: 'Kidney Function Test',
  short: 'KFT',
  category: 'Clinical biochemistry',
  review,
  note: 'Adult serum measurements. BUN reports the nitrogen in urea. No estimate of filtration is calculated.',
  sources: [
    cr,
    bun,
    uric,
    source(
      'NCI · Blood urea nitrogen',
      'Definition of urea nitrogen',
      'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/blood-urea-nitrogen',
    ),
  ],
  profiles: adultProfiles('Mayo 18+', (female) => [
    measure(
      'creatinine',
      'Creatinine',
      'Serum creatinine',
      'mg/dL',
      2,
      female ? [0.59, 1.04] : [0.74, 1.35],
      'Creatinine is a waste product of muscle metabolism. This is a concentration only.',
      cr,
    ),
    measure(
      'bun',
      'BUN',
      'Blood urea nitrogen',
      'mg/dL',
      0,
      female ? [6, 21] : [8, 24],
      'BUN measures nitrogen in urea, a product of protein breakdown. It is different from the mass of whole urea.',
      bun,
    ),
    measure(
      'uric',
      'Uric acid',
      'Serum uric acid',
      'mg/dL',
      1,
      female ? [2.7, 6.1] : [3.7, 8],
      'Uric acid is an end product of purine metabolism.',
      uric,
    ),
  ]),
}
const tsh = mayo('STSH', 'TSH reference interval', '8939')
const ft4 = mayo('Free T4', 'Free serum thyroxine', '8725')
const ft3 = mayo('Free T3', 'Free serum triiodothyronine', '621815')
export const thyroid: Panel = {
  title: 'Thyroid Profile',
  short: 'Thyroid',
  category: 'Endocrinology',
  review,
  sources: [tsh, ft4, ft3],
  note: 'Adult serum profile. Free T4 and free T3 measure the unbound fractions. Total hormone and pregnancy-specific ranges are excluded.',
  profiles: [
    {
      id: 'adult',
      name: 'Adult · Mayo 20+',
      fields: [
        measure(
          'tsh',
          'TSH',
          'Thyroid-stimulating hormone',
          'mIU/L',
          2,
          [0.3, 4.2],
          'TSH is a pituitary signal that stimulates the thyroid gland. Each hormone is generated separately.',
          tsh,
        ),
        measure(
          'ft4',
          'Free T4',
          'Free thyroxine',
          'ng/dL',
          1,
          [0.9, 1.7],
          'This measurement includes only thyroxine unbound to proteins. Total T4 would include bound hormone as well.',
          ft4,
        ),
        measure(
          'ft3',
          'Free T3',
          'Free triiodothyronine',
          'pg/mL',
          1,
          [2, 4.4],
          'Free T3 is the portion of triiodothyronine unbound to proteins. Its measurement uses picograms per milliliter.',
          ft3,
        ),
      ],
    },
  ],
}
