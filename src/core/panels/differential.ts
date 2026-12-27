import { derived, measure, source, type Values, type Field } from './model'
import type { Mode } from '../generation'
import type { Interval } from '../profiles'

const michigan = source(
  'Michigan Medicine · MLabs',
  'Differential percentages and absolute counts, adult column',
  'https://mlabs.umich.edu/tests/complete-blood-count-cbc-differential-count',
)
const calculation = source(
  'ASCLS · White cell differential',
  'Relative and absolute counts',
  'https://clsjournal.ascls.org/content/30/3/186.full-text.pdf#page=8',
)
const ohsu = source(
  'OHSU · CBC',
  'RDW-SD interval',
  'https://www.ohsu.edu/lab-services/cbc-differential',
)
const histogram = source(
  'RDW review · Red cell histogram',
  'RDW-SD measurement at 20% height',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC7315702/',
)
const platelets = source(
  'UK Sysmex XN-10 study',
  'Plateletcrit formula and P-LCR and PCT intervals',
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC6517618/',
)
export const differentialSources = [michigan, calculation, ohsu, histogram, platelets]

const cells: [string, string, string, Interval, Interval][] = [
  ['neut', 'Neutrophil', 'ANC', [36, 71], [1.5, 7.2]],
  ['lymph', 'Lymphocyte', 'ALC', [20, 50], [1.2, 4]],
  ['eos', 'Eosinophil', 'AEC', [0, 6], [0, 0.5]],
  ['mono', 'Monocyte', 'AMC', [6, 13], [0.1, 1.1]],
  ['baso', 'Basophil', 'ABC', [0, 1], [0, 0.2]],
]
export function differentialFields(female: boolean): Field[] {
  return [
    ...cells.map(([id, name, , bounds]) =>
      measure(
        id,
        name + 's',
        name + 's',
        '%',
        0,
        bounds,
        'Share of all white cells classified as ' +
          name.toLowerCase() +
          's. The five categories exhaust the count in this exercise.',
        michigan,
        { min: 0, max: 100 },
      ),
    ),
    ...cells.map(([id, name, abbr, , bounds]) =>
      measure(
        abbr.toLowerCase(),
        abbr,
        'Absolute ' + name.toLowerCase() + ' count',
        'K/µL',
        2,
        bounds,
        'The total white count and the ' +
          name.toLowerCase() +
          ' fraction both affect this concentration. The exercise has no separate band or immature cell category.',
        michigan,
        {
          calc: derived(
            'WBC × ' + name.toLowerCase() + ' % / 100',
            ['wbc', id],
            (w, p) => (Math.round(w * 10) * p) / 1000,
          ),
        },
      ),
    ),
    measure(
      'rdwSd',
      'RDW-SD',
      'Red cell distribution width (SD)',
      'fL',
      1,
      [35.1, 46.3],
      'Width of the red cell volume histogram at 20% of peak height. Enter it independently of RDW-CV and MCV.',
      ohsu,
    ),
    measure(
      'pct',
      'PCT',
      'Plateletcrit',
      '%',
      2,
      female ? [0.18, 0.37] : [0.16, 0.35],
      'Percentage of blood volume occupied by platelets. PLT in K/µL has the same numeric value as billions per liter. The comparison is analyzer specific.',
      platelets,
      {
        calc: derived(
          'PLT × MPV / 10,000',
          ['plt', 'mpv'],
          (p, v) => (p * Math.round(v * 10)) / 100000,
        ),
      },
    ),
    measure(
      'plcr',
      'P-LCR',
      'Platelet large cell ratio',
      '%',
      1,
      female ? [17.8, 47.8] : [17.6, 47],
      'Percentage of platelets larger than 12 fL in the selected analyzer study. The mean platelet volume alone cannot give this fraction.',
      platelets,
      { min: 0, max: 100 },
    ),
  ]
}
export function differentialErrors(v: Values): Record<string, string> {
  if (!Object.hasOwn(v, 'neut')) return {}
  const total = cells.reduce((n, [id]) => n + Number(v[id]), 0)
  if (total !== 100)
    return {
      baso: 'Differential totals ' + total + '%. Adjust unlocked percentages to total 100%.',
    }
  if (Number(v.plt) * Number(v.mpv) > 1000000)
    return { mpv: 'PLT and MPV give plateletcrit above 100%. Check both inputs.' }
  return {}
}

// Allocate whole percentages in a feasible interval at each step. Reserve
// enough of the remaining 100 for every subsequent cell, including locks.
export function allocateDifferential(v: Values, fixed: Values, mode: Mode, rng: () => number) {
  const wbc = Math.round(Number(v.wbc) * 10)
  const ranges = [...cells].reverse().map(([id, , , percent, absolute]) => {
    const lock = fixed[id]
    let low = 0,
      high = 100
    if (mode === 'within') {
      // A rounded hundredth is in range iff the unrounded value lies
      // between the half-step boundaries (upper boundary excluded).
      low = Math.max(percent[0], Math.ceil((Math.round(absolute[0] * 1000) - 5) / wbc))
      high = Math.min(percent[1], Math.floor((Math.round(absolute[1] * 1000) + 4) / wbc))
    }
    if (typeof lock === 'number') {
      low = Math.max(low, lock)
      high = Math.min(high, lock)
    }
    return { id, low, high, percent }
  })
  let remaining = 100
  for (const [i, { id, low, high, percent }] of ranges.entries()) {
    const rest = ranges.slice(i + 1)
    const min = Math.max(low, remaining - rest.reduce((n, r) => n + r.high, 0))
    const max = Math.min(high, remaining - rest.reduce((n, r) => n + r.low, 0))
    if (min > max) return false
    // Bias random practice toward the example window, allowing spillover
    // when fixed inputs require a different split.
    const margin = Math.ceil((percent[1] - percent[0]) / 4)
    const start = Math.min(max, Math.max(min, percent[0] - margin))
    const end = Math.max(min, Math.min(max, percent[1] + margin))
    const value = start === end ? start : start + Math.floor(rng() * (end - start + 1))
    v[id] = value
    remaining -= value
  }
  return remaining === 0
}
export const differentialIds = new Set(cells.map(([id]) => id))
