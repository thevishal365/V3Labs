import type { PanelRow } from './panels/engine'
// Percentages are positions on an illustrative track, never clinical scores.
export function indicator(r: PanelRow) {
  const ref = r.ref
  const label = [r.name, r.result, r.result === '—' ? '' : r.unit, r.flag, 'comparison', r.range]
    .filter(Boolean)
    .join(' · ')
  const value = Number(r.result)
  if (!Number.isFinite(value) || ref.kind === 'none' || ref.kind === 'expected')
    return { label, track: null }
  const clamp = (n: number) => Math.max(2, Math.min(98, n))
  if (ref.kind === 'limit') {
    const position = clamp(
      50 + (40 * (value - ref.threshold)) / Math.max(1, Math.abs(ref.threshold)),
    )
    return { label, track: { start: ref.operator.startsWith('<') ? 0 : 50, width: 50, position } }
  }
  const [low, high] = ref.bounds
  if (high <= low) return { label, track: null }
  return {
    label,
    track: { start: 25, width: 50, position: clamp(25 + (50 * (value - low)) / (high - low)) },
  }
}
