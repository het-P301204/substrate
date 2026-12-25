/** Circuit formulas behind the electronics drawings. Ideal parts, room temperature, volts, amps, ohms and seconds. */

export function ohm(volts: number, ohms: number, closed: boolean) {
  const amps = closed ? volts / ohms : 0
  return { volts, ohms, closed, amps, watts: volts * amps }
}
export type Ohm = ReturnType<typeof ohm>

/** Two resistors and a switch beside each, one after the other or side by side. */
export function pair({ volts, r1, r2, s1, s2, way }: { volts: number; r1: number; r2: number; s1: boolean; s2: boolean; way: 'series' | 'parallel' }) {
  if (way === 'series') {
    const amps = s1 && s2 ? volts / (r1 + r2) : 0
    return { way, volts, r1, r2, s1, s2, i1: amps, i2: amps, total: amps, v1: amps * r1, v2: amps * r2, together: r1 + r2 }
  }
  const i1 = s1 ? volts / r1 : 0, i2 = s2 ? volts / r2 : 0
  return { way, volts, r1, r2, s1, s2, i1, i2, total: i1 + i2, v1: i1 * r1, v2: i2 * r2, together: 1 / (1 / r1 + 1 / r2) }
}
export type Pair = ReturnType<typeof pair>

/** Charge moving in a wire. `moved` is how far the drawing shifts the electrons, against the conventional current. */
export function flow(ac: boolean, volts: number, t: number, hertz = 0.5) {
  const w = 2 * Math.PI * hertz, level = ac ? volts * Math.sin(w * t) : volts
  return { ac, volts, t, level, moved: ac ? (volts * (1 - Math.cos(w * t))) / w : volts * t, average: ac ? 0 : volts, effective: ac ? volts / Math.SQRT2 : volts }
}
export type Flow = ReturnType<typeof flow>

/** Voltage that is left across a part when it conducts. */
export const DROP = { diode: 0.7, led: 2 }
export type PartKind = 'resistor' | 'capacitor' | 'inductor' | 'diode' | 'led'
/** Moment at which the switch moves from the supply to a plain wire. Time is counted in time constants. */
export const SWITCHED = 5
/** One part in series with 1 kΩ. Capacitor: 1,000 µF, so one time constant is a second. Inductor: 1 H, so it is a millisecond. */
export function response(kind: PartKind, volts: number, reversed: boolean, t: number) {
  const series = 1000, charging = t < SWITCHED, supply = charging ? volts : 0
  const rise = 1 - Math.exp(-Math.min(t, SWITCHED)), fall = Math.exp(-(t - SWITCHED))
  if (kind === 'capacitor') { const v = charging ? volts * rise : volts * rise * fall; return { supply, v, i: (supply - v) / series, charging } }
  if (kind === 'inductor') { const i = (volts / series) * (charging ? rise : rise * fall); return { supply, v: supply - i * series, i, charging } }
  if (kind === 'resistor') return { supply, v: supply / 2, i: supply / 2 / series, charging }
  if (reversed) return { supply, v: -supply, i: 0, charging }
  const i = Math.max(0, (supply - DROP[kind]) / series)
  return { supply, v: supply - i * series, i, charging }
}
export type Response = ReturnType<typeof response>

/** Heat gives every electron about this many volts at room temperature. */
export const THERMAL = 0.02585
export type Junction = 'silicon' | 'red' | 'green' | 'blue'
/** `at10` is the usual voltage at 10 mA. `nm` is the colour of the light. */
export const junctions: Record<Junction, { name: string; at10: number; ideal: number; nm?: number }> = {
  silicon: { name: 'Silicon diode', at10: 0.7, ideal: 1.6 }, red: { name: 'Red LED', at10: 1.9, ideal: 2, nm: 630 }, green: { name: 'Green LED', at10: 2.9, ideal: 2.4, nm: 525 }, blue: { name: 'Blue LED', at10: 3, ideal: 2.4, nm: 465 },
}
export const SERIES = 100
/** A junction behind 100 Ω, solved from the diode equation. */
export function junction(kind: Junction, supply: number) {
  const j = junctions[kind], vt = j.ideal * THERMAL, leak = 0.01 / (Math.exp(j.at10 / vt) - 1)
  const through = (v: number) => leak * (Math.exp(v / vt) - 1)
  // The current rises with the voltage across the junction, and what the resistor leaves over falls, so there is one crossing.
  let low = Math.min(supply, 0), high = Math.max(supply, 0)
  for (let n = 0; n < 60; n++) { const v = (low + high) / 2; if (through(v) > (supply - v) / SERIES) high = v; else low = v }
  const v = (low + high) / 2, i = supply <= 0 ? through(v) : (supply - v) / SERIES
  const builtIn = j.at10 + 0.1
  // The empty zone grows with the square root of the barrier that is left.
  const barrier = Math.max(0.04, 1 - v / builtIn)
  return { kind, supply, v, i, width: Math.sqrt(barrier), glows: !!j.nm && i > 1e-4, photon: j.nm ? 1240 / j.nm : 0 }
}
export type JunctionState = ReturnType<typeof junction>

export const SUPPLY = 5
export const LOAD = 100
export const BASE = 4700
export const GAIN = 100
const GATE = 1.5
const STEEP = 0.12
export type TransistorKind = 'npn' | 'pnp' | 'mosfet'
/** A transistor that switches a 100 Ω lamp on 5 V. NPN and MOSFET sit below the lamp, the PNP above it. */
export function transistor(kind: TransistorKind, input: number) {
  let control = 0, amps = 0, left = SUPPLY
  if (kind === 'mosfet') {
    const drive = input - GATE
    if (drive > 0) {
      const drain = (v: number) => (v < drive ? STEEP * (drive * v - (v * v) / 2) : (STEEP / 2) * drive * drive)
      let low = 0, high = SUPPLY
      for (let n = 0; n < 50; n++) { const v = (low + high) / 2; if (drain(v) > (SUPPLY - v) / LOAD) high = v; else low = v }
      left = (low + high) / 2; amps = (SUPPLY - left) / LOAD
    }
  } else {
    control = Math.max(0, (kind === 'npn' ? input - 0.7 : SUPPLY - 0.7 - input) / BASE)
    const most = (SUPPLY - 0.2) / LOAD
    amps = Math.min(GAIN * control, most); left = SUPPLY - amps * LOAD
  }
  const full = left < 0.45
  return { kind, input, control, amps, left, heat: left * amps, light: (amps * LOAD) / SUPPLY, region: amps < 1e-6 ? 'off' as const : full ? 'on' as const : 'between' as const }
}
export type TransistorState = ReturnType<typeof transistor>

export const RAIL = 9
/** One transistor stage that enlarges a small wave. `rest` is the output voltage without a signal, `gain` the enlargement. */
export function amplifier(millivolts: number, gain: number, rest: number, t: number) {
  const at = (time: number) => { const input = (millivolts / 1000) * Math.sin(2 * Math.PI * time), ideal = rest - gain * input; return { input, ideal, output: Math.max(0.2, Math.min(RAIL, ideal)) } }
  const swing = (gain * millivolts) / 1000
  return { ...at(t), at, t, swing, high: rest + swing > RAIL + 1e-9, low: rest - swing < 0.2 - 1e-9, gain, rest, millivolts }
}
export type AmplifierState = ReturnType<typeof amplifier>

export type CmosGate = 'not' | 'nand' | 'nor'
/** Pairs of opposite transistors. P-types join the output to the supply when their gate is 0, N-types join it to ground when it is 1. */
export function cmos(gate: CmosGate, a: boolean, b: boolean) {
  const p1 = !a, p2 = !b, n1 = a, n2 = b
  const up = gate === 'not' ? p1 : gate === 'nand' ? p1 || p2 : p1 && p2
  const down = gate === 'not' ? n1 : gate === 'nand' ? n1 && n2 : n1 || n2
  return { gate, a, b, p1, p2, n1, n2, up, down, out: up }
}
export type CmosState = ReturnType<typeof cmos>
