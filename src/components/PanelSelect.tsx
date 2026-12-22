import { registry, panelIds, type PanelId } from '../core/panels/registry'
export function PanelSelect({ value, change }: { value: PanelId; change: (id: PanelId) => void }) {
  return (
    <label className="panel-select">
      Report type
      <select value={value} onChange={(e) => change(e.target.value as PanelId)}>
        {panelIds.map((id) => (
          <option key={id} value={id}>
            {registry[id].title}
          </option>
        ))}
      </select>
    </label>
  )
}
