import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeftRight } from 'lucide-react'
import { useWorkspace } from '../stores/workspace'
import { getProfile, registry } from '../core/panels/registry'
import { compareReports } from '../core/comparison'
import { EducationMark, Flag } from '../features/templates/Worksheet'
import { invalid } from '../features/templates/content'
import type { Report } from '../core/report'
import type { PanelRow } from '../core/panels/engine'

function Result({ row }: { row: PanelRow }) {
  return (
    <div className="compare-value">
      <div>
        <strong>
          {row.result} {row.result !== '—' && row.unit}
        </strong>
        <small>{row.range}</small>
      </div>
      <Flag flag={row.flag} />
    </div>
  )
}
export default function Comparison() {
  const history = useWorkspace((s) => s.history)
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const a =
    history.find((r) => r.id === left) ??
    history.find((r) => history.some((other) => other.panel === r.panel && r !== other)) ??
    history[0]
  const b =
    history.find((r) => r.id === right && r !== a) ??
    history.find((r) => r.panel === a?.panel && r !== a) ??
    history.find((r) => r !== a)
  const pairs = a && b ? compareReports(a, b) : []
  function picker(r: Report, label: string, select: (id: string) => void) {
    return (
      <label>
        {label}
        <select value={r.id} onChange={(e) => select(e.target.value)}>
          {history.map((item) => (
            <option key={item.id} value={item.id} disabled={label === 'Report B' && item === a}>
              {registry[item.panel].short} · {item.id} ·{' '}
              {new Date(item.created).toLocaleDateString('en-GB')}
            </option>
          ))}
        </select>
        <small>{getProfile(r.panel, r.profile).name}</small>
      </label>
    )
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Report Comparison</h1>
          <p>
            Compare two saved samples. A simulated change cannot show clinical improvement or
            deterioration.
          </p>
        </div>
      </div>
      {a && b ? (
        <section className="panel analysis-panel">
          <EducationMark />
          <div className="compare-select">
            {picker(a, 'Report A', (id) => {
              setLeft(id)
              setRight('')
            })}
            <button
              className="icon-btn"
              aria-label="Swap reports"
              title="Swap reports"
              onClick={() => {
                setLeft(b.id)
                setRight(a.id)
              }}
            >
              <ArrowLeftRight size={18} />
            </button>
            {picker(b, 'Report B', setRight)}
          </div>
          {pairs.length ? (
            <>
              <p className="hint">Showing {pairs.length} shared parameters with matching units.</p>
              <div className="comparison-row compare-head">
                <span>Parameter</span>
                <span>Report A</span>
                <span>Report B</span>
                <span>Difference</span>
              </div>
              {pairs.map(({ a, b, change }) => (
                <div key={a.id} className="comparison-row">
                  <div>
                    <strong>{a.abbr}</strong>
                    <small>{a.name}</small>
                  </div>
                  <div>
                    <small className="mobile-label">Report A</small>
                    <Result row={a} />
                  </div>
                  <div>
                    <small className="mobile-label">Report B</small>
                    <Result row={b} />
                  </div>
                  <div>
                    {change === null ? (
                      'Unavailable'
                    ) : change.changed !== undefined ? (
                      <strong>{change.changed ? 'Changed' : 'Unchanged'}</strong>
                    ) : (
                      <>
                        <strong>
                          {change.absolute?.toFixed(a.precision)} {a.unit}
                        </strong>
                        <small>
                          {change.percentage == null
                            ? '% unavailable'
                            : (change.percentage > 0 ? '+' : '') +
                              Number(change.percentage.toFixed(2)) +
                              '%'}
                        </small>
                      </>
                    )}
                    <small>{a.flag === b.flag ? 'Same status' : a.flag + ' → ' + b.flag}</small>
                  </div>
                </div>
              ))}
              <p className="analysis-note">
                Difference shows the absolute gap. Percentage change uses A as the baseline.
                Percentages are omitted for zero baselines, pH, specific gravity, findings and
                missing estimates. Each status uses its own profile.
              </p>
            </>
          ) : (
            <div className="empty">
              <h2>Different panels</h2>
              <p>Choose two reports of the same type to compare matching parameters and units.</p>
            </div>
          )}
          <p className="analysis-note">{invalid}</p>
        </section>
      ) : (
        <section className="panel empty">
          <h2>Save two reports to compare</h2>
          <p>Choose the same report type and generate a new sample for each save.</p>
          <Link className="btn primary mt-4" to="/generator">
            Open generator
          </Link>
        </section>
      )}
    </>
  )
}
