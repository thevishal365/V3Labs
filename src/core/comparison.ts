import { panelRows, type PanelRow } from './panels/engine'
import type { Report } from './report'

export function differenceOf(a: PanelRow, b: PanelRow) {
  if (
    a.id !== b.id ||
    a.kind !== b.kind ||
    a.unit !== b.unit ||
    a.result === '—' ||
    b.result === '—'
  )
    return null
  if (a.options || b.options)
    return a.options && b.options ? { changed: a.result !== b.result } : null
  const x = Number(a.result),
    y = Number(b.result)
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const delta = Number((y - x).toFixed(Math.max(a.precision, b.precision)))
  return {
    absolute: Math.abs(delta),
    percentage: x === 0 || ['ph', 'sg'].includes(a.id) ? null : (100 * delta) / x,
  }
}
export function compareReports(left: Report, right: Report) {
  if (left.panel !== right.panel) return []
  const second = panelRows(right.panel, right.profile, right.values)
  return panelRows(left.panel, left.profile, left.values).flatMap((a) => {
    const b = second.find((r) => r.id === a.id && r.kind === a.kind && r.unit === a.unit)
    return b ? [{ a, b, change: differenceOf(a, b) }] : []
  })
}
