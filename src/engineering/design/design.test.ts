import { describe, expect, it } from 'vitest'
import { designs, loadDesign } from '.'
import { exercises } from './exercises'
import { bipolarSwitch, buck, cutoff, divider, ledDrive, loaded, lowPass, passes, sensorDivider, standard, standardCapacitor, thermistor, trace } from './models'

describe('the sums, against results worked out another way', () => {
  it('standard values', () => {
    expect(standard(888, 'up')).toBe(910); expect(standard(95)).toBe(91); expect(standard(96)).toBe(100); expect(standard(9.6e5)).toBe(1e6); expect(standard(4700)).toBe(4700)
    expect(standard(99, 'up')).toBe(100); expect(standard(104, 'down')).toBe(100); expect(standardCapacitor(2.5e-5)).toBeCloseTo(3.3e-5, 8)
    for (let x = 0.0031; x < 4e6; x *= 1.37) { expect(standard(x, 'up')).toBeGreaterThanOrEqual(x * 0.9999); expect(standard(x, 'down')).toBeLessThanOrEqual(x * 1.0001); expect(Math.abs(standard(x) / x - 1)).toBeLessThan(0.08) }
  })
  it('LED: 9 V, 1.9 V and 8 mA give 910 Ω', () => { const d = ledDrive({ supply: 9, forward: 1.9, wanted: 0.008 }); expect(d.ohms).toBe(910); expect(d.amps * 1000).toBeCloseTo(7.8, 1) })
  it('divider: both currents and the load', () => {
    const d = divider({ input: 15, output: 3, current: 5e-4 }); expect(d.low).toBe(6200); expect(d.high).toBe(24000); expect(d.real).toBeCloseTo(15 * 6.2 / 30.2, 6)
    // The same with a node equation: (15 − x)/24k = x/6.2k + x/10k
    const x = 15 / 24000 / (1 / 24000 + 1 / 6200 + 1 / 10000); expect(loaded(15, 24000, 6200, 10000)).toBeCloseTo(x, 9)
  })
  it('transistor: 80 mA from a 3.3 V pin', () => { const b = bipolarSwitch({ pin: 3.3, load: 0.08 }); expect(b.ohms).toBe(300); expect(b.amps * 1000).toBeCloseTo(8.5, 1) })
  it('thermistor: 10 kΩ at 25 °C, and falls with warmth', () => {
    expect(thermistor(25, 1e4, 3950)).toBeCloseTo(1e4, 6); expect(thermistor(50, 1e4, 3950)).toBeCloseTo(3588, -1.5)
    const best = sensorDivider({ at25: 1e4, beta: 3950, middle: 22, bits: 10 })
    for (const fixed of [best.fixed / 3, best.fixed * 3]) expect(sensorDivider({ at25: 1e4, beta: 3950, middle: 22, bits: 10, fixed }).stepsEach).toBeLessThan(best.stepsEach)
  })
  it('filter: half the power at the corner, a tenth of the voltage at ten times', () => {
    expect(cutoff(1e4, 1e-6)).toBeCloseTo(15.92, 2); expect(passes(1, 1) ** 2).toBeCloseTo(0.5, 9); expect(passes(10, 1)).toBeCloseTo(0.0995, 4)
    const d = lowPass({ corner: 15, farads: 1e-6 }); expect(d.ohms).toBe(1.1e4)
    // Checked by stepping through time: a sine at the corner leaves with 71% of its size.
    let out = 0, high = 0; const dt = 1 / d.real / 5000, rc = d.ohms * 1e-6
    for (let n = 0; n < 60000; n++) { out += ((Math.sin(2 * Math.PI * d.real * n * dt) - out) * dt) / rc; if (n > 40000) high = Math.max(high, out) }
    expect(high).toBeCloseTo(Math.SQRT1_2, 2)
  })
  it('buck: a simulated coil shows the calculated ripple and average', () => {
    const b = buck({ input: 12, output: 5, amps: 1, hertz: 5e5 }); expect(b.duty).toBeCloseTo(5 / 12, 9); expect(b.exact * 1e6).toBeCloseTo(19.4, 1); expect(b.henries * 1e6).toBeCloseTo(22, 6)
    let amps = 1, low = 9, high = 0; const dt = 1 / 5e5 / 1200
    for (let n = 0; n < 24000; n++) { amps += (((n % 1200) < 500 ? 12 : 0) - 5) / b.henries * dt; low = Math.min(low, amps); high = Math.max(high, amps) }
    expect(high - low).toBeCloseTo(b.ripple, 2)
  })
  it('trace: 1 A and 10 degrees on the outside need about 0.3 mm, inside about 0.8', () => {
    expect(trace({ amps: 1, warming: 10, ounces: 1, inside: false, length: 100 }).width).toBeCloseTo(0.3, 1); expect(trace({ amps: 1, warming: 10, ounces: 1, inside: true, length: 100 }).width).toBeCloseTo(0.78, 1)
    const t = trace({ amps: 1, warming: 10, ounces: 1, inside: false, length: 100 }); // One ounce of copper has about half a milliohm for each square, at room temperature. Warmed to 35 °C a little more.
    const squares = 100 / t.width; expect(t.ohms / squares * 1000).toBeGreaterThan(0.49); expect(t.ohms / squares * 1000).toBeLessThan(0.54)
  })
})

describe('the exercises', () => {
  it('never hang an LED with a high supply on a pin', async () => {
    const e = (await loadDesign('led-resistor'))!, pick = (supply: number, amps: number) => JSON.stringify(e.design({ ...Object.fromEntries(e.inputs.map((x) => [x.key, x.value])), supply, mA: amps }).choose)
    expect(pick(5, 8)).not.toContain('A transistor'); expect(pick(24, 8)).toContain('A transistor')
  })
  it('are all there, and give sensible words at every corner of their settings', async () => {
    expect(exercises.map((x) => x.id)).toEqual(designs.map((x) => x.id))
    for (const s of designs) {
      const e = (await loadDesign(s.id))!; expect(e.title).toBe(s.title); expect(e.assumptions.length).toBeGreaterThanOrEqual(3); expect(e.tryThis.length).toBeGreaterThanOrEqual(3)
      const corners = e.inputs.reduce<Record<string, number>[]>((all, x) => all.flatMap((v) => [x.min, x.value, x.max].map((n) => ({ ...v, [x.key]: n }))), [{}])
      for (const v of corners) { const r = e.design(v), text = JSON.stringify(r); expect(text, `${e.id} ${JSON.stringify(v)}`).not.toMatch(/NaN|undefined|Infinity|no limit|null/); expect(r.choose.length + r.warnings.length, e.id).toBeGreaterThan(0) }
      const usual = e.design(Object.fromEntries(e.inputs.map((x) => [x.key, x.value]))); expect(usual.steps.length, e.id).toBeGreaterThanOrEqual(4); expect(usual.choose.length, e.id).toBeGreaterThan(0); expect(usual.expect.length, e.id).toBeGreaterThan(0)
    }
  })
})
