import { panelIds, registry } from '../panels/registry'
import { panelRows, explainResult, type PanelRow } from '../panels/engine'
import { seeded } from '../seed'
import { review } from '../panels/model'
import { entries } from './items'
import { studies } from './studies'
import { shuffled, validateBank, type Study, type Question } from './model'
export { studies }
export const cards = panelIds.flatMap((panel) =>
  registry[panel].profiles[0].fields.map((field) => ({
    id: panel + '.' + field.id,
    panel,
    field,
    review: registry[panel].review,
    sources: registry[panel].sources,
  })),
)
export function comparisons(row: PanelRow) {
  if (row.ref.kind === 'none') return ['In range', 'Unrated', 'Omitted']
  if (row.ref.kind === 'expected') return ['Expected', 'Different']
  if (row.ref.kind === 'limit')
    return row.id === 'ldl' ? ['Meets', 'Outside', 'Omitted'] : ['Meets', 'Outside']
  return ['Low', 'In range', 'High']
}

function studyQuestion(c: Study): Question {
  const rows = panelRows(c.panel, c.profile, c.values)
  const row = rows.find((r) => r.id === c.focus)!
  const id = c.id + '-finding'
  const name = row.name.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase())
  const base = {
    id,
    caseId: c.id,
    level: c.level,
    review: c.review,
    panel: c.panel,
    sources: c.sources,
  }
  if (row.calc && row.flag !== 'Omitted') {
    const result = Number(row.result)
    const label = (n: number) => (n.toFixed(row.precision) + ' ' + row.unit).trim()
    const options = shuffled(
      [result, result * 0.5, result * 1.5, result * 2].map(label),
      seeded(id),
    )
    const inputs = row.calc.dependencies.map((dep) => {
      const v = rows.find((r) => r.id === dep)!
      return v.abbr + ' ' + v.result + ' ' + v.unit
    })
    return {
      ...base,
      kind: 'calculation',
      prompt:
        'Calculate ' +
        name +
        ' from this worksheet. ' +
        (row.precision === 0
          ? 'Round to the nearest whole number.'
          : 'Round to ' +
            row.precision +
            ' decimal ' +
            (row.precision === 1 ? 'place.' : 'places.')),
      options,
      answer: [options.indexOf(label(result))],
      explanation:
        row.abbr +
        ' = ' +
        row.formula +
        '. Using ' +
        inputs.join(', ') +
        ' gives ' +
        label(result) +
        '. ' +
        explainResult(row),
    }
  }
  const options = comparisons(row)
  return {
    ...base,
    kind: 'interval',
    prompt: 'How does ' + name + ' compare with the displayed profile?',
    options,
    answer: [options.indexOf(row.flag)],
    explanation: explainResult(row),
  }
}
export const questions: Question[] = [
  ...studies.map(studyQuestion),
  ...panelIds.flatMap((panel) =>
    entries[panel].map<Question>(
      ([key, kind, level, refs, prompt, encoded, explanation, caseId]) => {
        const id = panel + '-' + key
        const items = encoded.split('|')
        const ordered = kind === 'boolean' ? items : shuffled(items, seeded(id))
        const answer = ordered.flatMap((v, i) => (v.startsWith('+') ? [i] : []))
        return {
          id,
          panel,
          kind,
          level,
          prompt,
          options: ordered.map((o) => o.replace(/^\+/, '')),
          answer,
          explanation,
          caseId,
          review,
          sources: refs.map((index) => registry[panel].sources[index]),
        }
      },
    ),
  ),
]
validateBank(studies, questions)
export function caseQuestions(id: string) {
  return questions.filter((q) => q.caseId === id)
}
