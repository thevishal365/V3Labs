import { create } from 'zustand'
import { z } from 'zod'
import { panelIds, type PanelId } from '../core/panels/registry'

export const learningKey = 'v3labs.learning.v1'
const count = z.number().int().nonnegative()
const timestamp = count.max(8640000000000000)
const log = z.strictObject({ label: z.string().min(1).max(180), at: timestamp })
const tally = z
  .strictObject({ id: z.string().min(1), panel: z.enum(panelIds), attempts: count, misses: count })
  .refine((t) => t.misses <= t.attempts)
const review = z.strictObject({ step: count.max(5), due: timestamp, reviews: count })
const stored = z.strictObject({
  version: z.literal(1),
  quizzes: count,
  stats: z.array(tally),
  recent: z.array(log).max(25),
  bookmarks: z.array(z.string()),
  revealed: z.array(z.string()),
  cards: z.record(z.string(), review),
})
export type Progress = z.infer<typeof stored>
type StoragePort = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export function blank(): Progress {
  return { version: 1, quizzes: 0, stats: [], recent: [], bookmarks: [], revealed: [], cards: {} }
}
function readState(store?: StoragePort) {
  try {
    const raw = (store ?? localStorage).getItem(learningKey)
    return { data: raw === null ? blank() : stored.parse(JSON.parse(raw)), failed: false }
  } catch {
    /* read-only fallback on unavailable or newer data */
  }
  return { data: blank(), failed: true }
}
export function loadLearning(store?: StoragePort): Progress {
  return readState(store).data
}
export function writeLearning(store: StoragePort | undefined, data: Progress) {
  try {
    const port = store ?? localStorage
    const raw = port.getItem(learningKey)
    if (raw !== null) stored.parse(JSON.parse(raw))
    port.setItem(learningKey, JSON.stringify(stored.parse(data)))
    return true
  } catch {
    return false
  }
}
export function resetLearning(store?: StoragePort) {
  try {
    ;(store ?? localStorage).removeItem(learningKey)
    return true
  } catch {
    return false
  }
}
export type Attempt = { id: string; panel: PanelId; hit: boolean }
export function record(
  progress: Progress,
  attempts: Attempt[],
  event?: { label: string; quiz?: boolean },
): Progress {
  const stats = new Map(progress.stats.map((s) => [s.id, s]))
  for (const { id, panel, hit } of attempts) {
    const old = stats.get(id)
    stats.set(id, {
      id,
      panel,
      attempts: (old?.attempts ?? 0) + 1,
      misses: (old?.misses ?? 0) + (hit ? 0 : 1),
    })
  }
  const recent = event
    ? [{ at: Date.now(), label: event.label }, ...progress.recent].slice(0, 25)
    : progress.recent
  return {
    ...progress,
    quizzes: progress.quizzes + (event?.quiz ? 1 : 0),
    recent,
    stats: [...stats.values()],
  }
}
export function summary(progress: Progress, subject?: PanelId) {
  const rows = progress.stats.filter((s) => !subject || s.panel === subject)
  const attempted = rows.reduce((n, s) => n + s.attempts, 0)
  const right = rows.reduce((n, s) => n + s.attempts - s.misses, 0)
  return { attempted, right, accuracy: attempted ? Math.round((100 * right) / attempted) : null }
}
export const ratings = ['Again', 'Good', 'Easy'] as const
export function schedule(
  old: z.infer<typeof review> | undefined,
  rating: (typeof ratings)[number],
  now = Date.now(),
) {
  const step = rating === 'Again' ? 0 : Math.min(5, (old?.step ?? 0) + (rating === 'Easy' ? 2 : 1))
  return {
    step,
    reviews: (old?.reviews ?? 0) + 1,
    due: now + (step === 0 ? 600000 : [0, 1, 3, 7, 14, 30][step] * 86400000),
  }
}
interface LearningStore {
  data: Progress
  failed: boolean
  pending: ((before: Progress) => Progress)[]
  change: (fn: (before: Progress) => Progress) => void
  bookmark: (id: string) => void
  reset: () => boolean
}
export const useLearning = create<LearningStore>((set, get) => ({
  ...readState(),
  pending: [],
  change(fn) {
    const fresh = readState()
    const pending = [...get().pending, fn]
    const data = fresh.failed
      ? fn(get().data)
      : pending.reduce((before, change) => change(before), fresh.data)
    const failed = fresh.failed || !writeLearning(undefined, data)
    set({ data, failed, pending: failed ? pending : [] })
  },
  bookmark(id) {
    const remove = get().data.bookmarks.includes(id)
    get().change((p) => ({
      ...p,
      bookmarks: remove ? p.bookmarks.filter((x) => x !== id) : [...new Set([...p.bookmarks, id])],
    }))
  },
  reset() {
    const ok = resetLearning()
    set({ data: blank(), failed: !ok, pending: [] })
    return ok
  },
}))
export function syncLearning() {
  function sync(e: StorageEvent) {
    if (e.key !== learningKey && e.key !== null) return
    const fresh = readState()
    const pending = e.newValue === null ? [] : useLearning.getState().pending
    if (fresh.failed && e.newValue !== null) useLearning.setState({ failed: true })
    else
      useLearning.setState({
        data: pending.reduce((before, change) => change(before), fresh.data),
        pending,
        failed: fresh.failed || pending.length > 0,
      })
  }
  window.addEventListener('storage', sync)
  return () => window.removeEventListener('storage', sync)
}
