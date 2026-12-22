import { z } from 'zod'
import { checkValues } from '../panels/engine'
import { registry, panelIds, type PanelId } from '../panels/registry'
import { review } from '../panels/model'
import { seeded } from '../seed'

export const levels = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Level = (typeof levels)[number]
export const types = [
  'choice',
  'multiple',
  'boolean',
  'identify',
  'calculation',
  'interval',
  'case',
] as const
const text = z.string().trim().min(1)
const common = {
  id: text,
  panel: z.enum(panelIds),
  level: z.enum(levels),
  review: z.literal(review),
  sources: z.array(z.strictObject({ title: text, topic: text, url: z.url() })).min(1),
}
const studySchema = z.strictObject({
  ...common,
  title: text,
  category: text,
  profile: text,
  background: text,
  objectives: z.array(text).min(1),
  focus: text,
  values: z.record(text, z.union([z.number(), text])),
})
export type Study = z.infer<typeof studySchema>
const questionSchema = z.strictObject({
  ...common,
  kind: z.enum(types),
  prompt: text,
  options: z.array(text).min(2),
  answer: z.array(z.number().int().nonnegative()).min(1),
  explanation: text,
  caseId: text.optional(),
})
export type Question = z.infer<typeof questionSchema>
export function validateBank(rawStudies: unknown, rawQuestions: unknown) {
  const studies = z.array(studySchema).min(1).parse(rawStudies)
  const items = z.array(questionSchema).min(1).parse(rawQuestions)
  const ids = new Set<string>()
  for (const entity of [...studies, ...items]) {
    const panel = registry[entity.panel]
    if (ids.has(entity.id)) throw Error('Duplicate ID ' + entity.id)
    ids.add(entity.id)
    if (
      !entity.sources.every((s) =>
        panel.sources.some((x) => x.url === s.url && x.title === s.title && x.topic === s.topic),
      )
    )
      throw Error('Unknown source ' + entity.id)
  }
  for (const c of studies) {
    const p = registry[c.panel].profiles.find((p) => p.id === c.profile)
    if (
      !p?.fields.some((f) => f.id === c.focus) ||
      registry[c.panel].category !== c.category ||
      Object.keys(checkValues(c.panel, c.profile, c.values)).length
    )
      throw Error('Invalid worksheet ' + c.id)
    if (items.filter((q) => q.caseId === c.id).length < 2) throw Error('Incomplete study ' + c.id)
  }
  for (const q of items) {
    if (
      (q.caseId !== undefined || q.kind === 'case' || q.kind === 'calculation') &&
      !studies.some((c) => c.id === q.caseId && c.panel === q.panel)
    )
      throw Error('Broken case link ' + q.id)
    if (
      new Set(q.options).size !== q.options.length ||
      new Set(q.answer).size !== q.answer.length ||
      q.answer.some((n) => n >= q.options.length) ||
      (q.kind === 'multiple'
        ? q.answer.length < 2 || q.answer.length === q.options.length
        : q.answer.length !== 1) ||
      (q.kind === 'boolean' && q.options.join('|') !== 'True|False')
    )
      throw Error('Invalid options or answer ' + q.id)
  }
}
export function shuffled<T>(values: readonly T[], random = Math.random) {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
export function chooseQuestions(
  bank: Question[],
  panel: PanelId | 'All',
  level: Level | 'All',
  count: number,
  seed: string,
) {
  const pool = bank.filter(
    (q) => (panel === 'All' || q.panel === panel) && (level === 'All' || q.level === level),
  )
  return shuffled(pool, seeded(seed)).slice(0, Math.max(0, count))
}
export function correct(q: Pick<Question, 'answer'>, picks: number[]) {
  return picks.length === q.answer.length && q.answer.every((i) => picks.includes(i))
}
export function score(items: Pick<Question, 'answer'>[], picks: number[][]) {
  return {
    total: items.length,
    attempted: items.filter((_, i) => picks[i]?.length).length,
    right: items.filter((q, i) => correct(q, picks[i] ?? [])).length,
  }
}
