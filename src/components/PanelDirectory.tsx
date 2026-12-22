import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChevronRight, Search, Droplet, FlaskConical, Microscope, Activity } from 'lucide-react'
import { categories } from '../core/panels/model'
import { panelIds, registry, type PanelId } from '../core/panels/registry'
import { useWorkspace } from '../stores/workspace'
import { newPanelReport } from '../core/report'
const icons = [Droplet, FlaskConical, Activity, Microscope]
export function PanelDirectory({ onPick }: { onPick?: (id: PanelId) => void }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const navigate = useNavigate()
  const { open, template, mode } = useWorkspace()
  function start(id: PanelId) {
    if (onPick) return onPick(id)
    open(newPanelReport(id, undefined, mode, template))
    navigate('/generator')
  }
  const matches = panelIds.filter((id) => {
    const p = registry[id]
    const words = [
      id,
      p.title,
      p.short,
      p.category,
      ...p.profiles[0].fields.flatMap((f) => [f.name, f.abbr]),
    ]
      .join(' ')
      .toLowerCase()
    return (!category || p.category === category) && words.includes(search.trim().toLowerCase())
  })
  return (
    <div className="catalog">
      <div className="catalog-filters">
        <label className="catalog-search">
          <Search size={17} />
          <input
            type="search"
            aria-label="Search reports"
            placeholder="Search reports or parameters"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      {!matches.length ? (
        <div className="empty" role="status">
          <strong>No matching reports</strong>
          <br />
          <button
            className="text-link"
            onClick={() => {
              setCategory('')
              setSearch('')
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="catalog-groups">
          {categories.map((c, i) => {
            const members = matches.filter((id) => registry[id].category === c)
            const Icon = icons[i]
            return members.length ? (
              <section key={c}>
                <h3>
                  <Icon size={17} />
                  {c}
                </h3>
                {members.map((id) => {
                  const p = registry[id]
                  const n = p.profiles[0].fields.length
                  return (
                    <button key={id} onClick={() => start(id)}>
                      <span>
                        <span className="sr-only">Start </span>
                        {p.title}
                        {['cbc', 'lft', 'kft'].includes(id) && ' (' + p.short + ')'}
                      </span>
                      <small>
                        {n} {n === 1 ? 'parameter' : 'parameters'}
                      </small>
                      <ChevronRight size={16} />
                    </button>
                  )
                })}
              </section>
            ) : null
          })}
        </div>
      )}
    </div>
  )
}
