import { it, expect } from 'vitest'
import { loadLocal, writeLocal, clearLocal, saveReport } from '../src/stores/storage'
import { newReport } from '../src/core/report'

function memory() {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
    removeItem: (key: string) => {
      map.delete(key)
    },
  }
}
it('round trips preferences and history then clears only V3Labs', () => {
  const store = memory()
  store.setItem('other', 'preserve')
  const data = loadLocal(store)
  const report = newReport('male', 'within', 'Classic')
  expect(report.id).toMatch(/^SYN-[A-F0-9]{8}$/)
  data.history = saveReport([], report)
  data.theme = 'dark'
  expect(writeLocal(store, data)).toBe(true)
  expect(loadLocal(store)).toEqual(data)
  expect(clearLocal(store)).toBe(true)
  expect(loadLocal(store).history).toHaveLength(0)
  expect(store.getItem('other')).toBe('preserve')
})
it('updates a re-saved case without mutating the previous snapshot', () => {
  const report = newReport('female', 'random', 'Modern')
  const saved = saveReport([], report)
  const changed = saveReport(saved, { ...report, template: 'Classic' })
  expect(changed).toHaveLength(1)
  expect(changed[0].template).toBe('Classic')
  expect(saved[0].template).toBe('Modern')
})
it('rejects damaged storage, invalid IDs and stale calculated fields', () => {
  const report = newReport('male', 'random', 'Classic')
  const data = loadLocal(memory())
  for (const raw of [
    '{',
    'null',
    ...['bad-id', 'extra'].map((key) =>
      JSON.stringify({
        ...data,
        history: [
          key === 'bad-id'
            ? { ...report, id: 'Name' }
            : { ...report, values: { ...report.values, mchc: 0 } },
        ],
      }),
    ),
  ]) {
    expect(loadLocal({ ...memory(), getItem: () => raw }).history).toEqual([])
  }
})
it('handles blocked and full storage safely', () => {
  const denied = () => {
    throw Error('blocked')
  }
  const store = { getItem: denied, setItem: denied, removeItem: denied }
  const fallback = loadLocal(store)
  expect(fallback.history).toEqual([])
  expect(writeLocal(store, fallback)).toBe(false)
  expect(clearLocal(store)).toBe(false)
})
