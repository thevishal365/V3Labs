import { useState, useRef, useLayoutEffect } from 'react'
import { randomSeed, generatorVersion } from '../../core/seed'
import { formatRef } from '../../core/panels/model'
import { getProfile, registry, type PanelId } from '../../core/panels/registry'
import { panelRows } from '../../core/panels/engine'
import { studies } from '../../core/learning/bank'
import {
  exercises,
  identifiesError,
  errorOptions,
  errorSheet,
  kinds,
  mystery,
} from '../../core/learning/challenges'
import { shuffled, score, correct, type Level } from '../../core/learning/model'
import { useLearning, record } from '../../stores/learning'
import { PanelField, LevelField, Heading, Sheet, Sources } from './shared'
import { ArrowRight, ScanSearch } from 'lucide-react'

type Mystery = ReturnType<typeof mystery>
function Solve({ task, restart, exit }: { task: Mystery; restart: () => void; exit: () => void }) {
  const { panel, profile, values, targets } = task
  const rows = panelRows(panel, profile, values)
  const [responses, pick] = useState<number[][]>(() => targets.map(() => []))
  const [done, finish] = useState(false)
  const change = useLearning((s) => s.change)
  const result = score(targets, responses)
  const scoreHeading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    if (done) {
      scoreHeading.current?.focus({ preventScroll: true })
      scoreHeading.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [done])
  return (
    <>
      <Heading
        title="Mystery Reports"
        description={task.level + ' · Seed ' + task.seed + ' · Generator ' + generatorVersion}
      >
        <button className="btn" onClick={exit}>
          New challenge
        </button>
      </Heading>
      <div className="study-split">
        <Sheet
          panel={panel}
          profile={profile}
          rows={rows}
          show={done}
          maskReference={task.level === 'Advanced' && !done}
        />
        <div className="panel lesson-box">
          <h2 role="status" tabIndex={-1} ref={scoreHeading}>
            {done ? result.right + ' / ' + result.total + ' correct' : 'Identify the findings'}
          </h2>
          <p>
            {task.level === 'Advanced' && !done
              ? 'Recall the selected profile. References appear after you submit.'
              : 'Compare each listed result with its own reference or cutoff.'}{' '}
            A flag alone cannot establish a diagnosis.
          </p>
          {targets.map((target, i) => (
            <div key={target.id} className="mystery-input">
              <label>
                {target.prompt}
                <select
                  disabled={done}
                  value={responses[i][0] ?? ''}
                  onChange={(e) =>
                    pick(
                      responses.map((x, j) =>
                        i === j ? (e.target.value === '' ? [] : [Number(e.target.value)]) : x,
                      ),
                    )
                  }
                >
                  <option value="">Choose a finding</option>
                  {target.options.map((v, k) => (
                    <option value={k} key={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              {done && (
                <div className={'rationale' + (correct(target, responses[i]) ? '' : ' missed')}>
                  <strong>
                    {correct(target, responses[i]) ? 'Correct' : 'Review'} ·{' '}
                    {target.options[target.answer[0]]}
                  </strong>
                  <p>{target.explanation}</p>
                </div>
              )}
            </div>
          ))}
          {done ? (
            <>
              <Sources list={registry[panel].sources} />
              <button className="btn mt-4" onClick={restart}>
                Try again
              </button>
            </>
          ) : (
            <button
              className="btn primary mt-4"
              disabled={result.attempted !== targets.length}
              onClick={() => {
                change((p) =>
                  record(
                    p,
                    targets.map((t, i) => ({ panel, id: t.id, hit: correct(t, responses[i]) })),
                    {
                      label:
                        'Mystery · ' +
                        registry[panel].short +
                        ' · ' +
                        result.right +
                        ' / ' +
                        targets.length,
                    },
                  ),
                )
                finish(true)
              }}
            >
              Check findings
            </button>
          )}
        </div>
      </div>
    </>
  )
}
export function MysteryReports() {
  const [panel, select] = useState<PanelId | 'All'>('All')
  const [level, setLevel] = useState<Level>('Beginner')
  const [seed, enter] = useState('')
  const [task, set] = useState<Mystery | null>(null)
  const [revision, repeat] = useState(0)
  if (task)
    return (
      <Solve
        key={revision}
        task={task}
        exit={() => set(null)}
        restart={() => repeat(revision + 1)}
      />
    )
  return (
    <>
      <Heading
        title="Mystery Reports"
        description="Read a synthetic worksheet with the status column hidden. Match the results to the selected profile."
      />
      <form
        className="panel lesson-box study-narrow"
        onSubmit={(e) => {
          e.preventDefault()
          set(mystery(panel, level, seed.trim() || randomSeed()))
        }}
      >
        <h2>Choose your challenge</h2>
        <div className="study-form-grid">
          <PanelField value={panel} onChange={select} all="Random panel" />
          <LevelField
            value={level}
            onChange={(v) => {
              if (v !== 'All') setLevel(v)
            }}
            all={false}
          />
        </div>
        <p className="hint">
          {level === 'Beginner'
            ? 'Classify one result.'
            : level === 'Intermediate'
              ? 'Classify up to three results.'
              : 'Classify every result from memory. References appear after submission.'}
        </p>
        <label className="study-label">
          Challenge seed
          <input
            type="text"
            maxLength={64}
            placeholder="Automatic"
            value={seed}
            onChange={(e) => enter(e.target.value)}
          />
        </label>
        <p className="hint">
          Use the same panel choice, level, seed and generator version to replay. Use fictional
          seeds only.
        </p>
        <button className="btn primary mt-5">
          <ScanSearch size={17} />
          Start challenge
        </button>
      </form>
    </>
  )
}

export function ErrorExercise() {
  const [deck, order] = useState(() => shuffled(exercises))
  const [index, go] = useState(0)
  const [field, select] = useState('')
  const [kind, choose] = useState('')
  const [done, reveal] = useState(false)
  const change = useLearning((s) => s.change)
  const ex = deck[index]
  const study = studies.find((c) => c.id === ex.caseId)!
  const fields = errorOptions(ex)
  const hit = identifiesError(ex, field, kind)
  const actual = fields.find((f) => f.id === ex.field)!
  return (
    <>
      <Heading
        screen={ex.id}
        title="Find the Error"
        description="Spot the inconsistency in a teaching copy. The original calculation stays intact."
      />
      <div className="study-split">
        <Sheet panel={study.panel} profile={study.profile} rows={errorSheet(ex)} deliberate show />
        <section className="panel lesson-box">
          <p className="study-topic">
            Exercise {index + 1} of {deck.length} · {registry[ex.panel].short}
          </p>
          <h2>Which entry needs correction?</h2>
          <p>
            Choose the affected parameter and the type of error. Check the units, calculations and
            status against the selected profile.
          </p>
          <details key={ex.id} className="lesson-disclosure">
            <summary>Check the reference profile</summary>
            <ul>
              {getProfile(study.panel, study.profile).fields.map((f) => (
                <li key={f.id}>
                  <strong>{f.abbr}</strong> · {formatRef(f)} {f.unit}
                  {f.calc && ' · ' + f.calc.formula}
                </li>
              ))}
            </ul>
            <Sources list={ex.sources} />
          </details>
          <label className="study-label">
            Parameter
            <select
              id="error-field"
              value={field}
              disabled={done}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">Choose a parameter</option>
              {fields.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <label className="study-label">
            Error type
            <select
              id="error-kind"
              value={kind}
              disabled={done}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">Choose an error</option>
              {kinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          {!done ? (
            <button
              className="btn primary mt-4"
              disabled={!field || !kind}
              onClick={() => {
                change((p) =>
                  record(p, [{ id: 'error.' + ex.id, panel: ex.panel, hit }], {
                    label:
                      'Find the Error · ' + actual.label + ' · ' + (hit ? 'Correct' : 'Review'),
                  }),
                )
                reveal(true)
              }}
            >
              Check error
            </button>
          ) : (
            <>
              <div role="status" className={'rationale' + (hit ? '' : ' missed')}>
                <strong>
                  {hit ? 'Correct' : 'Review'} · {actual.label} · {ex.kind}
                </strong>
                <p>{ex.explanation}</p>
                <Sources list={ex.sources} />
              </div>
              <button
                className="btn primary mt-4"
                onClick={() => {
                  if (index === deck.length - 1) {
                    order(shuffled(exercises))
                    go(0)
                  } else go(index + 1)
                  reveal(false)
                  select('')
                  choose('')
                }}
              >
                {index === deck.length - 1 ? 'Shuffle exercises' : 'Next exercise'}
                <ArrowRight size={16} />
              </button>
            </>
          )}
        </section>
      </div>
    </>
  )
}
