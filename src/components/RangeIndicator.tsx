import type { PanelRow } from '../core/panels/engine'
import { indicator } from '../core/indicator'

export function RangeIndicator({ row }: { row: PanelRow }) {
  const { label, track } = indicator(row)
  return (
    <span className="range-indicator" tabIndex={0} role="img" aria-label={label}>
      {track ? (
        <span className="scale">
          <i style={{ left: track.start + '%', width: track.width + '%' }} />
          <b style={{ left: track.position + '%' }} />
        </span>
      ) : (
        <span className="no-scale">
          {row.flag === 'Omitted'
            ? 'No estimate'
            : row.ref.kind === 'expected'
              ? 'Finding'
              : 'No interval'}
        </span>
      )}
      <span className="range-tip" aria-hidden="true">
        {label}
      </span>
    </span>
  )
}
