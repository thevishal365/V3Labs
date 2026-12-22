import { TemplatePicker } from '../features/templates/Preview'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ClipboardList,
  FlaskConical,
  History,
  PanelsTopLeft,
  Trash2,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react'
import { useWorkspace } from '../stores/workspace'
import { newPanelReport, templates, type Report } from '../core/report'
import { registry, getProfile, type PanelId } from '../core/panels/registry'
import { formatRef } from '../core/panels/model'
import { PanelDirectory } from '../components/PanelDirectory'
import { PanelSelect } from '../components/PanelSelect'
import { Modal } from '../components/Modal'
import { Choice } from '../components/common'
import { Worksheet } from '../features/templates/Worksheet'
import { qualification } from '../features/templates/content'

function Heading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  )
}

function SavedList({ limit }: { limit?: number }) {
  const { history, open, update } = useWorkspace()
  const [remove, setRemove] = useState<Report | null>(null)
  const navigate = useNavigate()
  if (!history.length)
    return (
      <div className="empty">
        <div className="empty-icon">
          <ClipboardList />
        </div>
        <h2>No saved reports</h2>
        <p>Choose Save report in the generator to keep a worksheet here.</p>
        <Link to="/generator" className="text-link">
          Open generator <ArrowRight size={16} />
        </Link>
      </div>
    )
  return (
    <ul className="history">
      {history.slice(0, limit).map((report) => (
        <li key={report.id}>
          <div className="flex-1">
            <strong>{report.id}</strong>
            <p>
              {registry[report.panel].short} · {getProfile(report.panel, report.profile).name} ·{' '}
              {report.template}
            </p>
          </div>
          <time dateTime={report.created}>
            {new Date(report.created).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </time>
          <button
            className="btn"
            onClick={() => {
              open(report)
              navigate('/generator')
            }}
          >
            Open report
          </button>
          <button
            className="icon-btn destructive"
            aria-label={'Delete ' + report.id}
            onClick={() => setRemove(report)}
          >
            <Trash2 size={17} />
          </button>
        </li>
      ))}
      {remove && (
        <li>
          <Modal title="Delete report?" close={() => setRemove(null)}>
            <p className="modal-body">This removes {remove.id} from this browser’s history.</p>
            <div className="modal-actions">
              <button className="btn" onClick={() => setRemove(null)}>
                Cancel
              </button>
              <button
                className="btn danger"
                onClick={() => {
                  update(({ history }) => ({ history: history.filter((r) => r.id !== remove.id) }))
                  setRemove(null)
                }}
              >
                Delete report
              </button>
            </div>
          </Modal>
        </li>
      )}
    </ul>
  )
}
export function Dashboard() {
  const { history, template, base } = useWorkspace()
  const count = getProfile(base.panel, base.profile).fields.length
  return (
    <>
      <Heading title="Dashboard" subtitle="Your workspace for synthetic lab reports." />
      <section className="panel dashboard-start">
        <div className="empty-icon">
          <FlaskConical />
        </div>
        <div className="flex-1">
          <h2>{registry[base.panel].title}</h2>
          <p>
            Current draft · {base.id} · {count} {count === 1 ? 'parameter' : 'parameters'}
          </p>
        </div>
        <Link className="btn primary" to="/generator">
          Launch Generator <ArrowRight size={16} />
        </Link>
      </section>
      <section className="panel dash-directory">
        <h2>Start a new report</h2>
        <PanelDirectory />
      </section>
      <div className="quick-links">
        {(
          [
            ['/templates', PanelsTopLeft, 'Report Templates', template + ' default'],
            ['/history', History, 'Report History', history.length + ' saved'],
            ['/sources', BookOpen, 'Scientific Sources', 'Intervals and formulas'],
          ] as const
        ).map(([path, Icon, label, text]) => (
          <Link className="panel" key={path} to={path}>
            <Icon size={21} />
            <div>
              <strong>{label}</strong>
              <p>{text}</p>
            </div>
            <ArrowUpRight size={17} />
          </Link>
        ))}
      </div>
      <section className="panel">
        <div className="panel-title">
          <h2>Recently saved</h2>
          <Link className="text-link" to="/history">
            View history <ArrowRight size={15} />
          </Link>
        </div>
        <SavedList limit={4} />
      </section>
    </>
  )
}
export function HistoryPage() {
  return (
    <>
      <Heading
        title="Report History"
        subtitle="Saved worksheets are stored only in this browser. Opening one replaces your current draft."
      />
      <section className="panel">
        <SavedList />
      </section>
    </>
  )
}

export function Templates() {
  const { template, update, base } = useWorkspace()
  const [layout, choose] = useState(template)
  const [all, showAll] = useState(false)
  const [sample, setSample] = useState(() =>
    newPanelReport(base.panel, base.profile, 'within', 'Modern'),
  )
  return (
    <>
      <Heading
        title="Report Templates"
        subtitle="Preview the same sample in six styles. Choose a layout for the current worksheet and future reports."
      />
      <PanelSelect
        value={sample.panel}
        change={(id) => setSample(newPanelReport(id, undefined, 'within', 'Modern'))}
      />
      <section className="gallery-tools">
        <TemplatePicker
          value={layout}
          change={(t) => {
            choose(t)
            showAll(false)
          }}
        />
        <button className="text-link" onClick={() => showAll(!all)}>
          {all ? 'Show selected layout' : 'Show all layouts'}
        </button>
      </section>
      <div className={'template-grid' + (all ? '' : ' single-layout')}>
        {(all ? templates : [layout]).map((t) => (
          <section key={t}>
            <div className="panel-title">
              <h2>{t}</h2>
              <button
                className="btn"
                aria-pressed={template === t && base.template === t}
                onClick={() => {
                  update({ template: t })
                  if (base.template !== t)
                    useWorkspace.getState().edit({ base: { ...base, template: t } })
                }}
              >
                {template === t && base.template === t ? (
                  <>
                    <Check size={15} /> Selected
                  </>
                ) : (
                  'Use ' + t
                )}
              </button>
            </div>
            <Worksheet report={{ ...sample, template: t }} />
          </section>
        ))}
      </div>
      <Link to="/generator" className="btn primary mt-6">
        Open generator <ArrowRight size={16} />
      </Link>
    </>
  )
}

export function SettingsPage() {
  const { theme, template, update, clear, base } = useWorkspace()
  const [confirm, setConfirm] = useState(false)
  const [message, setMessage] = useState('')
  return (
    <>
      <Heading title="Settings" subtitle="Manage preferences and data on this device." />
      <section className="panel settings">
        <div>
          <div>
            <h2>Appearance</h2>
            <p>Choose a workspace theme.</p>
          </div>
          <Choice
            label="Theme"
            options={['Light', 'Dark'] as const}
            value={theme === 'light' ? 'Light' : 'Dark'}
            change={(v) => update({ theme: v === 'Light' ? 'light' : 'dark' })}
          />
        </div>
        <div>
          <div>
            <h2>Report style</h2>
            <p>Apply to this draft and new reports.</p>
          </div>
          <TemplatePicker
            value={template}
            change={(v) => {
              update({ template: v })
              if (base.template !== v)
                useWorkspace.getState().edit({ base: { ...base, template: v } })
            }}
          />
        </div>
        <div>
          <div>
            <h2>Local data</h2>
            <p>
              Remove saved reports, trend series, learning progress, the working draft and
              preferences. Downloaded files stay on your device.
            </p>
          </div>
          <button className="btn destructive" onClick={() => setConfirm(true)}>
            <Trash2 size={16} /> Clear local data
          </button>
        </div>
      </section>
      <p className="mt-4" role="status">
        {message}
      </p>
      {confirm && (
        <Modal title="Clear local data?" close={() => setConfirm(false)}>
          <p className="modal-body">
            All V3Labs reports, trend series, learning progress and preferences in this browser will
            be removed. This cannot be undone.
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              className="btn danger"
              onClick={() => {
                setMessage(
                  clear()
                    ? 'Local data cleared.'
                    : 'This tab was cleared. Browser storage could not be cleared.',
                )
                setConfirm(false)
              }}
            >
              Clear data
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

export function Sources() {
  const [id, select] = useState<PanelId>(useWorkspace((s) => s.base.panel))
  const panel = registry[id]
  const fields = panel.profiles[0].fields
  const computed = fields.filter((f) => f.calc)
  return (
    <>
      <Heading
        title="Scientific Sources"
        subtitle="Review the profiles, comparison rules and sources for each worksheet."
      />
      <PanelSelect value={id} change={select} />
      <article className="panel prose source-panel">
        <h2>{panel.title}</h2>
        <p>
          {panel.note} {qualification}
        </p>
        <p>{panel.review}.</p>
        <table className="results" aria-label="Panel comparisons">
          <thead>
            <tr>
              <th>Test</th>
              <th>Unit</th>
              {panel.profiles.map((p) => (
                <th key={p.id}>
                  {panel.profiles.length > 1
                    ? p.id === 'male'
                      ? 'Male'
                      : 'Female'
                    : id === 'lipid'
                      ? 'Cutoff'
                      : 'Reference'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map((f, i) => (
              <tr key={f.id}>
                <th scope="row" title={f.name}>
                  {f.abbr}
                </th>
                <td>{f.unit || '—'}</td>
                {panel.profiles.map((p) => (
                  <td key={p.id}>{formatRef(p.fields[i])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          {panel.profiles.map((p) => p.name).join(' / ')}.{' '}
          {id === 'lipid'
            ? 'These cutoffs use strict inequalities. A result exactly at a cutoff falls outside the comparison.'
            : 'Interval endpoints are included.'}
          {fields.some((f) => f.ref.kind === 'expected') &&
            ' Descriptive findings must match the listed description.'}
        </p>
        {computed.length > 0 && (
          <>
            <h2>Calculated results</h2>
            <div className="flex flex-wrap gap-2">
              {computed.map((f) => (
                <div key={f.id} className="formula">
                  {f.abbr} = {f.calc?.formula}
                </div>
              ))}
            </div>
            <p className="mt-4">
              Calculations use the displayed input units. The worksheet rounds each result to its
              display precision before comparison.
            </p>
          </>
        )}
        <h2>Reading list</h2>
        <p>
          These external sources open on request. Some publishers may ask you to verify your
          browser.
        </p>
        {panel.sources.map((s) => (
          <a className="reading" key={s.url} href={s.url} target="_blank" rel="noreferrer">
            <span>
              {s.title}
              <small>{s.topic}</small>
            </span>
            <ExternalLink size={16} />
          </a>
        ))}
      </article>
    </>
  )
}

export function About() {
  return (
    <>
      <Heading title="About V3Labs" subtitle="Generate. Analyze. Learn." />
      <article className="panel prose">
        <h2>Synthetic Medical Report Generator</h2>
        <p>
          V3Labs helps medical laboratory students and educators work with fictional reports across
          eight lab panels. Practice interpreting results or prepare a classroom exercise.
        </p>
        <h2>For education only</h2>
        <p>
          Random examples demonstrate calculations and interval flags. They do not model a
          population or establish whether a set of values is physiologically plausible. Never use a
          worksheet to diagnose a condition or make a clinical or official decision.
        </p>
        <Link to="/sources" className="text-link">
          Review scientific sources <ArrowRight size={16} />
        </Link>
        <h2 className="flex items-center gap-2">
          <ShieldCheck size={20} /> Privacy
        </h2>
        <p>
          Keep all entries fictional. Calculations, saved reports and PDF export run locally. There
          are no accounts, trackers or data uploads. Anyone with access to this browser profile can
          view saved reports. Clear them from Settings on shared devices.
        </p>
        <Link className="text-link" to="/settings">
          Manage local data <ArrowRight size={16} />
        </Link>
        <h2>Open source credits</h2>
        <p>
          {import.meta.env.PROD && (
            <>
              <a className="text-link" href="/third-party-licenses.txt">
                Bundled software licenses
              </a>
              {' · '}
            </>
          )}
          <a className="text-link" href="/notices.txt">
            Font and additional notices
          </a>
        </p>
      </article>
    </>
  )
}
