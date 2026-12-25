/** The models of the hardware engineering drawings, compared with results worked out another way. */
import { describe, expect, it } from 'vitest'
import { amplifier, buckAt, chargeCurve, COIL, filter, makeBoard, makeChip, PERIOD, response, restVolts } from './electronics/engineering-models'
import { arbitrate, build, calibrate, race, schedule, SPAN } from './embedded-systems/engineering-models'

describe('filters', () => {
  it('agree with a simulation in time', () => {
    const R = 1000, C = 1e-7, f = 3000, want = response('low', f, R, C, 0), dt = 1 / f / 4000; let out = 0, top = 0
    for (let n = 0; n < 40000; n++) { out += ((Math.sin(2 * Math.PI * f * n * dt) - out) * dt) / (R * C); if (n > 32000) top = Math.max(top, out) }
    expect(top).toBeCloseTo(want.gain, 3)
  })
  it('low and high share the power, and a band-pass peaks at resonance', () => {
    for (const f of [10, 1592, 1e5]) expect(response('low', f, 1e3, 1e-7, 0).gain ** 2 + response('high', f, 1e3, 1e-7, 0).gain ** 2).toBeCloseTo(1, 9)
    const x = filter('band', 5033, 100, 1e-7, 1e-2); expect(x.corner).toBeCloseTo(5033, -1); expect(x.gain).toBeCloseTo(1, 3); expect(x.quality).toBeCloseTo(3.16, 2)
    // Width of the peak at −3 dB is the centre divided by Q.
    const half = (from: number, to: number) => { for (let n = 0; n < 60; n++) { const mid = (from + to) / 2; if (response('band', mid, 100, 1e-7, 1e-2).gain > Math.SQRT1_2) from = mid; else to = mid } return from }
    expect(half(x.corner, 1e5) - half(x.corner, 10)).toBeCloseTo(x.corner / x.quality, -1)
  })
})
describe('amplifier', () => {
  it('has the gain that both golden rules give, and stops at the supply', () => {
    const a = amplifier('plus', 0.3, 4, 0.25); expect(a.output - 2.5).toBeCloseTo(1.5, 9); expect((a.output - 2.5) / 5 + 2.5).toBeCloseTo(a.input, 9)
    expect(amplifier('minus', 0.3, 4, 0.25).output).toBeCloseTo(1.3, 9); expect(amplifier('plus', 0.3, 20, 0.25)).toMatchObject({ output: 5, clipped: true })
  })
  it('the comparator switches at two different levels, and ignores tiny signals', () => {
    const list = Array.from({ length: 1000 }, (_, n) => amplifier('compare', 1, 0, n / 1000)), up = list.findIndex((x) => x.output === 5), down = list.findIndex((x, n) => n > up && x.output === 0)
    expect(list[up].input).toBeCloseTo(2.6, 1); expect(list[down].input).toBeCloseTo(2.4, 1); expect(new Set(Array.from({ length: 50 }, (_, n) => amplifier('compare', 0.05, 0, n / 50).output)).size).toBe(1)
  })
})
describe('buck converter', () => {
  const average = (input: number, duty: number, load: number, of: 'amps' | 'node') => { let s = 0; for (let n = 0; n < 20000; n++) s += buckAt(input, duty, load, ((n + 0.5) / 20000) * PERIOD)[of]; return s / 20000 }
  it('delivers the load current on average, in both ways of working', () => {
    for (const [i, d, l] of [[12, 0.42, 1], [24, 0.2, 3], [12, 0.42, 0.1], [24, 0.5, 0.05], [6, 0.9, 0.5]]) expect(average(i, d, l, 'amps'), `${i} ${d} ${l}`).toBeCloseTo(l, 2)
  })
  it('gives input times duty, and more at light load', () => {
    expect(buckAt(12, 0.42, 1, 0).output).toBeCloseTo(5.04, 9); expect(buckAt(12, 0.42, 0.1, 0)).toMatchObject({ steady: false }); expect(buckAt(12, 0.42, 0.1, 0).output).toBeGreaterThan(6)
    // The two rules meet at the border.
    const border = (12 * 0.58 * 0.42 * PERIOD) / (2 * COIL); expect(buckAt(12, 0.42, border * 0.9999, 0).output).toBeCloseTo(buckAt(12, 0.42, border * 1.0001, 0).output, 2)
  })
})
describe('charging', () => {
  it('never passes 4.2 volts, tapers, and stops', () => {
    for (const rate of [0.2, 0.5, 1]) for (const capacity of [0.1, 2, 5]) { const c = chargeCurve(capacity, rate, 0.05, 20); expect(Math.max(...c.map((x) => x.volts))).toBeLessThanOrEqual(4.2 + 1e-9); expect(Math.max(...c.map((x) => x.amps))).toBeLessThanOrEqual(rate * capacity + 1e-9) }
    const c = chargeCurve(2, 0.5, 0.05, 20), last = c.at(-1)!; expect(last.phase).toBe('done'); expect(last.charge).toBeGreaterThan(0.95)
    // What flowed in is what is stored.
    expect(c.reduce((s, x) => s + x.amps / 60, 0) / 2).toBeCloseTo(last.charge - 0.05, 2)
  })
  it('refuses in the cold, and at twice the rate is not twice as quick', () => {
    expect(chargeCurve(2, 0.5, 0.05, -5).every((x) => x.amps === 0)).toBe(true)
    const full = (rate: number) => chargeCurve(2, rate, 0.05, 20).findIndex((x) => x.phase === 'done'); expect(full(1)).toBeGreaterThan(full(0.5) * 0.55); expect(full(1)).toBeLessThan(full(0.5))
    expect(restVolts(0)).toBe(3); expect(restVolts(0.6)).toBeCloseTo(3.82, 9)
  })
})
describe('manufacturing', () => {
  it('a good transistor has one gate between two doped regions that touch its edges', () => {
    const { slabs } = makeChip('none').at(-1)!.state, gate = slabs.filter((s) => s.id === 'gate'), wells = slabs.filter((s) => s.id === 'doped')
    expect(gate).toHaveLength(1); expect(wells).toHaveLength(2); expect(wells[0].x + wells[0].w).toBe(gate[0].x); expect(wells[1].x).toBe(gate[0].x + gate[0].w)
    expect(makeChip('dust').at(-1)!.state).toMatchObject({ bad: true })
  })
  it('missing paste leaves one joint', () => { expect(makeBoard('paste').at(-1)!.state.slabs.filter((s) => s.id === 'paste')).toHaveLength(1); expect(makeBoard('none').at(-1)!.state.slabs.filter((s) => s.id === 'paste')).toHaveLength(2) })
})
describe('scheduler', () => {
  it('runs one task at a time, and always the most urgent that is ready', () => {
    for (const s of ['normal', 'greedy', 'inversion', 'inherit'] as const) { const x = schedule(s); for (let t = 0; t < SPAN; t++) { const now = [x.doing.high[t], x.doing.mid[t], x.doing.low[t]]; expect(now.filter((d) => d === 'run').length).toBeLessThanOrEqual(1); if (s !== 'inherit' && now[0] === 'ready') expect(now.slice(1)).not.toContain('run') } }
  })
  it('shows inversion, and how inheritance shortens it', () => {
    const bad = schedule('inversion'), good = schedule('inherit'); expect(schedule('normal').worst).toBe(2); expect(bad.late).toBe(true); expect(good.late).toBe(false); expect(bad.worst - good.worst).toBeGreaterThanOrEqual(15)
    expect(bad.doing.mid.some((d, t) => d === 'run' && bad.doing.high[t] === 'blocked')).toBe(true); expect(good.doing.mid.some((d, t) => d === 'run' && good.doing.high[t] === 'blocked')).toBe(false)
  })
})
describe('race condition', () => {
  it('loses a count at exactly two moments, and never with interrupts held back', () => {
    expect([0, 1, 2, 3].map((m) => race(m, false).at(-1)!.state.memory)).toEqual([7, 6, 6, 7]); expect([0, 1, 2, 3].map((m) => race(m, true).at(-1)!.state.memory)).toEqual([7, 7, 7, 7])
  })
})
describe('build', () => { it('ends where the mistake is found', () => { expect(build('typo').at(-1)!.lit).toContain('compiler'); expect(build('missing').at(-1)!.lit).toContain('linker'); expect(build('none').at(-1)!.state.values.light).toBe('blinks'); expect(build('volatile').some((f) => f.state.values.light === 'stays dark')).toBe(true) }) })
describe('CAN', () => {
  it('lets the lowest number win, whatever the numbers', () => {
    for (const ids of [[420, 385, 389], [0, 2047, 1], [1000, 512, 768], [2047, 2046, 2045], [5, 4, 6]]) { const last = arbitrate(ids).at(-1)!.state; expect(last.winner).toBe(ids.indexOf(Math.min(...ids))); expect(parseInt(last.bus.slice(1).join(''), 2)).toBe(Math.min(...ids)) }
    expect(arbitrate([7, 7, 9]).at(-1)!.state.winner).toBeUndefined()
  })
})
describe('calibration', () => {
  const s = { offset: 6, slope: 0.94, noise: 0, bend: 0, readings: 1 }
  it('two points remove offset and slope, one point only the offset there', () => {
    expect(calibrate({ ...s, mode: 'raw' }).worst).toBeCloseTo(6, 9); expect(calibrate({ ...s, mode: 'one' }).worst).toBeCloseTo(4.5, 9); expect(calibrate({ ...s, mode: 'two' }).worst).toBeCloseTo(0, 9)
    expect(calibrate({ ...s, bend: 4, mode: 'two' }).worst).toBeGreaterThan(3.5)
  })
  it('averaging sixteen readings makes the spread four times smaller', () => { expect(calibrate({ ...s, noise: 2, readings: 16, mode: 'raw' }).spread).toBe(0.5) })
})
