import { registry, panelIds, type PanelId, getProfile } from '../panels/registry'
import { generatePanel, panelRows, explainResult, type PanelRow } from '../panels/engine'
import { seeded } from '../seed'
import { shuffled, type Level } from './model'
import { comparisons, studies } from './bank'

export function mystery(subject: PanelId | 'All', level: Level, seed: string) {
  const rng = seeded(seed)
  const panel = subject === 'All' ? panelIds[Math.floor(rng() * panelIds.length)] : subject
  const profiles = registry[panel].profiles.filter((p) => !p.basic)
  const profile = profiles[Math.floor(rng() * profiles.length)].id
  const values = generatePanel(panel, profile, 'random', rng)
  const rows = panelRows(panel, profile, values)
  const fields = shuffled(rows, rng).slice(
    0,
    level === 'Beginner' ? 1 : level === 'Intermediate' ? 3 : rows.length,
  )
  const targets = fields.map((row) => {
    const options = comparisons(row)
    return {
      id: 'mystery.' + panel + '.' + row.id,
      field: row.id,
      prompt: row.name === row.abbr ? row.name : row.name + ' (' + row.abbr + ')',
      options,
      answer: [options.indexOf(row.flag)],
      explanation: explainResult(row),
    }
  })
  return { panel, profile, values, targets, seed, level }
}

export const kinds = [
  'Wrong unit',
  'Missing result',
  'Incorrect status',
  'Calculation error',
  'Impossible percentage',
  'Wrong reference',
] as const
export type ErrorKind = (typeof kinds)[number]
function exercise(caseId: string, field: string, kind: ErrorKind, replacement: string) {
  const study = studies.find((c) => c.id === caseId)!
  const row = panelRows(study.panel, study.profile, study.values).find((r) => r.id === field)!
  const key =
    kind === 'Wrong unit'
      ? 'unit'
      : kind === 'Incorrect status'
        ? 'flag'
        : kind === 'Wrong reference'
          ? 'range'
          : 'result'
  if (row[key] === replacement) throw Error('Unchanged challenge ' + caseId)
  const correct =
    kind === 'Wrong unit'
      ? row.unit
      : kind === 'Incorrect status'
        ? row.flag
        : kind === 'Wrong reference'
          ? row.range
          : row.flag === 'Omitted'
            ? 'Omitted'
            : row.result + ' ' + row.unit
  const explanation =
    row.name +
    ' should show ' +
    correct.trim() +
    '. ' +
    (row.formula ? row.abbr + ' = ' + row.formula + '. ' : '') +
    (kind === 'Impossible percentage' ? 'A fraction of the whole cannot exceed 100%. ' : '') +
    explainResult(row)
  return {
    id: caseId + '-' + field,
    caseId,
    field,
    kind,
    key,
    replacement,
    explanation,
    panel: study.panel,
    sources: study.sources,
    review: study.review,
  }
}
export const exercises = [
  exercise('CBC-03', 'anc', 'Calculation error', '5.00'),
  exercise('CBC-01', 'hct', 'Impossible percentage', '136.0'),
  exercise('CBC-02', 'mcv', 'Calculation error', '92.0'),
  exercise('CBC-01', 'wbc', 'Wrong unit', 'g/dL'),
  exercise('LFT-01', 'indirect', 'Calculation error', '2.0'),
  exercise('LFT-02', 'ag', 'Calculation error', '0.33'),
  exercise('LFT-01', 'ast', 'Missing result', 'Missing'),
  exercise('KFT-01', 'creatinine', 'Incorrect status', 'In range'),
  exercise('KFT-02', 'bun', 'Wrong reference', '6–21'),
  exercise('LIP-01', 'nonhdl', 'Calculation error', '120'),
  exercise('LIP-02', 'ldl', 'Calculation error', '80'),
  exercise('LIP-01', 'tg', 'Incorrect status', 'Meets'),
  exercise('THY-01', 'ft4', 'Wrong unit', 'pg/mL'),
  exercise('THY-02', 'tsh', 'Incorrect status', 'In range'),
  exercise('GLU-01', 'fasting', 'Wrong reference', '65–139'),
  exercise('GLU-02', 'post', 'Missing result', 'Missing'),
  exercise('A1C-01', 'a1c', 'Wrong unit', 'mg/dL'),
  exercise('A1C-02', 'a1c', 'Impossible percentage', '105.9'),
  exercise('UA-01', 'protein', 'Incorrect status', 'Expected'),
  exercise('UA-02', 'rbc', 'Wrong unit', 'mg/dL'),
  exercise('UA-01', 'sg', 'Missing result', 'Missing'),
]
export type Exercise = (typeof exercises)[number]
export type DisplayRow = Pick<PanelRow, 'id' | 'abbr' | 'name' | 'unit' | 'range' | 'result'> & {
  flag: string
}
export function errorSheet(ex: Exercise): DisplayRow[] {
  const c = studies.find((c) => c.id === ex.caseId)!
  return panelRows(c.panel, c.profile, c.values).map((row) =>
    row.id === ex.field ? { ...row, [ex.key]: ex.replacement } : row,
  )
}
export function errorOptions(ex: Exercise) {
  const c = studies.find((c) => c.id === ex.caseId)!
  return getProfile(c.panel, c.profile).fields.map((f) => ({
    id: f.id,
    label: f.name === f.abbr ? f.name : f.name + ' (' + f.abbr + ')',
  }))
}

export function identifiesError(ex: Exercise, field: string, kind: string) {
  return field === ex.field && kind === ex.kind
}
