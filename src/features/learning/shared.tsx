import { Bookmark, ExternalLink } from 'lucide-react'
import { useLayoutEffect, type ReactNode } from 'react'
import { getProfile, registry, panelIds, type PanelId } from '../../core/panels/registry'
import type { Source } from '../../core/panels/model'
import { levels, type Level, type Question } from '../../core/learning/model'
import { useLearning } from '../../stores/learning'
import type { DisplayRow } from '../../core/learning/challenges'
import { EducationMark } from '../templates/Worksheet'
import { invalid } from '../templates/content'

export function Heading({
  title,
  description,
  children,
  screen,
}: {
  title: string
  screen?: string
  description: string
  children?: ReactNode
}) {
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [title, screen])
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  )
}
export function BookmarkButton({ id, name }: { id: string; name: string }) {
  const { data, bookmark } = useLearning()
  const on = data.bookmarks.includes(id)
  const title = (on ? 'Remove bookmark ' : 'Bookmark ') + name
  return (
    <button
      type="button"
      title={title}
      aria-pressed={on}
      aria-label={title}
      className="icon-btn bookmark"
      onClick={() => bookmark(id)}
    >
      <Bookmark size={18} fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Sources({ list }: { list: Source[] }) {
  const links = (
    <div className="lesson-sources">
      {list.map((s) => (
        <a key={s.url} title={s.topic} href={s.url} target="_blank" rel="noreferrer">
          {s.title}
          <ExternalLink size={12} />
        </a>
      ))}
    </div>
  )
  return list.length > 2 ? (
    <details className="lesson-disclosure">
      <summary>Scientific references ({list.length})</summary>
      {links}
    </details>
  ) : (
    links
  )
}
export function PanelField({
  value,
  onChange,
  all = 'All panels',
}: {
  value: PanelId | 'All'
  onChange: (v: PanelId | 'All') => void
  all?: string
}) {
  return (
    <label>
      Panel
      <select value={value} onChange={(e) => onChange(e.target.value as PanelId | 'All')}>
        <option value="All">{all}</option>
        {panelIds.map((p) => (
          <option key={p} value={p}>
            {registry[p].title}
          </option>
        ))}
      </select>
    </label>
  )
}
export function LevelField({
  value,
  onChange,
  all = true,
}: {
  value: Level | 'All'
  onChange: (v: Level | 'All') => void
  all?: boolean
}) {
  return (
    <label>
      Difficulty
      <select value={value} onChange={(e) => onChange(e.target.value as Level | 'All')}>
        {all && <option value="All">All levels</option>}
        {levels.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
    </label>
  )
}
export function Sheet({
  panel,
  profile,
  rows,
  hide,
  show = false,
  deliberate = false,
  maskReference = false,
}: {
  panel: PanelId
  profile: string
  rows: DisplayRow[]
  hide?: string
  show?: boolean
  deliberate?: boolean
  maskReference?: boolean
}) {
  return (
    <article className="paper study-sheet">
      <EducationMark />
      {deliberate && <p className="intentional">Training exercise with one deliberate error</p>}
      <div className="paper-head">
        <h2>{registry[panel].title}</h2>
        <p className="meta">{getProfile(panel, profile).name}</p>
      </div>
      <table className="results">
        <thead>
          <tr>
            <th>Parameter</th>
            <th>Result</th>
            {!maskReference && <th>{panel === 'lipid' ? 'Cutoff' : 'Reference'}</th>}
            {show && <th>Status</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <th scope="row" title={r.name}>
                {r.abbr}
              </th>
              <td>
                <strong>{hide === r.id ? '?' : r.result}</strong>{' '}
                {r.result !== '—' && <span className="unit">{r.unit}</span>}
              </td>
              {!maskReference && <td>{r.range}</td>}
              {show && <td>{r.flag}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <footer className="paper-foot">{invalid}</footer>
    </article>
  )
}
export function Rationale({ q, hit }: { q: Question; hit?: boolean }) {
  return (
    <div className={'rationale' + (hit === false ? ' missed' : '')}>
      <strong>
        {hit === undefined ? 'Answer' : hit ? 'Correct' : 'Review this answer'} ·{' '}
        {q.answer.map((i) => q.options[i]).join(', ')}
      </strong>
      <p>{q.explanation}</p>
      <Sources list={q.sources} />
    </div>
  )
}
export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="lesson-meter">
      <span>{label}</span>
      <progress aria-label={label} max={max || 1} value={value} />
    </div>
  )
}
