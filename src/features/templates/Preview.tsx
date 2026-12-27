import { useState } from 'react'
import { Maximize, ZoomIn, ZoomOut, FileText } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { templates, type Template, type Report } from '../../core/report'
import { useWorkspace } from '../../stores/workspace'
import { Worksheet, EducationMark } from './Worksheet'
import { invalid } from './content'

export function TemplatePicker({
  value,
  change,
}: {
  value: Template
  change: (t: Template) => void
}) {
  return (
    <div className="template-picker" role="group" aria-label="Report template">
      {templates.map((t) => (
        <button key={t} aria-pressed={value === t} onClick={() => change(t)}>
          <span aria-hidden className={'mini mini-' + t.replace(' ', '-')}>
            <i />
            <i />
            <i />
            <i />
          </span>
          {t}
        </button>
      ))}
    </div>
  )
}
export function Preview({
  report,
  answers,
  toggle,
  change,
}: {
  report: Report | null
  answers: boolean
  toggle: () => void
  change: (t: Template) => void
}) {
  const [full, setFull] = useState(false)
  const [zoom, setZoom] = useState(100)
  const template = useWorkspace((s) => s.base.template)
  const preferred = useWorkspace((s) => s.template)
  const update = useWorkspace((s) => s.update)
  const tools = (
    <div className="zoom-tools">
      <button
        className="icon-btn"
        aria-label="Zoom out"
        title="Zoom out"
        disabled={zoom <= 75}
        onClick={() => setZoom(zoom - 25)}
      >
        <ZoomOut size={17} />
      </button>
      <button
        aria-label={'Reset zoom, currently ' + zoom + '%'}
        title="Reset zoom"
        onClick={() => setZoom(100)}
      >
        {zoom}%
      </button>
      <button
        className="icon-btn"
        aria-label="Zoom in"
        title="Zoom in"
        disabled={zoom >= 175}
        onClick={() => setZoom(zoom + 25)}
      >
        <ZoomIn size={17} />
      </button>
      {!full && (
        <button
          className="icon-btn"
          aria-label="Fullscreen preview"
          title="Fullscreen preview"
          onClick={() => setFull(true)}
        >
          <Maximize size={17} />
        </button>
      )}
    </div>
  )
  const canvas = (
    <div className="preview-canvas">
      <div style={{ zoom: zoom / 100, minWidth: zoom > 100 ? '480px' : undefined }}>
        {report ? (
          <Worksheet key={report.id + template} report={report} answers={answers} />
        ) : (
          <div className="paper">
            <EducationMark />
            <p className="p-8 text-center">Correct the highlighted parameters to see results.</p>
            <p className="paper-foot">{invalid}</p>
          </div>
        )}
      </div>
    </div>
  )
  const keyButton = template === 'Exam' && (
    <button className="text-link" onClick={toggle}>
      {answers ? 'Hide answers' : 'Show answers'}
    </button>
  )
  return (
    <section className="preview">
      <div className="toolbar flex items-center justify-between gap-2 flex-wrap">
        <div className="section-title">
          <FileText size={18} />
          <h2>Live preview</h2>
        </div>
        {!full && tools}
      </div>
      <TemplatePicker value={template} change={change} />
      <div className="paper-options">
        {keyButton}
        {preferred === template ? (
          <span>Default layout</span>
        ) : (
          <button className="text-link" onClick={() => update({ template })}>
            Set as default
          </button>
        )}
      </div>
      {full ? (
        <Modal title="Fullscreen preview" close={() => setFull(false)} kind="full-preview">
          <div className="full-tools">
            {keyButton}
            {tools}
          </div>
          {canvas}
        </Modal>
      ) : (
        canvas
      )}
      <p className="hint mt-3">
        {template === 'Exam'
          ? answers
            ? 'Use Export key PDF to download the explanations separately.'
            : 'Write answers on the printed worksheet. The question PDF excludes answers.'
          : 'Select a parameter in the preview for an explanation.'}
      </p>
    </section>
  )
}
