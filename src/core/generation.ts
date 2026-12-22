import { parameters, type InputId, type Inputs } from './parameters'
import { profiles, type Profile } from './profiles'
import { calculate } from './calculations'
import { classify } from './results'

export type Mode = 'within' | 'random'
export function generate(profile: Profile, mode: Mode, random = Math.random): Inputs {
  const ranges = profiles[profile].intervals
  function sample(id: InputId) {
    const [min, max] = ranges[id]
    const scale = 10 ** parameters[id].precision
    return (
      (Math.round(min * scale) + Math.floor(random() * (Math.round((max - min) * scale) + 1))) /
      scale
    )
  }
  // Jointly sample the three operands. A midpoint-like example bounds retries
  // even with a degenerate random source. No population distribution is implied.
  let red = { rbc: 5, hct: 45, hgb: 15 }
  for (let attempt = 0; attempt < 128; attempt++) {
    const candidate = { rbc: sample('rbc'), hct: sample('hct'), hgb: sample('hgb') }
    const indices = calculate(candidate)
    if (
      (['mch', 'mchc', 'mcv'] as const).every(
        (id) => classify(indices[id], ranges[id]) === 'In range',
      )
    ) {
      red = candidate
      break
    }
  }
  const values = {
    ...red,
    plt: sample('plt'),
    wbc: sample('wbc'),
    rdw: sample('rdw'),
    mpv: sample('mpv'),
  }
  if (mode === 'random') {
    // Exercise variation only. Scale the red cell group together.
    const factor = 0.88 + random() * 0.24
    for (const id of ['rbc', 'hct', 'hgb'] as const)
      values[id] = Number((values[id] * factor).toFixed(parameters[id].precision))
    for (const id of ['plt', 'wbc', 'rdw', 'mpv'] as const) {
      if (random() < 0.3) {
        const [min, max] = ranges[id]
        const delta = (max - min) * (0.02 + random() * 0.15)
        values[id] = Number(
          (random() < 0.5 ? min - delta : max + delta).toFixed(parameters[id].precision),
        )
      }
    }
  }
  return values
}
