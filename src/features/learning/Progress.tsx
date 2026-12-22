import { useState } from 'react'
import { Link } from 'react-router'
import { Modal } from '../../components/Modal'
import { cards, caseQuestions, questions, studies } from '../../core/learning/bank'
import { exercises } from '../../core/learning/challenges'
import { registry, panelIds } from '../../core/panels/registry'
import { useLearning, summary } from '../../stores/learning'
import { Heading } from './shared'
import { useReviewTime } from './Cards'

export function Progress() {
  const { data, reset } = useLearning()
  const now = useReviewTime()
  const [confirm, ask] = useState(false)
  const totals = summary(data)
  const due = cards.filter((c) => (data.cards[c.id]?.due ?? 0) <= now).length
  const complete = studies.filter((c) =>
    caseQuestions(c.id).every((q) => data.revealed.includes(q.id)),
  ).length
  const reviewed = Object.values(data.cards).reduce((n, c) => n + c.reviews, 0)
  const trouble = data.stats
    .filter((s) => s.misses > 0)
    .sort((a, b) => b.misses - a.misses)
    .slice(0, 5)
  const items = [
    ['Cases completed', complete + ' / ' + studies.length],
    ['Quizzes completed', data.quizzes],
    ['Questions attempted', totals.attempted],
    ['Answer accuracy', totals.accuracy === null ? '—' : totals.accuracy + '%'],
    ['Flashcards due', due],
  ]
  return (
    <>
      <Heading
        title="Learning Progress"
        description="Study activity saved in this browser. Only submitted answers count toward accuracy."
      >
        <button className="btn" onClick={() => ask(true)}>
          Reset learning progress
        </button>
      </Heading>
      <dl className="panel study-metrics">
        {items.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="hint mt-3">
        {reviewed} card {reviewed === 1 ? 'review' : 'reviews'} · New cards are due immediately. A
        case is complete after both explanations have been reviewed.
      </p>
      {!data.recent.length ? (
        <section className="panel empty mt-5">
          <h2>No study activity yet</h2>
          <p>Explore a case or answer a practice question to see your progress here.</p>
          <div className="lesson-actions justify-center">
            <Link className="btn primary" to="/cases">
              Explore cases
            </Link>
            <Link className="btn" to="/practice">
              Practice questions
            </Link>
          </div>
        </section>
      ) : (
        <div className="study-split mt-5">
          <section className="panel lesson-box">
            <h2>Performance by panel</h2>
            {panelIds.map((id) => {
              const perf = summary(data, id)
              return (
                <div key={id} className="performance-row">
                  <div className="lesson-between">
                    <Link to={'/practice?panel=' + id}>{registry[id].title}</Link>
                    <span>
                      {perf.attempted
                        ? perf.right + ' / ' + perf.attempted + ' · ' + perf.accuracy + '%'
                        : 'No answers'}
                    </span>
                  </div>
                  {perf.attempted > 0 && (
                    <progress
                      aria-label={registry[id].title + ' accuracy'}
                      max={perf.attempted}
                      value={perf.right}
                    />
                  )}
                </div>
              )
            })}
            <h3>Frequently missed questions</h3>
            {trouble.length ? (
              trouble.map((s) => {
                const q = questions.find((q) => q.id === s.id)
                const ex = exercises.find((x) => 'error.' + x.id === s.id)
                const field = registry[s.panel].profiles[0].fields.find(
                  (f) => f.id === (ex?.field ?? s.id.split('.')[2]),
                )
                return (
                  <p key={s.id}>
                    <strong>{s.misses} missed · </strong>
                    {q?.caseId && (
                      <Link className="text-link" to={'/cases?case=' + q.caseId}>
                        {q.caseId}
                      </Link>
                    )}{' '}
                    {q?.prompt ??
                      (ex
                        ? 'Find the Error · ' + (field?.name ?? ex.panel) + ' · ' + ex.kind
                        : 'Mystery · ' + (field?.name ?? registry[s.panel].short))}
                  </p>
                )
              })
            ) : (
              <p>No incorrect answers recorded.</p>
            )}
          </section>
          <section className="panel lesson-box">
            <h2>Recent activity</h2>
            <ol className="activity">
              {data.recent.map((e, i) => (
                <li key={i}>
                  {e.label}
                  <time dateTime={new Date(e.at).toISOString()}>
                    {new Date(e.at).toLocaleString('en-GB')}
                  </time>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
      {confirm && (
        <Modal title="Reset learning progress?" close={() => ask(false)}>
          <p className="modal-body">
            This removes study activity, quiz counts, bookmarks, case progress and card schedules.
            Your reports, simulations and preferences stay on this device.
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => ask(false)}>
              Cancel
            </button>
            <button
              className="btn danger"
              onClick={() => {
                reset()
                ask(false)
              }}
            >
              Reset progress
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
