import { afterEach, expect, it, vi } from 'vitest'
import { defaults, storageKey } from '../src/stores/storage'
import { useWorkspace, syncTabs } from '../src/stores/workspace'
import { blank, learningKey, syncLearning, useLearning } from '../src/stores/learning'
import { newReport } from '../src/core/report'

afterEach(() => {
  vi.unstubAllGlobals()
  useWorkspace.setState(useWorkspace.getInitialState(), true)
  useLearning.setState(useLearning.getInitialState(), true)
})
function browser() {
  const report = newReport('male', 'within', 'Classic')
  const db = new Map([
    [storageKey, JSON.stringify({ ...defaults(), history: [report] })],
    [learningKey, JSON.stringify({ ...blank(), quizzes: 3 })],
  ])
  const getItem = vi.fn((key: string) => db.get(key) ?? null)
  const setItem = vi.fn((k: string, v: string) => {
    db.set(k, v)
  })
  vi.stubGlobal('localStorage', { getItem, setItem })
  const events = new EventTarget()
  vi.stubGlobal('window', events)
  syncTabs()
  syncLearning()
  function publish(key: string, data: unknown) {
    const newValue = JSON.stringify(data)
    db.set(key, newValue)
    events.dispatchEvent(Object.assign(new Event('storage'), { key, newValue }))
  }
  return { getItem, setItem, publish, report, read: (key: string) => JSON.parse(db.get(key)!) }
}
const fail = () => {
  throw Error('temporary failure')
}
it('never replaces saved reports with defaults after a transient read failure', () => {
  const { report, getItem, read } = browser()
  useWorkspace.setState({ storageError: false })
  getItem.mockImplementationOnce(fail)
  useWorkspace.getState().update({ theme: 'dark' })
  expect(read(storageKey).history).toEqual([report])
  useWorkspace.getState().update({ collapsed: true })
  expect(read(storageKey).history).toEqual([report])
})
it('keeps quiz counts when a bookmark read fails and storage recovers', () => {
  const { getItem, read } = browser()
  useLearning.setState({ failed: false })
  getItem.mockImplementationOnce(fail)
  useLearning.getState().bookmark('CBC-01')
  expect(read(learningKey).quizzes).toBe(3)
  useLearning.getState().bookmark('CBC-02')
  expect(read(learningKey)).toMatchObject({ quizzes: 3, bookmarks: ['CBC-01', 'CBC-02'] })
})
it('keeps pending progress across another tab’s update and retries against fresh data', () => {
  const { setItem, publish, read } = browser()
  publish(learningKey, { ...blank(), quizzes: 3 })
  setItem.mockImplementationOnce(fail)
  useLearning.getState().bookmark('CBC-01')
  publish(learningKey, { ...blank(), quizzes: 4 })
  expect(useLearning.getState().data.bookmarks).toContain('CBC-01')
  expect(useLearning.getState().failed).toBe(true)
  useLearning.getState().bookmark('CBC-02')
  expect(read(learningKey)).toMatchObject({ quizzes: 4, bookmarks: ['CBC-01', 'CBC-02'] })
})
it('preserves pending saves and a second tab’s new history on retry', () => {
  const { report, setItem, publish, read } = browser()
  const pending = newReport('female', 'within', 'Modern')
  const other = newReport('female', 'random', 'Exam')
  publish(storageKey, { ...defaults(), history: [report] })
  setItem.mockImplementationOnce(fail)
  useWorkspace.getState().update(({ history }) => ({ history: [pending, ...history] }))
  publish(storageKey, { ...defaults(), history: [other, report] })
  expect(useWorkspace.getState().history).toContainEqual(pending)
  expect(useWorkspace.getState().storageError).toBe(true)
  useWorkspace.getState().update({ theme: 'dark' })
  expect(read(storageKey).history).toEqual([pending, other, report])
})

it('preserves an unknown template through theme changes and retrying report saves', () => {
  const { publish, read, getItem, report } = browser()
  publish(storageKey, { ...defaults(), template: 'Future layout', history: [report] })
  useWorkspace.getState().update({ theme: 'dark' })
  expect(read(storageKey).template).toBe('Future layout')
  getItem.mockImplementationOnce(fail)
  const next = newReport('male', 'within', 'Laboratory Letterhead')
  useWorkspace.getState().update(({ history }) => ({ history: [next, ...history] }))
  useWorkspace.getState().update({ collapsed: true })
  expect(read(storageKey)).toMatchObject({
    template: 'Future layout',
    theme: 'dark',
    collapsed: true,
    history: [next, report],
  })
  useWorkspace.getState().update({ template: 'Laboratory Letterhead' })
  expect(read(storageKey).template).toBe('Laboratory Letterhead')
})
