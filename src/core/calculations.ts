import type { Inputs } from './parameters'

// Work in integer tenths (HGB and HCT) and hundredths (RBC).
// Round a positive rational to one decimal exactly once, with ties up.
function tenth(numerator: number, denominator: number) {
  if (
    !Number.isSafeInteger(numerator * 20) ||
    numerator <= 0 ||
    !Number.isSafeInteger(denominator) ||
    denominator <= 0
  )
    throw new RangeError('Invalid red cell inputs')
  return Math.floor((20 * numerator + denominator) / (2 * denominator)) / 10
}
export const indices = {
  mcv: (hct: number, rbc: number) => tenth(Math.round(hct * 10) * 100, Math.round(rbc * 100)),
  mch: (hgb: number, rbc: number) => tenth(Math.round(hgb * 10) * 100, Math.round(rbc * 100)),
  mchc: (hgb: number, hct: number) => tenth(Math.round(hgb * 10) * 100, Math.round(hct * 10)),
}
export function calculate({ hgb, hct, rbc }: Pick<Inputs, 'hgb' | 'hct' | 'rbc'>) {
  return {
    mcv: indices.mcv(hct, rbc),
    mch: indices.mch(hgb, rbc),
    mchc: indices.mchc(hgb, hct),
  }
}
