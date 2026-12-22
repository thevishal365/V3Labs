import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Clock, ArrowRight, RotateCcw } from 'lucide-react'
import { Choice } from '../../components/common'
import { panelIds, registry, type PanelId } from '../../core/panels/registry'
import { panelRows } from '../../core/panels/engine'
import { randomSeed } from '../../core/seed'
import { questions, studies } from '../../core/learning/bank'
import {
  chooseQuestions,
  correct,
  score,
  type Question,
  type Level,
} from '../../core/learning/model'
import { record, useLearning } from '../../stores/learning'
import { Heading, PanelField, LevelField, Sheet, Rationale, Meter } from './shared'

type Session = { items: Question[]; mode: 'Learning' | 'Exam'; minutes: number }
const labels = {
  choice: 'Single choice',
  multiple: 'Select all that apply',
  boolean: 'True or false',
  identify: 'Identify the parameter',
  calculation: 'Calculation',
  interval: 'Reference comparison',
  case: 'Case question',
}
function Timer({ minutes, expire }: { minutes: number; expire: () => void }) {
  const [end] = useState(() => Date.now() + minutes * 60000)
  const [seconds, left] = useState(minutes * 60)
  const finish = useEffectEvent(expire)
  useEffect(() => {
    const tick = () => {
      const time = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      left(time)
      if (!time) finish()
    }
    const timer = setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [end])
  return (
    <span className="study-topic" role="timer">
      <Clock size={16} />
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </span>
  )
}
function Quiz({ session, start }: { session: Session; start: (s: Session | null) => void }) {
  const { items, mode, minutes } = session
  const [index, go] = useState(0)
  const [picks, setPicks] = useState<number[][]>(() => items.map(() => []))
  const [checked, mark] = useState(false)
  const [finished, done] = useState('')
  const [incorrectOnly, filter] = useState(false)
  const submitted = useRef(false)
  const change = useLearning((s) => s.change)
  const q = items[index],
    selected = picks[index],
    last = index === items.length - 1
  const study = studies.find((c) => c.id === q.caseId)
  const exam = mode === 'Exam'
  const concealCalculation =
    study &&
    items.some(
      (item) =>
        item.caseId === study.id &&
        item.kind === 'calculation' &&
        (exam || (item.id === q.id && !checked)),
    )
  const result = score(items, picks)
  const missed = items.filter((item, i) => !correct(item, picks[i]))
  function choose(i: number) {
    const values =
      q.kind === 'multiple'
        ? selected.includes(i)
          ? selected.filter((x) => x !== i)
          : [...selected, i]
        : [i]
    setPicks(picks.map((a, j) => (j === index ? values : a)))
  }
  function check() {
    if (checked || !selected.length) return
    const hit = correct(q, selected)
    change((data) =>
      record(data, [{ id: q.id, panel: q.panel, hit }], {
        label: 'Reviewed ' + registry[q.panel].short + ' · ' + labels[q.kind],
      }),
    )
    mark(true)
  }
  function finish(timeout = false) {
    if (submitted.current) return
    submitted.current = true
    const attempts = items.flatMap((item, i) =>
      picks[i].length && (exam || (!checked && i === index))
        ? [{ id: item.id, panel: item.panel, hit: correct(item, picks[i]) }]
        : [],
    )
    change((p) =>
      record(p, attempts, {
        label: mode + ' quiz · ' + result.right + ' / ' + items.length,
        quiz: true,
      }),
    )
    done(timeout ? 'Time expired' : 'Completed')
  }
  if (finished)
    return (
      <>
        <Heading
          title="Quiz results"
          description={
            finished + ' · ' + mode + ' · ' + result.attempted + ' of ' + result.total + ' answered'
          }
        />
        <section className="panel lesson-box">
          <div className="lesson-between">
            <h2 className="score-line">
              {result.right} / {items.length} correct ·{' '}
              {Math.round((result.right * 100) / items.length)}%
            </h2>
            <div className="lesson-actions">
              {missed.length > 0 && (
                <button className="btn" onClick={() => start({ ...session, items: missed })}>
                  <RotateCcw size={16} />
                  Retry incorrect
                </button>
              )}
              <button className="btn primary" onClick={() => start(null)}>
                New quiz
              </button>
            </div>
          </div>
          {missed.length > 0 && (
            <label className="check-label">
              <input
                type="checkbox"
                checked={incorrectOnly}
                onChange={(e) => filter(e.target.checked)}
              />
              Show only incorrect and unanswered
            </label>
          )}
          {items.map((item, i) => {
            const hit = correct(item, picks[i])
            const example = studies.find((c) => c.id === item.caseId)
            if (incorrectOnly && hit) return null
            return (
              <div className="study-question" key={item.id}>
                <span className="hint">
                  {registry[item.panel].short} · {item.level}
                </span>
                <h3>
                  {i + 1}. {item.prompt}
                </h3>
                {example && (
                  <details className="lesson-disclosure">
                    <summary>Review worksheet · {example.id}</summary>
                    <p>{example.background}</p>
                    <Sheet
                      panel={item.panel}
                      profile={example.profile}
                      rows={panelRows(item.panel, example.profile, example.values)}
                      show
                    />
                  </details>
                )}
                <p>
                  Your answer · {picks[i].map((n) => item.options[n]).join(', ') || 'Unanswered'}
                </p>
                <Rationale q={item} hit={hit} />
              </div>
            )
          })}
        </section>
      </>
    )
  return (
    <>
      <Heading
        screen={q.id}
        title="Practice Mode"
        description={mode + ' · ' + registry[q.panel].title + ' · ' + q.level}
      >
        {minutes > 0 && <Timer minutes={minutes} expire={() => finish(true)} />}
      </Heading>
      <div className={study ? 'study-split' : 'study-narrow'}>
        <div className="panel lesson-box quiz-box">
          <Meter
            label={'Question ' + (index + 1) + ' of ' + items.length}
            value={index + 1}
            max={items.length}
          />
          {study && <p className="vignette">{study.background}</p>}
          <p className="study-topic">{labels[q.kind]}</p>
          <fieldset className="answer-options" key={q.id} disabled={checked}>
            <legend>{q.prompt}</legend>
            {q.options.map((option, i) => (
              <label key={i}>
                <input
                  type={q.kind === 'multiple' ? 'checkbox' : 'radio'}
                  name={q.id}
                  checked={selected.includes(i)}
                  onChange={() => choose(i)}
                />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          {checked && (
            <div role="status">
              <Rationale q={q} hit={correct(q, selected)} />
            </div>
          )}
          <div className="lesson-actions">
            {exam && index > 0 && (
              <button className="btn" onClick={() => go(index - 1)}>
                Previous
              </button>
            )}
            {!exam && !checked ? (
              <button className="btn primary" disabled={!selected.length} onClick={check}>
                Check answer
              </button>
            ) : (
              <button
                className="btn primary"
                disabled={!selected.length}
                onClick={() => {
                  if (last) finish()
                  else {
                    go(index + 1)
                    mark(false)
                  }
                }}
              >
                {last ? 'Finish quiz' : 'Next question'}
                <ArrowRight size={16} />
              </button>
            )}
            <button className="text-link" onClick={() => start(null)}>
              End practice
            </button>
          </div>
        </div>
        {study && (
          <Sheet
            panel={q.panel}
            profile={study.profile}
            rows={panelRows(study.panel, study.profile, study.values)}
            hide={concealCalculation ? study.focus : undefined}
          />
        )}
      </div>
    </>
  )
}

export function Practice() {
  const [params] = useSearchParams()
  const [panel, setPanel] = useState<PanelId | 'All'>(
    panelIds.find((p) => p === params.get('panel')) ?? 'All',
  )
  const [level, setLevel] = useState<Level | 'All'>('All')
  const [mode, setMode] = useState<Session['mode']>('Learning')
  const [count, setCount] = useState('10')
  const [timed, time] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [revision, setRevision] = useState(0)
  const available = questions.filter(
    (q) => (panel === 'All' || q.panel === panel) && (level === 'All' || q.level === level),
  ).length
  function start(next: Session | null) {
    setSession(next)
    setRevision(revision + 1)
  }
  if (session) return <Quiz key={revision} session={session} start={start} />
  return (
    <>
      <Heading
        title="Practice Mode"
        description={
          'Build a quiz from ' +
          questions.length +
          ' sourced questions across ' +
          panelIds.length +
          ' laboratory panels.'
        }
      />
      <form
        className="panel lesson-box study-narrow"
        onSubmit={(e) => {
          e.preventDefault()
          const minutes = Number(new FormData(e.currentTarget).get('minutes'))
          start({
            items: chooseQuestions(
              questions,
              panel,
              level,
              Math.min(Number(count), available),
              randomSeed(),
            ),
            mode,
            minutes,
          })
        }}
      >
        <h2>Quiz settings</h2>
        <div className="study-form-grid">
          <PanelField value={panel} onChange={setPanel} />
          <LevelField value={level} onChange={setLevel} />
        </div>
        <p className="study-label">Feedback</p>
        <Choice
          label="Feedback"
          options={['Learning', 'Exam'] as const}
          value={mode}
          change={setMode}
        />
        <p className="hint">
          {mode === 'Learning'
            ? 'Check each response and read the explanation before moving on.'
            : 'Review your answers at the end. You can revisit earlier questions before submitting.'}
        </p>
        <div className="study-form-grid">
          <label>
            Questions
            <input
              type="number"
              required
              min="1"
              max={available}
              value={count === '' ? '' : Math.min(+count, available)}
              onChange={(e) => setCount(e.target.value)}
            />
          </label>
          <label className="check-label">
            <input type="checkbox" checked={timed} onChange={(e) => time(e.target.checked)} />
            Use a timer
          </label>
          {timed && (
            <label>
              Minutes
              <input name="minutes" type="number" min="1" max="120" defaultValue="5" required />
            </label>
          )}
        </div>
        <p className="hint">
          {available} available · Random order · One point per exact answer.{' '}
          {timed && 'Time expiry submits the quiz. Unanswered questions score zero.'}
        </p>
        <button className="btn primary mt-5" disabled={!available}>
          Start quiz
          <ArrowRight size={16} />
        </button>
      </form>
    </>
  )
}
