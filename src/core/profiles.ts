import type { ParameterId } from './parameters'

export type Interval = readonly [number, number]
export type Profile = 'male' | 'female'

const common = {
  wbc: [3.7, 10.5],
  plt: [150, 400],
  mcv: [82, 99],
  mch: [25, 35],
  mchc: [32, 36],
  rdw: [9, 14.5],
  mpv: [9.4, 12.3],
} as const
// UI Health Care LAB294 adult ranges. One cubic millimeter equals one microliter.
export const profiles = {
  male: {
    name: 'Adult male',
    intervals: { ...common, hgb: [13.2, 17.7], rbc: [4.5, 6.2], hct: [40, 52] },
  },
  female: {
    name: 'Adult female',
    intervals: { ...common, hgb: [11.9, 15.5], rbc: [4, 5.2], hct: [35, 47] },
  },
} as const satisfies Record<Profile, { name: string; intervals: Record<ParameterId, Interval> }>
