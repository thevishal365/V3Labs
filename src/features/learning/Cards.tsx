import { useEffect, useState, useEffectEvent } from 'react'
import { useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight, Shuffle } from 'lucide-react'
import { cards } from '../../core/learning/bank'
import { shuffled } from '../../core/learning/model'
import { formatRef } from '../../core/panels/model'
import { registry, panelIds, type PanelId } from '../../core/panels/registry'
import { useLearning, schedule, record, ratings } from '../../stores/learning'
import { BookmarkButton, Heading, PanelField, Sources } from './shared'

export function useReviewTime() {
  const [now, set] = useState(() => Date.now())
  useEffect(() => {
    const tick = setInterval(() => set(Date.now()), 15000)
    return () => clearInterval(tick)
  }, [])
  return now
}
export function Cards() {
  const [params] = useSearchParams()
  const [panel, select] = useState<PanelId | 'All'>(
    panelIds.find((p) => p === params.get('panel')) ?? 'All',
  )
  const [mode, filter] = useState('All cards')
  const [order, arrange] = useState(cards)
  const [index, go] = useState(0)
  const [turned, turn] = useState('')
  const [message, notify] = useState('')
  const { data, change } = useLearning()
  const now = useReviewTime()
  const pool = order.filter(
    (c) =>
      (panel === 'All' || c.panel === panel) &&
      (mode === 'All cards' ||
        (mode === 'Bookmarked'
          ? data.bookmarks.includes(c.id)
          : (data.cards[c.id]?.due ?? 0) <= now)),
  )
  const current = Math.min(index, pool.length - 1)
  const card = pool[current]
  const back = card?.id === turned
  function flip(on: boolean) {
    turn(on ? card.id : '')
  }
  function move(i: number) {
    go(pool.length ? (i + pool.length) % pool.length : 0)
    flip(false)
    notify('')
  }
  const key = useEffectEvent((event: KeyboardEvent) => {
    if (
      !card ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.target instanceof HTMLSelectElement ||
      document.querySelector('dialog[open]')
    )
      return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(current + (event.key === 'ArrowLeft' ? -1 : 1))
    } else if (
      event.code === 'Space' &&
      !(event.target instanceof Element && event.target.closest('button,a,summary'))
    ) {
      event.preventDefault()
      flip(!back)
    }
  })
  useEffect(() => {
    const handler = (e: KeyboardEvent) => key(e)
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])
  function rate(rating: (typeof ratings)[number]) {
    const next = schedule(data.cards[card.id], rating)
    change((p) =>
      record({ ...p, cards: { ...p.cards, [card.id]: next } }, [], {
        label:
          'Flashcard · ' + registry[card.panel].short + ' · ' + card.field.abbr + ' · ' + rating,
      }),
    )
    move(mode === 'Due now' ? current : current + 1)
    notify(card.field.abbr + ' next review · ' + new Date(next.due).toLocaleString('en-GB'))
  }
  return (
    <>
      <Heading
        title="Flashcards"
        description="Recall the measurement, unit and meaning before turning the card over."
      />
      <div className="study-narrow">
        <div className="lesson-filters">
          <PanelField
            value={panel}
            onChange={(p) => {
              select(p)
              move(0)
            }}
          />
          <label>
            Review set
            <select
              value={mode}
              onChange={(e) => {
                filter(e.target.value)
                move(0)
              }}
            >
              <option>All cards</option>
              <option>Due now</option>
              <option>Bookmarked</option>
            </select>
          </label>
          <button
            className="btn"
            disabled={pool.length < 2}
            onClick={() => {
              arrange(shuffled(order))
              move(0)
            }}
          >
            <Shuffle size={16} />
            Shuffle
          </button>
        </div>
        {card ? (
          <article key={card.id} className="panel lesson-box flashcard">
            <div className="lesson-between">
              <span className="study-topic">{registry[card.panel].title}</span>
              <span>
                {current + 1} / {pool.length}
              </span>
              <BookmarkButton id={card.id} name="card" />
            </div>
            <div aria-live="polite" className="card-body">
              <h2>{card.field.abbr}</h2>
              {back ? (
                <>
                  <h3>
                    {card.field.name} {card.field.unit ? '· ' + card.field.unit : ''}
                  </h3>
                  <p>{card.field.description}</p>
                  {card.field.calc && (
                    <p className="formula">
                      {card.field.abbr} = {card.field.calc.formula}
                    </p>
                  )}
                  {registry[card.panel].profiles
                    .filter((p) => !p.basic)
                    .map((p) => {
                      const f = p.fields.find((f) => f.id === card.field.id)!
                      return (
                        <p className="hint" key={p.id}>
                          {p.name} ·{' '}
                          {f.ref.kind === 'none'
                            ? 'No comparator'
                            : f.ref.kind === 'expected'
                              ? 'Expected'
                              : f.ref.kind === 'limit'
                                ? 'Cutoff'
                                : 'Interval'}{' '}
                          {formatRef(f)} {f.unit}
                          {f.calc && f.calc.formula !== card.field.calc?.formula && (
                            <span> · {f.calc.formula}</span>
                          )}
                        </p>
                      )
                    })}
                  <p className="hint">{registry[card.panel].note}</p>
                  <Sources
                    list={Array.from(
                      new Map([card.field.source, ...card.sources].map((s) => [s.url, s])).values(),
                    )}
                  />
                </>
              ) : (
                <p>What does this entry describe? How is it reported?</p>
              )}
            </div>
            <div className="lesson-between">
              <button
                className="icon-btn"
                title="Previous card"
                aria-label="Previous card"
                onClick={() => move(current - 1)}
              >
                <ChevronLeft />
              </button>
              <button className="btn primary" onClick={() => flip(!back)}>
                {back ? 'Show front' : 'Show answer'}
              </button>
              <button
                className="icon-btn"
                title="Next card"
                aria-label="Next card"
                onClick={() => move(current + 1)}
              >
                <ChevronRight />
              </button>
            </div>
            {back && (
              <div className="rating">
                <p>How well did you remember it?</p>
                <div className="lesson-actions">
                  {ratings.map((r) => (
                    <button key={r} className="btn" onClick={() => rate(r)}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="hint">
              {data.cards[card.id]
                ? 'Reviews · ' +
                  data.cards[card.id].reviews +
                  ' · Due ' +
                  new Date(data.cards[card.id].due).toLocaleString('en-GB')
                : 'New card · Due now'}
            </p>
          </article>
        ) : (
          <div className="panel empty">
            <h2>
              {mode === 'Bookmarked' ? 'No bookmarks in this set' : 'No cards due in this set'}
            </h2>
            <button
              className="text-link"
              onClick={() => {
                filter('All cards')
                move(0)
              }}
            >
              Show all cards
            </button>
          </div>
        )}
        <p className="hint mt-3" role="status">
          {message}
        </p>
        <p className="hint mt-3">
          Use ← and → to move between cards. Press Space to flip when outside a control. Ratings
          schedule the next review on this device.
        </p>
      </div>
    </>
  )
}
