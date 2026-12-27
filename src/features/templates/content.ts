import { origin } from '../../metadata'
import type { PanelRow } from '../../core/panels/engine'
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
  if (row.ref.kind === 'none') return 'How is this calculated and why is it unrated?'
  if (row.ref.kind === 'expected') return 'Does this match the expected finding? Explain.'
  if (row.ref.kind === 'limit') return 'Does the result meet the cutoff? Explain the comparison.'
  return 'Where does this result fall relative to its interval?'
}
export function worksheet(report: Report, answers = false) {
  const letterhead = report.template === 'Laboratory Letterhead'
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
  const pages: PanelRow[][] = []
  let start = 0
  for (let left = count; left > 0; left--) {
    const target = start + Math.ceil((rows.length - start) / left)
    let end = target
    if (letterhead && left > 1) {
      const boundaries = rows.flatMap((r, i) =>
        i > start &&
        i <= start + 10 &&
        rows.length - i <= 10 * (left - 1) &&
        rows[i - 1].group !== r.group
          ? [i]
          : [],
      )
      end = boundaries.sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0] ?? target
    }
    pages.push(rows.slice(start, end))
    start = end
  }
  const heading = rows.some((r) => r.ref.kind === 'limit' && r.ref.decision)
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
    note: profile.note ?? panel.note,
    letterhead,
    website: new URL(origin).hostname,
    department: panel.category,
    specimen: panel.specimen,
    tagline: 'Generate. Analyze. Learn.',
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

export function parameterLabel(row: PanelRow) {
  return (
    (row.name === row.abbr ? row.name : row.name + ' (' + row.abbr + ')') + (row.calc ? '*' : '')
  )
}
