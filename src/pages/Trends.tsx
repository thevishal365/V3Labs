import { useMemo, useState } from 'react'
import {
  LineChart,
  Line,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'
import { Save, ChartNoAxesCombined, Trash2 } from 'lucide-react'
import { makeSeries, patterns, type Series } from '../core/trends'
import { registry, getProfile, type PanelId } from '../core/panels/registry'
import { panelRows, type PanelRow } from '../core/panels/engine'
import { useWorkspace } from '../stores/workspace'
import { PanelSelect } from '../components/PanelSelect'
import { EducationMark, Flag } from '../features/templates/Worksheet'
import { invalid } from '../features/templates/content'
import { Modal } from '../components/Modal'

type Settings = Pick<Series, 'panel' | 'profile' | 'parameter' | 'pattern' | 'spacing' | 'count'>
function initial(panel: PanelId): Settings {
  const p = registry[panel].profiles[0]
  return {
    panel,
    profile: p.id,
    parameter: p.fields.find((f) => !f.options)!.id,
    pattern: 'Ascending',
    count: 7,
    spacing: 7,
  }
}
function Trace({ rows, spacing }: { rows: PanelRow[]; spacing: number }) {
  const r = rows[0]
  const data = rows.map((row, i) => ({
    day: i * spacing,
    value: row.flag === 'Omitted' ? null : Number(row.result),
  }))
  const ref = r.ref
  const bounds = ref.kind === 'interval' ? ref.bounds : ref.kind === 'limit' ? [ref.threshold] : []
  const domain = [...data.flatMap((d) => (d.value === null ? [] : [d.value])), ...bounds]
  const low = Math.min(...domain),
    high = Math.max(...domain)
  if (!domain.length) domain.push(0, 1)
  const pad = Math.max((high - low) * 0.12, 10 ** -r.precision)
  return (
    <section className="series-chart">
      <h3>
        {r.name} {r.unit && '(' + r.unit + ')'}
      </h3>
      <p className="hint">
        {ref.kind === 'limit'
          ? 'Decision limit'
          : ref.kind === 'interval'
            ? 'Shaded interval'
            : ref.kind === 'none'
              ? 'No comparator'
              : 'Expected finding'}{' '}
        · {r.range} {r.unit}
      </p>
      {r.options ? (
        <div className="finding-strip">
          {rows.map((row, i) => (
            <div key={i}>
              <small>Day {spacing * i}</small>
              <strong>{row.result}</strong>
              <Flag flag={row.flag} />
            </div>
          ))}
        </div>
      ) : (
        <div className="chart-box">
          <ResponsiveContainer
            width="100%"
            height="100%"
            minWidth={0}
            initialDimension={{ width: 500, height: 250 }}
          >
            <LineChart
              data={data}
              margin={{ left: 0, right: 22, top: 16, bottom: 4 }}
              aria-label={r.name + ' synthetic observations'}
            >
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--muted)', fontSize: 11 }}
                tickFormatter={(v) => 'D' + v}
                minTickGap={18}
              />
              <YAxis
                domain={[Math.max(0, low - pad), high + pad]}
                width={60}
                tickCount={5}
                tickFormatter={(v) => String(Number(Number(v).toFixed(r.precision + 1)))}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--muted)', fontSize: 11 }}
              />
              {ref.kind === 'interval' && (
                <ReferenceArea
                  y1={ref.bounds[0]}
                  y2={ref.bounds[1]}
                  fill="var(--teal)"
                  fillOpacity={0.13}
                />
              )}
              {ref.kind === 'limit' && (
                <ReferenceLine y={ref.threshold} stroke="var(--caution)" strokeDasharray="5 4" />
              )}
              <Tooltip
                labelFormatter={(v) => 'Day ' + v}
                contentStyle={{
                  background: 'var(--surface)',
                  borderColor: 'var(--edge)',
                  borderRadius: 8,
                }}
                formatter={(v) => [Number(v).toFixed(r.precision) + ' ' + r.unit, r.abbr]}
              />
              <Line
                dataKey="value"
                type="linear"
                isAnimationActive={false}
                stroke="var(--link)"
                strokeWidth={2.4}
                dot={{ r: 3.5, strokeWidth: 2, fill: 'var(--surface)' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      {!r.options && (
        <details open>
          <summary>Observation values</summary>
          <div className="point-list">
            {rows.map((row, i) => (
              <div key={i}>
                <small>Day {spacing * i}</small>
                <strong>{row.result}</strong>
                <Flag flag={row.flag} />
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  )
}
function SeriesView({ series }: { series: Series }) {
  const { panel, profile, parameter, spacing } = series
  const fields = getProfile(panel, profile).fields
  const [selected, select] = useState([parameter])
  const observations = useMemo(
    () => series.samples.map((s) => panelRows(panel, profile, s)),
    [series, panel, profile],
  )
  return (
    <>
      <div className="series-summary">
        <h2>{registry[panel].title}</h2>
        <p>
          {getProfile(panel, profile).name} · {series.pattern}{' '}
          {fields.find((f) => f.id === parameter)?.abbr} · {series.count} samples every {spacing}{' '}
          {spacing === 1 ? 'day' : 'days'}
        </p>
      </div>
      <fieldset className="plot-choices">
        <legend>Show parameters</legend>
        {fields.map((f) => (
          <button
            key={f.id}
            type="button"
            title={f.name}
            aria-pressed={selected.includes(f.id)}
            disabled={selected.length === 1 && selected.includes(f.id)}
            onClick={() =>
              select(
                selected.includes(f.id)
                  ? selected.filter((id) => id !== f.id)
                  : [...selected, f.id],
              )
            }
          >
            {f.abbr}
          </button>
        ))}
      </fieldset>
      {selected.map((id) => (
        <Trace
          key={id}
          rows={observations.map((rows) => rows.find((r) => r.id === id)!)}
          spacing={spacing}
        />
      ))}
    </>
  )
}
export default function Trends() {
  const { series, update, storageError } = useWorkspace()
  const [config, set] = useState(() => initial('cbc'))
  const [active, show] = useState(() => makeSeries(config))
  const [remove, confirm] = useState<Series | null>(null)
  const [error, notify] = useState('')
  const [revision, refresh] = useState(0)
  const panel = registry[config.panel]
  const fields = getProfile(config.panel, config.profile).fields
  const saved = series.some((s) => s.id === active.id)
  function open(s: Series) {
    const { panel, profile, pattern, parameter, count, spacing } = s
    set({ panel, profile, pattern, parameter, count, spacing })
    refresh(revision + 1)
    show(s)
    notify('')
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Trend Simulator</h1>
          <p>
            Explore synthetic observations. Patterns do not predict disease progression or treatment
            response.
          </p>
        </div>
      </div>
      <div className="generator-grid trend-grid">
        <div>
          <form
            key={revision}
            className="panel form-block series-form"
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              try {
                open(
                  makeSeries({
                    ...config,
                    count: Number(data.get('count')),
                    spacing: Number(data.get('spacing')),
                  }),
                )
              } catch {
                notify('Unable to create this series. Check the settings and try again.')
              }
            }}
          >
            <h2>Simulation settings</h2>
            <PanelSelect
              value={config.panel}
              change={(p) => set({ ...config, ...initial(p), pattern: config.pattern })}
            />
            {panel.profiles.length > 1 && (
              <label>
                Reference profile
                <select
                  value={config.profile}
                  onChange={(e) => {
                    const profile = e.target.value
                    const choices = getProfile(config.panel, profile).fields.filter(
                      (f) => !f.options,
                    )
                    set({
                      ...config,
                      profile,
                      parameter:
                        choices.find((f) => f.id === config.parameter)?.id ?? choices[0].id,
                    })
                  }}
                >
                  {panel.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.basic ? 'Basic · ' : ''}
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Pattern parameter
              <select
                value={config.parameter}
                onChange={(e) => set({ ...config, parameter: e.target.value })}
              >
                {fields
                  .filter((f) => !f.options)
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Pattern
              <select
                value={config.pattern}
                onChange={(e) => set({ ...config, pattern: e.target.value as Settings['pattern'] })}
              >
                {patterns.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Observations
                <input
                  name="count"
                  type="number"
                  min={3}
                  max={24}
                  required
                  defaultValue={config.count}
                />
              </label>
              <label>
                Days apart
                <input
                  type="number"
                  name="spacing"
                  min={1}
                  max={365}
                  required
                  defaultValue={config.spacing}
                />
              </label>
            </div>
            <p className="hint">
              3–24 samples, 1–365 days apart. The pattern applies to one numeric parameter. Other
              results follow the selected samples.
            </p>
            <button className="btn primary w-full">
              <ChartNoAxesCombined size={17} />
              Generate series
            </button>
            {error && <p role="alert">{error}</p>}
          </form>
          <section className="panel saved-series">
            <h2>Saved series</h2>
            {!series.length && (
              <p className="hint">Saved simulations appear here on this device.</p>
            )}
            {series.map((s) => (
              <div key={s.id}>
                <strong>
                  {registry[s.panel].short} ·{' '}
                  {getProfile(s.panel, s.profile).fields.find((f) => f.id === s.parameter)?.abbr} ·{' '}
                  {s.pattern}
                </strong>
                <small>
                  {s.count} observations · {s.spacing} d apart ·{' '}
                  {new Date(s.created).toLocaleString('en-GB')}
                </small>
                <div className="flex items-center justify-between">
                  <button className="text-link" onClick={() => open(s)}>
                    Open series
                  </button>
                  <button
                    className="icon-btn destructive"
                    aria-label="Delete series"
                    onClick={() => confirm(s)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
        <section className="panel analysis-panel">
          <EducationMark />
          <div className="series-save">
            <button
              className="btn"
              disabled={saved && !storageError}
              onClick={() =>
                update(({ series }) => ({
                  series: [active, ...series.filter((s) => s.id !== active.id)],
                }))
              }
            >
              <Save size={16} />
              {saved ? (storageError ? 'Retry save' : 'Saved') : 'Save series'}
            </button>
          </div>
          <SeriesView key={active.id} series={active} />
          <p className="analysis-note">{invalid}</p>
        </section>
      </div>
      {remove && (
        <Modal title="Delete saved series?" close={() => confirm(null)}>
          <p className="modal-body">
            Remove this simulation from local storage? The current chart will remain visible.
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => confirm(null)}>
              Cancel
            </button>
            <button
              className="btn danger"
              onClick={() => {
                update(({ series }) => ({ series: series.filter((s) => s.id !== remove.id) }))
                confirm(null)
              }}
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
