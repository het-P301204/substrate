import { describe, expect, it } from 'vitest'
import { Circuit } from '@/labs/circuit-simulator/circuit'
import type { Settings } from '@/labs/engine/types'
import type { Configs } from '@/labs/experiments/types'
import { tuned } from '@/labs/experiments/write'
import { Micro } from '@/labs/microcontroller/micro'
import { checkConfig } from '@/labs/persistence/files'
import { loadProject } from '.'

/** The program and the wiring of a project, running in the virtual lab. */
async function bench(id: string) {
  const { config } = (await loadProject(id))!.bench!, { board, code } = config as Configs['micro']
  let now = board
  const micro = new Micro(board, code)
  const run = (seconds: number) => { for (let n = 0; n < seconds * 100; n++) micro.advance(0.01); const r = micro.read(); expect(r.fault, id).toBeUndefined(); return r }
  return { run, read: () => micro.read(), set: (part: string, set: Settings) => { now = tuned(now, part, set); micro.edit(now) } }
}
const amps = (r: Awaited<ReturnType<Awaited<ReturnType<typeof bench>>['run']>>, pin: number) => Math.abs(r.gpio[pin].amps)

describe('beginner projects do what they promise, with the program and the wiring on their page', () => {
  it('LED circuit: 7.8 mA', async () => {
    const { config } = (await loadProject('led-circuit'))!.bench!
    expect(checkConfig('circuit', config)).toBeUndefined()
    const c = new Circuit((config as Configs['circuit']).board); c.settle()
    const amps = Math.abs(c.solution!.into.R1[0])
    expect(amps * 1000).toBeGreaterThan(7); expect(amps * 1000).toBeLessThan(8.3)
  })
  it('button and LED: one press, one change', async () => {
    const b = await bench('button-led')
    expect(amps(b.run(0.2), 9)).toBeLessThan(1e-5)
    b.set('BTN1', { on: true }); expect(b.run(1).gpio[9].volts).toBeGreaterThan(4)
    b.set('BTN1', { on: false }); expect(b.run(0.2).gpio[9].volts).toBeGreaterThan(4)
    b.set('BTN1', { on: true }); expect(b.run(0.1).gpio[9].volts).toBeLessThan(0.5)
    b.set('BTN1', { on: false }); b.run(0.2)
  })
  it('dimmable LED: dark at the left, a quarter of the time in the middle, always on at the right', async () => {
    const b = await bench('dimmable-led')
    const share = (at: number) => { b.set('POT1', { at }); return b.run(0.3).gpio[9].duty }
    expect(share(0)).toBe(0); expect(share(50)).toBeCloseTo(0.25, 1); expect(share(100)).toBeCloseTo(1, 2)
  })
  it('thermometer: shows the temperature, also below zero', async () => {
    const b = await bench('digital-thermometer')
    b.run(1.5); b.set('TMP1', { celsius: 25 })
    expect(parseFloat(b.run(2).screens.LCD1![1])).toBeCloseTo(25, 0)
    b.set('TMP1', { celsius: -8 }); expect(parseFloat(b.run(2).screens.LCD1![1])).toBeCloseTo(-8, 0)
  })
  it('night lamp: waits three seconds, and does not flicker between its limits', async () => {
    const b = await bench('night-lamp')
    expect(b.run(1).gpio[13].volts).toBeLessThan(0.5)
    b.set('LDR1', { lux: 1 }); expect(b.run(2).gpio[13].volts).toBeLessThan(0.5); expect(b.run(1.5).gpio[13].volts).toBeGreaterThan(4)
    b.set('LDR1', { lux: 3000 }); expect(b.run(1).gpio[13].volts).toBeGreaterThan(4); b.set('LDR1', { lux: 1 }); b.run(1); expect(b.run(3).gpio[13].volts).toBeGreaterThan(4)
    b.set('LDR1', { lux: 3000 }); expect(b.run(3.5).gpio[13].volts).toBeLessThan(0.5)
  })
  it('buzzer alarm: leave, watch, sound, and treat a cut wire as an open door', async () => {
    const b = await bench('buzzer-alarm'), press = () => { b.set('BTN1', { on: true }); b.run(0.1); b.set('BTN1', { on: false }); b.run(0.1) }
    expect(b.run(1).buzzers.BZ1).toBeFalsy()
    press(); b.run(5); expect(b.read().buzzers.BZ1).toBeFalsy(); b.run(6); expect(b.read().gpio[13].volts).toBeGreaterThan(4)
    b.set('SW1', { on: false }); expect(b.run(0.2).buzzers.BZ1).toBeTruthy()
    b.set('SW1', { on: true }); expect(b.run(1).buzzers.BZ1).toBeTruthy()
    press(); expect(b.run(0.5).buzzers.BZ1).toBeFalsy()
    b.set('SW1', { on: false }); press(); b.run(12); expect(b.read().buzzers.BZ1, 'does not arm with an open door').toBeFalsy()
    b.set('SW1', { on: true }); b.run(0.3); b.set('SW1', { on: false }); expect(b.run(0.3).buzzers.BZ1).toBeTruthy()
  })
  it('voltage monitor: measures the battery, stays below 5 V, and uses two limits', async () => {
    const b = await bench('voltage-monitor'), said = () => parseFloat(b.read().serial.trim().split('\n').at(-1)!)
    b.set('BAT1', { volts: 15 }); expect(b.run(1).gpio[14].volts).toBeLessThan(5); expect(said()).toBeCloseTo(15, 1)
    b.set('BAT1', { volts: 12.6 }); b.run(1); expect(said()).toBeCloseTo(12.6, 1); expect(b.read().gpio[9].volts).toBeGreaterThan(4)
    b.set('BAT1', { volts: 11.5 }); b.run(1); expect(b.read().gpio[10].volts).toBeGreaterThan(4); expect(b.read().gpio[9].volts).toBeLessThan(0.5)
    b.set('BAT1', { volts: 12.1 }); expect(b.run(1).gpio[10].volts).toBeGreaterThan(4)
    b.set('BAT1', { volts: 12.5 }); expect(b.run(1).gpio[10].volts).toBeLessThan(0.5)
  })
  it('servo lid: opens smoothly, waits, closes, and opens again when blocked', async () => {
    const b = await bench('servo-mechanism')
    expect(b.run(0.3).servos.SV1).toBe(10)
    b.set('BTN1', { on: true }); b.run(0.1); b.set('BTN1', { on: false })
    const moving = b.run(0.5).servos.SV1; expect(moving).toBeGreaterThan(30); expect(moving).toBeLessThan(90)
    expect(b.run(1.2).servos.SV1).toBe(100); expect(b.run(3).servos.SV1).toBe(100)
    const closing = b.run(2.6).servos.SV1; expect(closing).toBeLessThan(90)
    b.set('BTN2', { on: true }); b.run(0.1); expect(b.run(0.3).servos.SV1).toBeGreaterThan(closing); b.run(2); b.set('BTN2', { on: false })
    expect(b.run(4).servos.SV1).toBe(100); expect(b.run(3).servos.SV1).toBe(10)
  })
})
