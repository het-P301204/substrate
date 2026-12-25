export type Shape = 'sine' | 'square' | 'triangle' | 'sawtooth'
export const shapes: [Shape, string][] = [['sine', 'Sine'], ['square', 'Square'], ['triangle', 'Triangle'], ['sawtooth', 'Sawtooth']]

/** One cycle, from −1 to 1. `phase` is counted in cycles. */
export function wave(shape: Shape, phase: number) {
  const p = phase - Math.floor(phase)
  switch (shape) {
    case 'sine': return Math.sin(2 * Math.PI * p)
    case 'square': return p < 0.5 ? 1 : -1
    case 'triangle': return p < 0.25 ? 4 * p : p < 0.75 ? 2 - 4 * p : 4 * p - 4
    case 'sawtooth': return p < 0.5 ? 2 * p : 2 * p - 2
  }
}

export interface Sample { t: number; v: number }
export interface Measured { min: number; max: number; mean: number; /** Root mean square of everything except the steady part. */ ac: number; peakToPeak: number; frequency?: number; period?: number }

/** Moments when the wave climbs through `level`, placed between samples. A little hysteresis keeps noise from counting twice. */
export function crossings(samples: Sample[], level: number, band: number) {
  const times: number[] = []
  let armed = false
  for (let n = 1; n < samples.length; n++) {
    const a = samples[n - 1], b = samples[n]
    if (a.v < level - band) armed = true
    if (armed && a.v <= level && b.v > level) { times.push(a.t + ((level - a.v) / (b.v - a.v)) * (b.t - a.t)); armed = false }
  }
  return times
}

/** What an oscilloscope reads from a stretch of samples. */
export function measure(all: Sample[]): Measured | undefined {
  if (all.length < 3) return
  let min = Infinity, max = -Infinity
  for (const { v } of all) { if (v < min) min = v; if (v > max) max = v }
  const peakToPeak = max - min
  const times = peakToPeak > 1e-4 ? crossings(all, (min + max) / 2, peakToPeak * 0.05) : []
  // Average over whole cycles, so that a part of a cycle does not pull the result.
  const whole = times.length >= 2 ? all.filter((s) => s.t >= times[0] && s.t <= times.at(-1)!) : all
  let area = 0, square = 0, time = 0
  for (let n = 1; n < whole.length; n++) {
    const dt = whole[n].t - whole[n - 1].t, v = (whole[n].v + whole[n - 1].v) / 2
    area += v * dt; square += v * v * dt; time += dt
  }
  const mean = time ? area / time : all[0].v
  const ac = time ? Math.sqrt(Math.max(0, square / time - mean * mean)) : 0
  const period = times.length >= 2 ? (times.at(-1)! - times[0]) / (times.length - 1) : undefined
  return { min, max, mean, ac, peakToPeak, period, frequency: period && 1 / period }
}

/** How far the second wave runs behind the first, in degrees from −180 to 180. */
export function phaseShift(first: Sample[], second: Sample[]): number | undefined {
  const a = measure(first), b = measure(second)
  if (!a?.period || !b?.period || Math.abs(a.period - b.period) > a.period * 0.02) return
  const one = crossings(first, (a.min + a.max) / 2, a.peakToPeak * 0.05), two = crossings(second, (b.min + b.max) / 2, b.peakToPeak * 0.05)
  const shifts = two.flatMap((t) => { const before = one.filter((x) => x <= t).at(-1); return before === undefined ? [] : [(t - before) / a.period!] })
  if (!shifts.length) return
  // Averaged as directions, so that 359° and 1° do not average to 180°.
  const angle = Math.atan2(shifts.reduce((sum, x) => sum + Math.sin(2 * Math.PI * x), 0), shifts.reduce((sum, x) => sum + Math.cos(2 * Math.PI * x), 0))
  return (angle * 180) / Math.PI
}
