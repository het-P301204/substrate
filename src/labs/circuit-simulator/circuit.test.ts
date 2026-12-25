import { describe, expect, it } from 'vitest'
import { measure, phaseShift, wave, type Sample } from '../instruments/waveforms'
import type { Board, Settings } from '../engine/types'
import { Circuit } from './circuit'

/** Writes a board quickly: parts by name, then wires as 'BAT1.p R1.a'. */
const board = (items: Record<string, [kind: string, set?: Settings]>, ...wires: string[]): Board => ({
  items: Object.entries(items).map(([id, [kind, set]]) => ({ id, kind, x: 0, y: 0, set })), wires: wires.map((w) => w.split(' ') as [string, string]),
})
const steady = (b: Board) => { const c = new Circuit(b); c.settle(); return c.read() }
const battery = (volts: number): [string, Settings] => ['battery', { volts }]
const ohms = (value: number): [string, Settings] => ['resistor', { ohms: value, rating: 10 }]
const loop = (...parts: string[]) => ['BAT1.p ' + parts[0] + '.a', ...parts.slice(1).map((p, n) => `${parts[n]}.b ${p}.a`), `${parts.at(-1)}.b BAT1.n`]
/** Runs for `seconds` and returns what one terminal did. */
const run = (c: Circuit, seconds: number, dt: number, end: string) => {
  const out: Sample[] = []
  for (let n = 0, count = Math.round(seconds / dt); n < count; n++) { c.advance(dt); out.push({ t: c.time, v: c.volts(end) }) }
  return out
}

describe('steady circuits, against the textbook answers', () => {
  it('Ohm’s law: 9 V over 100 Ω is 90 mA and 0.81 W', () => {
    const r = steady(board({ BAT1: battery(9), R1: ohms(100) }, ...loop('R1')))
    expect(r.parts.R1.i).toBeCloseTo(0.09, 4)
    expect(r.parts.R1.p).toBeCloseTo(0.81, 3)
    expect(r.parts.BAT1.p).toBeCloseTo(-0.81, 3)
  })
  it('series: the current is shared, the voltages add up', () => {
    const r = steady(board({ BAT1: battery(12), R1: ohms(100), R2: ohms(200), R3: ohms(300) }, ...loop('R1', 'R2', 'R3')))
    for (const id of ['R1', 'R2', 'R3']) expect(r.parts[id].i).toBeCloseTo(0.02, 5)
    expect([r.parts.R1.v, r.parts.R2.v, r.parts.R3.v].map((v) => Math.round(v * 100) / 100)).toEqual([2, 4, 6])
  })
  it('parallel: the voltage is shared, the currents add up', () => {
    const r = steady(board({ BAT1: battery(12), R1: ohms(100), R2: ohms(200) }, 'BAT1.p R1.a', 'BAT1.p R2.a', 'R1.b BAT1.n', 'R2.b BAT1.n'))
    expect(r.parts.R1.i).toBeCloseTo(0.12, 4); expect(r.parts.R2.i).toBeCloseTo(0.06, 4); expect(r.parts.BAT1.i).toBeCloseTo(-0.18, 4)
    expect(r.wires['BAT1.p~R1.a']).toBeCloseTo(0.12, 4)
  })
  it('a divider gives V × R2 / (R1 + R2), and less when it is loaded', () => {
    const parts = { BAT1: battery(9), R1: ohms(10000), R2: ohms(20000) }
    expect(steady(board(parts, ...loop('R1', 'R2'))).pins['R2.a']).toBeCloseTo(6, 3)
    const loaded = steady(board({ ...parts, R3: ohms(20000) }, ...loop('R1', 'R2'), 'R3.a R2.a', 'R3.b R2.b'))
    expect(loaded.pins['R2.a']).toBeCloseTo(4.5, 3)
  })
  it('solves an unbalanced bridge, which series and parallel rules cannot', () => {
    const r = steady(board({ BAT1: battery(10), R1: ohms(100), R2: ohms(200), R3: ohms(300), R4: ohms(400), R5: ohms(500) }, 'BAT1.p R1.a', 'BAT1.p R2.a', 'R1.b R3.a', 'R2.b R4.a', 'R3.b BAT1.n', 'R4.b BAT1.n', 'R5.a R1.b', 'R5.b R2.b'))
    // Kirchhoff's current law at both middle points. The battery's own 0.01 Ω costs a little voltage.
    const top = r.pins['BAT1.p'], a = r.pins['R1.b'], b = r.pins['R2.b']
    expect((top - a) / 100).toBeCloseTo(a / 300 + (a - b) / 500, 6)
    expect((top - b) / 200 + (a - b) / 500).toBeCloseTo(b / 400, 6)
  })
  it('conserves power in every circuit', () => {
    const r = steady(board({ BAT1: battery(9), R1: ohms(330), LED1: ['led'], R2: ohms(1000) }, 'BAT1.p R1.a', 'R1.b LED1.a', 'LED1.k BAT1.n', 'R2.a BAT1.p', 'R2.b BAT1.n'))
    expect(Object.values(r.parts).reduce((sum, p) => sum + p.p, 0)).toBeCloseTo(0, 6)
  })
})

describe('semiconductors', () => {
  it('a red LED behind 330 Ω at 9 V drops about 2 V and carries about 21 mA', () => {
    const r = steady(board({ BAT1: battery(9), R1: ohms(330), LED1: ['led'] }, 'BAT1.p R1.a', 'R1.b LED1.a', 'LED1.k BAT1.n'))
    expect(r.parts.LED1.v).toBeCloseTo(2, 1)
    expect(r.parts.LED1.i).toBeCloseTo((r.pins['BAT1.p'] - r.parts.LED1.v) / 330, 6)
    expect(r.problems).toEqual([])
  })
  it('warns about an LED without a resistor, and about one the wrong way round', () => {
    expect(steady(board({ BAT1: battery(9), R1: ohms(47), LED1: ['led'] }, 'BAT1.p R1.a', 'R1.b LED1.a', 'LED1.k BAT1.n')).problems[0]).toMatchObject({ level: 'error', at: 'LED1' })
    const back = steady(board({ BAT1: battery(4), R1: ohms(330), LED1: ['led'] }, 'BAT1.p R1.a', 'R1.b LED1.k', 'LED1.a BAT1.n'))
    expect(Math.abs(back.parts.LED1.i)).toBeLessThan(1e-6)
    expect(back.problems.some((p) => p.at === 'LED1')).toBe(true)
  })
  it('a diode follows the Shockley equation', () => {
    const r = steady(board({ BAT1: battery(5), R1: ohms(430), D1: ['diode'] }, 'BAT1.p R1.a', 'R1.b D1.a', 'D1.k BAT1.n'))
    expect(r.parts.D1.v).toBeCloseTo(1.752 * 0.02585 * Math.log(r.parts.D1.i / 2.52e-9 + 1), 5)
    expect(r.parts.D1.v).toBeGreaterThan(0.6); expect(r.parts.D1.v).toBeLessThan(0.75)
  })
  const transistor = (base: number) => steady(board({ BAT1: battery(9), BAT2: battery(base), R1: ohms(10000), R2: ohms(1000), Q1: ['npn', { gain: 100 }] }, 'BAT1.p R2.a', 'R2.b Q1.c', 'Q1.e BAT1.n', 'BAT2.p R1.a', 'R1.b Q1.b', 'BAT2.n BAT1.n'))
  it('an NPN transistor multiplies its base current, until it is fully on', () => {
    expect(transistor(0).parts.Q1.i).toBeLessThan(1e-6)
    const some = transistor(1.2)
    const base = (1.2 - some.pins['Q1.b']) / 10000
    expect(some.parts.Q1.i / base).toBeCloseTo(100, 0)
    const full = transistor(5)
    expect(full.parts.Q1.v).toBeLessThan(0.2)
    expect(full.parts.Q1.i).toBeCloseTo((9 - full.parts.Q1.v) / 1000, 5)
  })
  it('a MOSFET follows the square law, and works the other way up as a P-channel', () => {
    const mos = (gate: number) => steady(board({ BAT1: battery(9), BAT2: battery(gate), R1: ohms(10), M1: ['nmos', { vth: 2 }] }, 'BAT1.p R1.a', 'R1.b M1.d', 'M1.s BAT1.n', 'BAT2.p M1.g', 'BAT2.n BAT1.n'))
    expect(mos(1.5).parts.M1.i).toBeLessThan(1e-6)
    expect(mos(2.5).parts.M1.i).toBeCloseTo(0.25 * 0.5 ** 2, 5)
    expect(mos(5).parts.M1.v).toBeLessThan(1)
    const p = steady(board({ BAT1: battery(9), R1: ohms(1000), MP1: ['pmos'] }, 'BAT1.p MP1.s', 'MP1.d R1.a', 'R1.b BAT1.n', 'MP1.g BAT1.n'))
    expect(p.pins['R1.a']).toBeGreaterThan(8.9)
  })
  it('a PNP transistor turns on when its base is pulled down', () => {
    const r = steady(board({ BAT1: battery(9), R1: ohms(10000), R2: ohms(1000), QP1: ['pnp'] }, 'BAT1.p QP1.e', 'QP1.c R2.a', 'R2.b BAT1.n', 'QP1.b R1.a', 'R1.b BAT1.n'))
    expect(r.pins['R2.a']).toBeGreaterThan(8.7)
  })
})

describe('faults', () => {
  it('reports a short circuit, a missing source and an open loop', () => {
    expect(steady(board({ BAT1: battery(9) }, 'BAT1.p BAT1.n')).problems[0]).toMatchObject({ level: 'error', at: 'BAT1' })
    expect(steady(board({ R1: ohms(100) })).problems[0].text).toContain('Add a battery')
    expect(steady(board({ BAT1: battery(9), R1: ohms(100) }, 'BAT1.p R1.a')).problems[0].text).toContain('unbroken loop')
  })
  it('a current-limited supply lowers its voltage, and recovers', () => {
    const b = board({ PSU1: ['supply', { volts: 10, limit: 0.1 }], R1: ohms(20) }, 'PSU1.p R1.a', 'R1.b PSU1.n')
    const c = new Circuit(b); c.settle()
    expect(c.read().parts.R1.v).toBeCloseTo(2, 2)
    c.edit(board({ PSU1: ['supply', { volts: 10, limit: 0.1 }], R1: ohms(1000) }, 'PSU1.p R1.a', 'R1.b PSU1.n')); c.settle()
    expect(c.read().parts.R1.v).toBeCloseTo(10, 2)
  })
})

describe('circuits that take time', () => {
  it('a capacitor charges along 1 − e^(−t/RC)', () => {
    const c = new Circuit(board({ BAT1: battery(10), R1: ohms(1000), C1: ['capacitor', { farads: 1e-6 }] }, ...loop('R1', 'C1')))
    for (const { t, v } of run(c, 5e-3, 5e-6, 'C1.a').filter((_, n) => n % 100 === 99)) expect(Math.abs(v - 10 * (1 - Math.exp(-t / 1e-3)))).toBeLessThan(0.03)
  })
  it('an inductor builds up its current along 1 − e^(−tR/L)', () => {
    const c = new Circuit(board({ BAT1: battery(10), R1: ohms(100), L1: ['inductor', { henries: 0.1 }] }, ...loop('R1', 'L1')))
    run(c, 1e-3, 5e-6, 'L1.a')
    expect(c.read().parts.L1.i).toBeCloseTo(0.1 * (1 - Math.exp(-1)), 3)
  })
  it('an RC filter passes 70.7% at its corner frequency, 45° late', () => {
    const hertz = 1 / (2 * Math.PI * 1000 * 1e-6)
    const c = new Circuit(board({ GEN1: ['ac', { hertz, amplitude: 1 }], R1: ohms(1000), C1: ['capacitor', { farads: 1e-6 }] }, 'GEN1.p R1.a', 'R1.b C1.a', 'C1.b GEN1.n'))
    run(c, 0.03, 2e-5, 'C1.a')
    const a: Sample[] = [], b: Sample[] = []
    for (let n = 0; n < 1500; n++) { c.advance(2e-5); a.push({ t: c.time, v: c.volts('GEN1.p') }); b.push({ t: c.time, v: c.volts('C1.a') }) }
    expect(measure(b)!.peakToPeak / 2).toBeCloseTo(Math.SQRT1_2, 2)
    expect(measure(b)!.frequency).toBeCloseTo(hertz, 0)
    expect(phaseShift(a, b)).toBeCloseTo(45, 0)
  })
  it('an LC circuit rings at 1 / 2π√(LC)', () => {
    const c = new Circuit(board({ BAT1: battery(5), SW1: ['switch', { on: true }], R1: ohms(10), L1: ['inductor', { henries: 0.01 }], C1: ['capacitor', { farads: 1e-6 }] }, ...loop('SW1', 'R1', 'L1', 'C1')))
    // The ringing fades, which moves the crossings slightly, so allow 1.5%.
    const ideal = 1 / (2 * Math.PI * Math.sqrt(1e-8))
    expect(Math.abs(measure(run(c, 5e-3, 1e-6, 'C1.a'))!.frequency! / ideal - 1)).toBeLessThan(0.015)
  })
  it('a relay pulls in after its coil current has built up, and kicks when cut off without a diode', () => {
    const parts = (on: boolean, diode: boolean) => board({ BAT1: battery(5), SW1: ['switch', { on }], K1: ['relay'], ...(diode ? { D1: ['diode'] as [string] } : {}) }, 'BAT1.p SW1.a', 'SW1.b K1.a', 'K1.b BAT1.n', ...(diode ? ['D1.k K1.a', 'D1.a K1.b'] : []))
    for (const diode of [false, true]) {
      const c = new Circuit(parts(true, diode))
      c.advance(1e-5); expect(c.read().parts.K1.on).toBe(false)
      run(c, 0.02, 1e-5, 'K1.a'); expect(c.read().parts.K1.on).toBe(true)
      c.edit(parts(false, diode)); c.advance(1e-5)
      if (diode) expect(Math.abs(c.volts('K1.a'))).toBeLessThan(1); else expect(Math.abs(c.volts('K1.a'))).toBeGreaterThan(100)
      run(c, 0.05, 1e-5, 'K1.a'); expect(c.read().parts.K1.on).toBe(false)
    }
  })
  it('a rectifier with a capacitor makes nearly steady voltage out of AC', () => {
    const c = new Circuit(board({ GEN1: ['ac', { hertz: 50, amplitude: 10 }], D1: ['diode'], C1: ['capacitor', { farads: 1e-3 }], R1: ohms(1000) }, 'GEN1.p D1.a', 'D1.k C1.a', 'C1.b GEN1.n', 'R1.a C1.a', 'R1.b C1.b'))
    run(c, 0.1, 1e-4, 'C1.a')
    const m = measure(run(c, 0.1, 1e-4, 'C1.a'))!
    expect(m.max).toBeGreaterThan(9); expect(m.peakToPeak).toBeLessThan(0.3)
  })
})

describe('instruments', () => {
  const divider = board({ BAT1: battery(9), R1: ohms(1000), R2: ohms(2000) }, ...loop('R1', 'R2'))
  const meter = (mode: 'volts' | 'amps' | 'ohms' | 'beep', red: string, black: string, on: boolean, b = divider) => { const c = new Circuit(b); c.setMeter({ mode, red, black }); c.settle(on); return c.read(on).meter! }
  it('reads volts with a polarity', () => {
    expect(meter('volts', 'R2.a', 'R2.b', true).value).toBeCloseTo(6, 2)
    expect(meter('volts', 'R2.b', 'R2.a', true).value).toBeCloseTo(-6, 2)
  })
  it('reads current inside the loop, and blows its fuse across a battery', () => {
    const broken = board({ BAT1: battery(9), R1: ohms(1000) }, 'BAT1.p R1.a')
    expect(meter('amps', 'R1.b', 'BAT1.n', true, broken).value).toBeCloseTo(0.009, 5)
    expect(meter('amps', 'BAT1.p', 'BAT1.n', true).note).toContain('fuse')
  })
  it('reads resistance only while the power is off', () => {
    expect(meter('ohms', 'R1.a', 'R2.b', false).value).toBeCloseTo(3000, 0)
    expect(meter('ohms', 'R1.a', 'R1.b', true).note).toContain('power off')
    expect(meter('beep', 'R1.b', 'R2.a', false).note).toContain('Beep')
    expect(meter('ohms', 'R1.a', 'R1.b', false, board({ R1: ohms(100), R2: ohms(5) })).value).toBeCloseTo(100, 1)
    expect(meter('ohms', 'R1.a', 'R2.b', false, board({ R1: ohms(100), R2: ohms(5) })).value).toBe(Infinity)
  })
  it('draws and measures the four waveforms', () => {
    const rms = { sine: Math.SQRT1_2, square: 1, triangle: 1 / Math.sqrt(3), sawtooth: 1 / Math.sqrt(3) }
    for (const shape of ['sine', 'square', 'triangle', 'sawtooth'] as const) {
      const m = measure(Array.from({ length: 4001 }, (_, n) => ({ t: n / 1e6, v: 2 + 3 * wave(shape, n / 1000 + 0.2) })))!
      expect(m.frequency, shape).toBeCloseTo(1000, 0); expect(m.mean, shape).toBeCloseTo(2, 1); expect(m.ac / 3, shape).toBeCloseTo(rms[shape], 1); expect(m.peakToPeak, shape).toBeCloseTo(6, 1)
    }
  })
})
