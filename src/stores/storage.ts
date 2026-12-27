import { seriesSchema } from '../core/trends'
import { z } from 'zod'
import { reportSchema, templates, type Report } from '../core/report'

export const storageKey = 'v3labs.v1'
const localSchema = z.strictObject({
  history: z.array(reportSchema),
  series: z.array(seriesSchema),
  theme: z.enum(['light', 'dark']),
  template: z.enum(templates),
  collapsed: z.boolean(),
})
export type LocalData = z.infer<typeof localSchema>
// Phase 1 already stored a panel discriminator. Read each record separately
// so one unreadable or newer panel never hides the rest of the library.
const envelope = z
  .object({
    history: z.array(z.unknown()),
    series: z.unknown().optional(),
  })
  .passthrough()
// Only the read view has fallbacks. Preserve unknown preference values on disk.
const persisted = envelope.extend({
  theme: localSchema.shape.theme.catch('light'),
  template: localSchema.shape.template.catch('Modern'),
  collapsed: localSchema.shape.collapsed.catch(false),
})
type StoragePort = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export function defaults(): LocalData {
  return { series: [], history: [], theme: 'light', template: 'Modern', collapsed: false }
}
export function readLocal(store?: StoragePort): LocalData | null {
  try {
    const raw = (store ?? localStorage).getItem(storageKey)
    if (raw !== null) {
      const data = persisted.parse(JSON.parse(raw))
      const history = data.history.flatMap((item) => {
        const parsed = reportSchema.safeParse(item)
        return parsed.success ? [parsed.data] : []
      })
      const series = (Array.isArray(data.series) ? data.series : []).flatMap((item) => {
        const r = seriesSchema.safeParse(item)
        return r.success ? [r.data] : []
      })
      return {
        history,
        series,
        theme: data.theme,
        template: data.template,
        collapsed: data.collapsed,
      }
    }
  } catch {
    return null
  }
  return defaults()
}
export function loadLocal(store?: StoragePort): LocalData {
  return readLocal(store) ?? defaults()
}

const preferences = localSchema.pick({ theme: true, collapsed: true, template: true }).partial()
export type Preferences = z.infer<typeof preferences>

// Keep the stored collections intact without revalidating every worksheet for a theme toggle.
export function writePreferences(changes: Preferences) {
  try {
    const raw = localStorage.getItem(storageKey)
    const data = raw === null ? defaults() : envelope.parse(JSON.parse(raw))
    if (data.series !== undefined && !Array.isArray(data.series)) return false
    localStorage.setItem(storageKey, JSON.stringify({ ...data, ...preferences.parse(changes) }))
    return true
  } catch {
    return false
  }
}
export function writeLocal(
  store: StoragePort | undefined,
  data: LocalData,
  edited: Preferences = {},
) {
  try {
    const destination = store ?? localStorage
    const raw = destination.getItem(storageKey)
    const original = raw === null ? null : envelope.parse(JSON.parse(raw))
    const protectedItems =
      original?.history.filter((item) => !reportSchema.safeParse(item).success) ?? []
    if (original?.series !== undefined && !Array.isArray(original.series)) return false
    const protectedSeries =
      original?.series?.filter((item) => !seriesSchema.safeParse(item).success) ?? []
    const checked = localSchema.parse(data)
    const preserve: Record<string, unknown> = {}
    for (const key of ['theme', 'template', 'collapsed'] as const) {
      if (
        original &&
        Object.hasOwn(original, key) &&
        !Object.hasOwn(edited, key) &&
        !localSchema.shape[key].safeParse(original[key]).success
      ) {
        preserve[key] = original[key]
      }
    }
    destination.setItem(
      storageKey,
      JSON.stringify({
        ...original,
        ...checked,
        ...preserve,
        series: [...checked.series, ...protectedSeries],
        history: [...checked.history, ...protectedItems],
      }),
    )
    return true
  } catch {
    return false
  }
}
export function clearLocal(store?: StoragePort) {
  try {
    const destination = store ?? localStorage
    destination.removeItem(storageKey)
    return true
  } catch {
    return false
  }
}
export function saveReport(history: Report[], report: Report) {
  return [reportSchema.parse(report), ...history.filter((item) => item.id !== report.id)]
}
