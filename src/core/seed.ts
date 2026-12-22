// FNV-1a over UTF-16 code units followed by Mulberry32. Exercise samples only.
export const generatorVersion = '3.0'
export function randomSeed() {
  return crypto.randomUUID().slice(0, 12)
}
export function seeded(seed: string) {
  if (!seed.trim() || seed.length > 64) throw new RangeError('Use a seed of 1 to 64 characters.')
  let state = 2166136261
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
