import type { Report } from '../../core/report'
import { registry, getProfile } from '../../core/panels/registry'
import { panelRows } from '../../core/panels/engine'
export const warning = 'SYNTHETIC SAMPLE — EDUCATIONAL USE ONLY'
export const invalid =
  'Invalid for clinical, diagnostic, employment, insurance, or other official purposes.'
export const qualification =
  'Illustrative comparisons only. These results cannot establish a diagnosis.'
export const panelTitle = registry.cbc.title
export function question(row: ReturnType<typeof panelRows>[number]) {
  if (row.flag === 'Omitted') return 'Why is this estimate unavailable?'
  if (row.ref.kind === 'expected') return 'Does this match the expected finding? Explain.'
  if (row.ref.kind === 'limit') return 'Does the result meet the cutoff? Explain the comparison.'
  return 'Where does this result fall relative to its interval?'
}
export function worksheet(report: Report, answers = false) {
  const exam = report.template === 'Exam'
  const study = report.template === 'Learning' || (exam && answers)
  const questions = exam && !answers
  const section = exam
    ? answers
      ? 'Answer key'
      : 'Exam questions'
    : report.template === 'Learning'
      ? 'Learning notes'
      : 'Educational worksheet'
  const panel = registry[report.panel]
  const profile = getProfile(report.panel, report.profile)
  const rows = panelRows(report.panel, report.profile, report.values)
  const calculated = rows.filter((r) => r.calc).map((r) => r.abbr)
  // Bound page height explicitly. Balance the final pages instead of leaving an orphan row.
  const count = Math.ceil(rows.length / (study ? 3 : questions ? 5 : 10))
  const start = (i: number) =>
    i * Math.floor(rows.length / count) + Math.min(i, rows.length % count)
  const pages = Array.from({ length: count }, (_, i) => rows.slice(start(i), start(i + 1)))
  const heading = rows.every((r) => r.ref.kind === 'limit' && r.ref.decision)
    ? 'Cutoff'
    : 'Reference'
  return {
    rows,
    study,
    questions,
    section,
    pages,
    heading,
    title: panel.title,
    note: panel.note,
    profile: profile.name,
    calculationNote: calculated.length
      ? '* Calculated from the other inputs. Unmarked values are independent inputs.'
      : '',
    date: new Date(report.created).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }),
    modern: report.template === 'Modern',
  }
}
