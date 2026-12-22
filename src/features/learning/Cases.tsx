import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react'
import { studies, caseQuestions } from '../../core/learning/bank'
import type { Level, Study } from '../../core/learning/model'
import { categories } from '../../core/panels/model'
import { registry } from '../../core/panels/registry'
import { panelRows } from '../../core/panels/engine'
import { record, useLearning } from '../../stores/learning'
import { Heading, BookmarkButton, Sources, LevelField, Sheet, Rationale, Meter } from './shared'

function Lesson({ study: c }: { study: Study }) {
  const { data, change } = useLearning()
  const items = caseQuestions(c.id)
  const [hidden, setHidden] = useState<string[]>([])
  const shown = data.revealed.filter((id) => !hidden.includes(id))
  const count = items.filter((q) => data.revealed.includes(q.id)).length
  function toggle(id: string) {
    if (shown.includes(id)) {
      setHidden([...hidden, id])
      return
    }
    setHidden(hidden.filter((x) => x !== id))
    if (!data.revealed.includes(id))
      change((p) => {
        const revealed = [...new Set([...p.revealed, id])]
        return record({ ...p, revealed }, [], {
          label:
            (items.every((q) => revealed.includes(q.id)) ? 'Completed ' : 'Studied ') + c.title,
        })
      })
  }
  const rows = panelRows(c.panel, c.profile, c.values)
  return (
    <>
      <Link className="text-link mb-4" to="/cases">
        <ArrowLeft size={15} />
        Case Studies
      </Link>
      <Heading title={c.title} description={[c.id, c.category, c.level].join(' · ')}>
        <BookmarkButton id={c.id} name={c.id} />
      </Heading>
      <div className="study-split">
        <div className="study-stack">
          <section className="panel lesson-box">
            <h2>Fictional background</h2>
            <p>{c.background}</p>
            <h3>Learning objectives</h3>
            <ul>
              {c.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </section>
          <section className="panel lesson-box">
            <h2>Interpret the findings</h2>
            <Meter
              value={count}
              max={items.length}
              label={
                count === items.length
                  ? 'Case complete'
                  : count + ' of ' + items.length + ' explanations reviewed'
              }
            />
            {items.map((q, i) => (
              <div className="study-question" key={q.id}>
                <h3>
                  {i + 1}. {q.prompt}
                </h3>
                <button
                  className="text-link"
                  aria-expanded={shown.includes(q.id)}
                  onClick={() => toggle(q.id)}
                >
                  {shown.includes(q.id) ? 'Hide' : 'Reveal'} answer {i + 1}
                </button>
                {shown.includes(q.id) && <Rationale q={q} />}
              </div>
            ))}
          </section>
          <section className="panel lesson-box">
            <h2>Related resources</h2>
            <Sources list={c.sources} />
            <div className="lesson-actions">
              <Link to={'/practice?panel=' + c.panel} className="text-link">
                Practice this panel
              </Link>
              <Link to={'/flashcards?panel=' + c.panel} className="text-link">
                Review flashcards
              </Link>
            </div>
            <p className="hint">
              {c.review}. These observations alone cannot establish a diagnosis.
            </p>
          </section>
        </div>
        <Sheet
          panel={c.panel}
          profile={c.profile}
          rows={rows}
          hide={
            items[0].kind === 'calculation' && !shown.includes(items[0].id) ? c.focus : undefined
          }
        />
      </div>
    </>
  )
}
export function Cases() {
  const [params] = useSearchParams()
  const selected = studies.find((c) => c.id === params.get('case'))
  const data = useLearning((s) => s.data)
  const [query, search] = useState('')
  const [category, filter] = useState('')
  const [level, setLevel] = useState<Level | 'All'>('All')
  const [saved, setSaved] = useState(false)
  if (selected) return <Lesson key={selected.id} study={selected} />
  const matches = studies.filter(
    (c) =>
      (!saved || data.bookmarks.includes(c.id)) &&
      (!category || category === c.category) &&
      (level === 'All' || level === c.level) &&
      [
        c.id,
        c.title,
        c.category,
        c.background,
        ...c.objectives,
        registry[c.panel].short,
        registry[c.panel].title,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <Heading
        title="Case Studies"
        description="Work through fictional samples, compare findings and check your reasoning."
      >
        <Link className="btn" to="/progress">
          View progress
        </Link>
      </Heading>
      <div className="lesson-filters">
        <label>
          Search cases
          <input
            type="search"
            placeholder="Title, panel or keyword"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => filter(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <LevelField value={level} onChange={setLevel} />
        <button className="btn" aria-pressed={saved} onClick={() => setSaved(!saved)}>
          Bookmarked
        </button>
      </div>
      <div className="lesson-list-title">
        <h2>
          {matches.length} {matches.length === 1 ? 'case' : 'cases'}
        </h2>
        <span>Two questions per case</span>
      </div>
      <div className="study-library">
        {matches.map((c) => {
          const items = caseQuestions(c.id),
            n = items.filter((q) => data.revealed.includes(q.id)).length
          return (
            <article key={c.id} className="panel case-tile">
              <div className="lesson-between">
                <span className="study-topic">
                  <BookOpen size={16} />
                  {c.id} · {c.category}
                </span>
                <BookmarkButton id={c.id} name={c.id} />
              </div>
              <h3>
                <Link to={'?case=' + c.id}>
                  {c.title}
                  <ArrowUpRight size={17} />
                </Link>
              </h3>
              <p>{c.objectives.join('. ')}.</p>
              <div className="lesson-between">
                <span>{c.level}</span>
                <span>{n === items.length ? 'Completed' : n ? 'In progress' : 'Not started'}</span>
              </div>
            </article>
          )
        })}
      </div>
      {!matches.length && (
        <div className="panel empty">
          <h2>No matching cases</h2>
          <button
            className="text-link"
            onClick={() => {
              setSaved(false)
              filter('')
              search('')
              setLevel('All')
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  )
}
