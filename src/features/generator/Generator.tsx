import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  Download,
  RotateCcw,
  Save,
  Shuffle,
  SlidersHorizontal,
  Lock,
  LockOpen,
  Undo2,
  Redo2,
  LoaderCircle,
  ChevronsUpDown,
} from 'lucide-react'
import { useWorkspace } from '../../stores/workspace'
import { saveReport } from '../../stores/storage'
import { PanelDirectory } from '../../components/PanelDirectory'
import { Modal } from '../../components/Modal'
import { registry, getProfile } from '../../core/panels/registry'
import { newPanelReport, reportSchema } from '../../core/report'
import { toDraft, parseDraft } from '../../core/panels/engine'
import { Choice } from '../../components/common'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs'
import { Preview } from '../templates/Preview'
import { Seed } from './Seed'

const narrow = window.matchMedia('(max-width: 959px)')
function subscribe(listener: () => void) {
  narrow.addEventListener('change', listener)
  return () => narrow.removeEventListener('change', listener)
}

export default function Generator() {
  const {
    base,
    edit: change,
    locks,
    seedInput,
    step,
    past,
    future,
    replace,
    draft,
    mode,
    open,
    history,
    revision,
    saved: markSaved,
    update,
    storageError,
    template: defaultTemplate,
  } = useWorkspace()
  const [tab, setTab] = useState('configure')
  const [notice, setNotice] = useState('')
  const [answers, setAnswers] = useState(false)
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || document.querySelector('dialog[open]')) return
      const key = e.key.toLowerCase()
      if (key !== 'z' && key !== 'y') return
      e.preventDefault()
      step(key === 'y' || e.shiftKey ? 1 : -1)
      setNotice('')
      setAnswers(false)
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [step])
  const [busy, setBusy] = useState(false)
  const mobile = useSyncExternalStore(subscribe, () => narrow.matches)
  const [choosing, setChoosing] = useState(false)
  const panel = registry[base.panel]
  const profile = getProfile(base.panel, base.profile)
  const fields = profile.fields.filter((f) => !f.calc)
  const calculations = profile.fields.filter((f) => f.calc).map((f) => f.abbr)
  const guided = panel.modeLabel ?? 'Within range'
  const { values, errors } = parseDraft(base.panel, base.profile, draft)
  const report = values ? { ...base, values, locks } : null
  const saved =
    !!report &&
    history.some(
      (r) =>
        r.id === report.id &&
        r.created === report.created &&
        r.profile === report.profile &&
        r.template === report.template &&
        r.panel === report.panel &&
        (r.locks ?? []).join() === locks.join() &&
        fields.every(({ id }) => r.values[id] === report.values[id]),
    )
  function generate(profile: string) {
    if (!values && locks.length) {
      setNotice('Correct the highlighted inputs before regenerating with locks.')
      return
    }
    const fixed = Object.fromEntries(locks.map((id) => [id, values![id]]))
    try {
      replace(
        newPanelReport(
          base.panel,
          profile,
          mode,
          defaultTemplate,
          seedInput.trim() || undefined,
          fixed,
        ),
      )
      setAnswers(false)
      setNotice('Generated a new sample.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Generation failed. Check the inputs.')
    }
  }
  function lock(next: string[]) {
    change({ locks: next })
    setNotice('')
  }
  function undo(direction: -1 | 1) {
    step(direction)
    setAnswers(false)
    setNotice('')
  }
  function reset() {
    const restored = toDraft(base.panel, base.profile, base.values)
    for (const id of locks) restored[id] = draft[id]
    if (!parseDraft(base.panel, base.profile, restored).values) {
      setNotice('Reset conflicts with the locked values. Unlock a parameter and try again.')
      return
    }
    change({ draft: restored })
    setNotice(locks.length ? 'Unlocked parameters reset.' : 'Parameters reset.')
  }
  function save() {
    if (!report) return
    let conflict = false
    const ok = update(({ history }) => {
      const latest = history.find((r) => r.id === report.id)
      if (latest && JSON.stringify(latest) !== JSON.stringify(revision)) {
        conflict = true
        return {}
      }
      return { history: saveReport(history, report) }
    })
    if (conflict) {
      setNotice(
        'This report changed in another tab. Reopen it from Report History before updating. Your draft is unchanged.',
      )
      return
    }
    markSaved(reportSchema.parse(report))
    setNotice(ok ? 'Saved to report history.' : 'Kept in this tab only.')
  }
  async function download() {
    if (!report) return
    setNotice('')
    setBusy(true)
    try {
      const { downloadPdf } = await import('../templates/PdfWorksheet')
      await downloadPdf(report, report.template === 'Exam' && answers)
      setNotice('PDF download started for ' + report.id + '.')
    } catch {
      setNotice('PDF export failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  const controls = (
    <section className="panel controls">
      <div className="section-title">
        <SlidersHorizontal size={18} /> <h2>Configuration</h2>
      </div>
      <div className="form-block">
        <div className="type-label">Report type</div>
        <button
          className="type-button"
          aria-label={'Choose report type, currently ' + panel.title}
          aria-haspopup="dialog"
          onClick={() => setChoosing(true)}
        >
          {panel.title}
          <ChevronsUpDown size={16} />
        </button>
        {panel.profiles.length > 1 ? (
          <>
            <label htmlFor="profile">Reference profile</label>
            <select id="profile" value={base.profile} onChange={(e) => generate(e.target.value)}>
              {panel.profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.basic ? 'Basic · ' : ''}
                  {p.name}
                </option>
              ))}
            </select>
            <p className="hint">
              {profile.fields.length} parameters · Changing profile starts a new sample.
            </p>
          </>
        ) : (
          <p className="hint">{profile.name}</p>
        )}
        <div className="field-name">Generation mode</div>
        <Choice
          label="Generation mode"
          options={['Random', guided]}
          value={mode === 'random' ? 'Random' : guided}
          change={(v) => {
            change({ mode: v === 'Random' ? 'random' : 'within' })
            setNotice('')
          }}
        />
        <Seed />
        <button
          className="btn primary w-full"
          disabled={locks.length === fields.length}
          onClick={() => generate(base.profile)}
        >
          <Shuffle size={17} /> Generate report
        </button>
      </div>
      <div className="parameters">
        <div className="flex items-center justify-between">
          <h3>Parameters</h3>
          <button className="text-link" aria-label="Reset parameters" onClick={reset}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
        <div className="lock-actions">
          <button
            className="text-link"
            disabled={!values || locks.length === fields.length}
            onClick={() => lock(fields.map((f) => f.id))}
          >
            Lock all
          </button>
          <button className="text-link" disabled={!locks.length} onClick={() => lock([])}>
            Unlock all
          </button>
          <span>{locks.length} locked</span>
        </div>
        {fields.map((p, index) => {
          const id = p.id
          const locked = locks.includes(id)
          function edit(value: string) {
            change({ draft: { ...draft, [id]: value } })
            setNotice('')
          }
          return (
            <div key={id}>
              {p.group !== fields[index - 1]?.group && <h4 className="input-group">{p.group}</h4>}
              {id === 'neut' && (
                <p className="hint" aria-live="polite">
                  Total{' '}
                  {fields
                    .filter((f) => f.group === p.group)
                    .reduce((n, f) => n + (Number(draft[f.id]) || 0), 0)}
                  % of 100%
                </p>
              )}
              <div
                className={'field-row' + (locked ? ' locked' : '') + (p.options ? ' finding' : '')}
              >
                <label htmlFor={id} title={p.name}>
                  {p.abbr}
                </label>
                {p.options ? (
                  <select
                    id={id}
                    disabled={locked}
                    aria-label={p.name}
                    value={draft[id]}
                    onChange={(e) => edit(e.target.value)}
                  >
                    {p.options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <>
                    <input
                      id={id}
                      disabled={locked}
                      aria-label={p.name}
                      aria-invalid={!!errors[id]}
                      aria-describedby={id + '-unit' + (errors[id] ? ' ' + id + '-error' : '')}
                      inputMode={p.precision ? 'decimal' : 'numeric'}
                      autoComplete="off"
                      value={draft[id]}
                      onChange={(e) => edit(e.target.value)}
                    />
                    <span id={id + '-unit'}>{p.unit}</span>
                  </>
                )}
                <button
                  className="icon-btn lock-btn"
                  disabled={!locked && !values}
                  title={(locked ? 'Unlock ' : 'Lock ') + p.name}
                  aria-label={(locked ? 'Unlock ' : 'Lock ') + p.name}
                  aria-pressed={locked}
                  onClick={() => lock(locked ? locks.filter((k) => k !== id) : [...locks, id])}
                >
                  {locked ? <Lock size={15} /> : <LockOpen size={15} />}
                </button>
              </div>
              {errors[id] && (
                <p className="error" id={id + '-error'}>
                  {errors[id]}
                </p>
              )}
            </div>
          )
        })}
        <p className="hint">
          {calculations.length > 0 &&
            'Calculated automatically · ' + calculations.join(', ') + '. '}
          Use fictional values only.
        </p>
      </div>
    </section>
  )
  const preview = (
    <Preview
      report={report}
      answers={answers}
      toggle={() => setAnswers(!answers)}
      change={(template) => {
        change({ base: { ...base, template } })
        setAnswers(false)
        setNotice('')
      }}
    />
  )
  return (
    <>
      <div className="page-heading generator-heading">
        <div>
          <h1>Report Generator</h1>
          <p>
            {panel.title} <span>·</span> <span className="case-id">{base.id}</span>
          </p>
        </div>
        <div className="editor-actions flex gap-2 flex-wrap">
          <button
            className="icon-btn"
            title="Undo (Ctrl/⌘ Z)"
            aria-label="Undo"
            disabled={!past.length}
            onClick={() => undo(-1)}
          >
            <Undo2 size={18} />
          </button>
          <button
            className="icon-btn"
            title="Redo (Ctrl/⌘ Shift Z)"
            aria-label="Redo"
            disabled={!future.length}
            onClick={() => undo(1)}
          >
            <Redo2 size={18} />
          </button>
          <button className="btn" disabled={!report || (saved && !storageError)} onClick={save}>
            <Save size={17} />
            {saved
              ? storageError
                ? 'Retry save'
                : 'Saved'
              : history.some((r) => r.id === base.id)
                ? 'Update report'
                : 'Save report'}
          </button>
          <button className="btn primary" disabled={!report || busy} onClick={download}>
            {busy ? <LoaderCircle size={17} className="animate-spin" /> : <Download size={17} />}
            {busy
              ? 'Preparing…'
              : answers && base.template === 'Exam'
                ? 'Export key PDF'
                : 'Export PDF'}
          </button>
        </div>
      </div>
      {choosing && (
        <Modal title="Choose report type" kind="wide panel-picker" close={() => setChoosing(false)}>
          <p className="hint">
            Choosing a report starts a new sample and replaces the current draft.
          </p>
          <PanelDirectory
            onPick={(id) => {
              open(newPanelReport(id, undefined, mode, defaultTemplate))
              setNotice('')
              setAnswers(false)
              setChoosing(false)
            }}
          />
        </Modal>
      )}
      <div role="status" className="feedback">
        {notice}
      </div>
      {mobile ? (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label="Generator view">
            <TabsTrigger value="configure">Configure</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>
          <TabsContent value="configure">{controls}</TabsContent>
          <TabsContent value="preview">{preview}</TabsContent>
        </Tabs>
      ) : (
        <div className="generator-grid">
          {controls}
          {preview}
        </div>
      )}
    </>
  )
}
