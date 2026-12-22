export const inputIds = ['hgb', 'rbc', 'wbc', 'plt', 'hct', 'rdw', 'mpv'] as const
export type InputId = (typeof inputIds)[number]
export type Inputs = Record<InputId, number>
export type ParameterId = InputId | 'mcv' | 'mch' | 'mchc'

export const sources = {
  intervals: {
    title: 'University of Iowa Health Care',
    topic: 'CBC adult reference intervals',
    url: 'https://www.healthcare.uiowa.edu/path_handbook/handbook/Test299.html',
  },
  indices: {
    title: 'NCBI Bookshelf · Table 3-29',
    topic: 'Red cell index calculations',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK611292/table/ch3.tab29/',
  },
  calculations: {
    title: 'PubMed Central · Hematologic Disorders',
    topic: 'Red cell indices and units',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7122868/',
  },
  units: {
    title: 'National Cancer Institute · CDISC terminology',
    topic: 'Microliter and cubic millimeter equivalence (C48153)',
    url: 'https://evs.nci.nih.gov/ftp1/CDISC/SEND/Archive/SEND%20Terminology%202013-12-20.html',
  },
  cbc: {
    title: 'MedlinePlus · Complete blood count',
    topic: 'Blood cells, hemoglobin and hematocrit',
    url: 'https://medlineplus.gov/lab-tests/complete-blood-count-cbc/',
  },
  rdw: {
    title: 'MedlinePlus · RDW',
    topic: 'Variation in red cell size',
    url: 'https://medlineplus.gov/lab-tests/rdw-red-cell-distribution-width/',
  },
  mpv: {
    title: 'MedlinePlus · MPV',
    topic: 'Mean platelet volume',
    url: 'https://medlineplus.gov/lab-tests/mpv-blood-test/',
  },
}
function definition<T extends ParameterId>(
  id: T,
  name: string,
  abbr: string,
  unit: string,
  precision: number,
  description: string,
  source: keyof typeof sources = 'cbc',
  formula?: string,
) {
  return {
    id,
    name,
    abbr,
    unit,
    precision,
    description,
    source,
    formula,
    reference: 'intervals',
    review: 'Source checked · independent clinical review pending',
  } as const
}
export const parameters = {
  hgb: definition(
    'hgb',
    'Hemoglobin',
    'HGB',
    'g/dL',
    1,
    'Hemoglobin is the protein in red blood cells that carries oxygen. This measures its concentration in whole blood.',
  ),
  rbc: definition(
    'rbc',
    'Red blood cells',
    'RBC',
    'M/µL',
    2,
    'This counts red blood cells in millions per microliter. These cells carry oxygen to tissues.',
  ),
  wbc: definition(
    'wbc',
    'White blood cells',
    'WBC',
    'K/µL',
    1,
    'This counts all types of white blood cells together in thousands per microliter. They help fight infections.',
  ),
  plt: definition(
    'plt',
    'Platelets',
    'PLT',
    'K/µL',
    0,
    'Platelets help blood clot. This counts them in thousands per microliter.',
  ),
  hct: definition(
    'hct',
    'Hematocrit',
    'HCT',
    '%',
    1,
    'Hematocrit is the percentage of blood volume occupied by red blood cells.',
  ),
  mcv: definition(
    'mcv',
    'Mean corpuscular volume',
    'MCV',
    'fL',
    1,
    'MCV measures the average volume of a red blood cell.',
    'indices',
    'HCT × 10 / RBC',
  ),
  mch: definition(
    'mch',
    'Mean corpuscular hemoglobin',
    'MCH',
    'pg',
    1,
    'MCH measures the average mass of hemoglobin in one red blood cell.',
    'indices',
    'HGB × 10 / RBC',
  ),
  mchc: definition(
    'mchc',
    'Mean corpuscular hemoglobin concentration',
    'MCHC',
    'g/dL',
    1,
    'MCHC measures the average concentration of hemoglobin in the red cell volume.',
    'indices',
    'HGB × 100 / HCT',
  ),
  rdw: definition(
    'rdw',
    'Red cell distribution width',
    'RDW-CV',
    '%',
    1,
    'RDW-CV describes the relative variation in red blood cell size. Larger values indicate more variation.',
    'rdw',
  ),
  mpv: definition(
    'mpv',
    'Mean platelet volume',
    'MPV',
    'fL',
    1,
    'MPV describes the average size of the platelets in this sample.',
    'mpv',
  ),
} satisfies Record<ParameterId, unknown>
