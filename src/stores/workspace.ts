import { create } from 'zustand'
import { useLearning } from './learning'
import { newPanelReport, type Report } from '../core/report'
import { toDraft, type Draft } from '../core/panels/engine'
import {
  defaults,
  clearLocal,
  readLocal,
  writeLocal,
  writePreferences,
  storageKey,
  type LocalData,
  type Preferences,
} from './storage'
import type { Mode } from '../core/generation'

type Snapshot = {
  base: Report
  draft: Draft
  mode: Mode
  locks: string[]
  seedInput: string
  revision?: Report
}
function snapshot({ base, draft, locks, mode, seedInput, revision }: Snapshot) {
  return { base, draft, locks, mode, seedInput, revision }
}
type Change = (data: LocalData) => Partial<LocalData>
function replay(data: LocalData, pending: Change[], edited: Preferences = {}) {
  return pending.reduce((before, apply) => {
    const patch = apply(before)
    for (const key of ['theme', 'template', 'collapsed'] as const)
      if (Object.hasOwn(patch, key)) Object.assign(edited, { [key]: patch[key] })
    return { ...before, ...patch }
  }, data)
}
interface Workspace extends LocalData, Snapshot {
  past: Snapshot[]
  future: Snapshot[]
  edit: (changes: Partial<Snapshot>) => void
  replace: (report: Report) => void
  step: (direction: -1 | 1) => void
  storageError: boolean
  pending: Change[]
  update: (changes: Preferences | Change) => boolean
  saved: (report: Report) => void
  open: (report: Report) => void
  clear: () => boolean
}

function current(base: Report) {
  return {
    base,
    revision: undefined,
    locks: base.locks ?? [],
    mode: base.mode ?? 'random',
    draft: toDraft(base.panel, base.profile, base.values),
  }
}
function initialState(data: LocalData) {
  return {
    ...data,
    ...current(newPanelReport('cbc', undefined, 'random', data.template)),
    past: [],
    future: [],
    pending: [],
    seedInput: '',
    storageError: false,
  }
}
const initial = readLocal()
export const useWorkspace = create<Workspace>((set, get) => ({
  ...initialState(initial ?? defaults()),
  storageError: initial === null,
  edit(changes) {
    set((s) => ({ ...changes, past: [...s.past.slice(-49), snapshot(s)], future: [] }))
  },
  replace(report) {
    get().edit(current(report))
  },
  step(direction) {
    const s = get()
    const undo = direction === -1
    const list = undo ? s.past : s.future
    const target = list.at(-1)
    if (target)
      set({
        ...target,
        past: undo ? s.past.slice(0, -1) : [...s.past, snapshot(s)],
        future: undo ? [...s.future, snapshot(s)] : s.future.slice(0, -1),
      })
  },
  update(changes) {
    const state = get()
    if (typeof changes !== 'function' && !state.storageError) {
      const ok = writePreferences(changes)
      set({ ...changes, storageError: !ok, pending: ok ? [] : [() => changes] })
      return ok
    }
    // Replay only the requested edits, never an old tab's entire library.
    const apply = typeof changes === 'function' ? changes : () => changes
    const pending = [...state.pending, apply]
    const fresh = readLocal()
    const edited: Preferences = {}
    const local = fresh ? replay(fresh, pending, edited) : null
    const ok = !!local && writeLocal(undefined, local, edited)
    set({ ...(local ?? apply(state)), pending: ok ? [] : pending, storageError: !ok })
    return ok
  },
  saved(report) {
    const mark = (entry: Snapshot) =>
      entry.base.id === report.id ? { ...entry, revision: report } : entry
    set((s) => ({ revision: report, past: s.past.map(mark), future: s.future.map(mark) }))
  },
  open(report) {
    set({
      ...current(report),
      revision: get().history.find((r) => r.id === report.id),
      past: [],
      future: [],
      seedInput: '',
    })
  },
  clear() {
    const clearedLearning = useLearning.getState().reset()
    const ok = clearLocal() && clearedLearning
    set({ ...initialState(defaults()), storageError: !ok })
    return ok
  },
}))

export function syncTabs() {
  function onChange(event: StorageEvent) {
    if (event.key !== storageKey && event.key !== null) return
    const latest = readLocal()
    // Explicit clearing also discards drafts in other open tabs.
    if (event.newValue === null) useWorkspace.setState(initialState(latest ?? defaults()))
    else if (latest) {
      const { pending } = useWorkspace.getState()
      useWorkspace.setState({ ...replay(latest, pending), storageError: pending.length > 0 })
    } else useWorkspace.setState({ storageError: true })
  }
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}
