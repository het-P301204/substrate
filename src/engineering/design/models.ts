/** The sums behind the design exercises. Plain functions, no texts. */

const E24 = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1]
const E6 = [1, 1.5, 2.2, 3.3, 4.7, 6.8]
/** The nearest value you can buy. `up` never goes below what was asked for, `down` never above. */
export function standard(value: number, way: 'near' | 'up' | 'down' = 'near', series = E24): number {
  const decade = 10 ** Math.floor(Math.log10(value)), list = [...series.map((x) => x * decade), 10 * decade].map((x) => Number(x.toPrecision(3)))
  if (way === 'up') return list.find((x) => x >= value * 0.9999)!
  if (way === 'down') return list.findLast((x) => x <= value * 1.0001)!
  return list.reduce((best, x) => (Math.abs(Math.log(x / value)) < Math.abs(Math.log(best / value)) ? x : best))
}
/** Capacitors come in fewer values. */
export const standardCapacitor = (farads: number, way: 'near' | 'up' = 'up') => standard(farads, way, E6)
/** The next power rating with at least twice the heat. */
export const rating = (watts: number, steps = [0.1, 0.125, 0.25, 0.5, 1, 2, 5]) => steps.find((x) => x >= watts * 2) ?? Infinity

/* LED */
export function ledDrive({ supply, forward, wanted }: { supply: number; forward: number; wanted: number }) {
  const spare = supply - forward, exact = spare / wanted, ohms = spare > 0 ? standard(exact, 'up') : NaN, amps = spare / ohms
  return { spare, exact, ohms, amps, heat: spare * amps, power: supply * amps }
}

/* Divider */
export function divider({ input, output, current }: { input: number; output: number; current: number }) {
  const total = input / current, low = standard((output / input) * total), high = standard((low * (input - output)) / output)
  const real = (input * low) / (low + high), source = (low * high) / (low + high)
  return { low, high, real, error: real / output - 1, source, current: input / (low + high), heat: input ** 2 / (low + high) }
}
/** Output once something with `load` ohms hangs on it. */
export const loaded = (input: number, high: number, low: number, load: number) => { const under = (low * load) / (low + load); return (input * under) / (high + under) }

/* Transistor switch */
export function bipolarSwitch({ pin, load, gainInUse = 10, base = 0.75, saturation = 0.3 }: { pin: number; load: number; gainInUse?: number; base?: number; saturation?: number }) {
  const wanted = load / gainInUse, ohms = standard((pin - base) / wanted, 'down'), amps = (pin - base) / ohms
  return { wanted, ohms, amps, heat: load * saturation + amps * base }
}
export const mosfetHeat = (load: number, resistance: number) => load ** 2 * resistance

/* Thermistor */
/** Resistance of an NTC of `at25` ohms, by the Beta equation. */
export const thermistor = (celsius: number, at25: number, beta: number) => at25 * Math.exp(beta * (1 / (celsius + 273.15) - 1 / 298.15))
export function sensorDivider({ at25, beta, middle, bits, fixed }: { at25: number; beta: number; middle: number; bits: number; fixed?: number }) {
  const r = thermistor(middle, at25, beta), chosen = fixed ?? standard(r), share = (c: number) => { const t = thermistor(c, at25, beta); return chosen / (chosen + t) }
  const steps = 2 ** bits, slope = (c: number) => (share(c + 0.5) - share(c - 0.5)) * steps
  return { sensor: r, fixed: chosen, share, stepsEach: slope(middle), slope }
}

/* Capacitor */
export function burstCapacitor({ amps, seconds, dip }: { amps: number; seconds: number; dip: number }) { const need = (amps * seconds) / dip; return { charge: amps * seconds, need } }

/* RC filter */
export const cutoff = (ohms: number, farads: number) => 1 / (2 * Math.PI * ohms * farads)
/** Share of a sine that gets through a low-pass with this cutoff. */
export const passes = (hertz: number, corner: number) => 1 / Math.sqrt(1 + (hertz / corner) ** 2)
export function lowPass({ corner, farads }: { corner: number; farads: number }) {
  const exact = 1 / (2 * Math.PI * corner * farads), ohms = standard(exact), real = cutoff(ohms, farads)
  return { exact, ohms, real, settle: 5 * ohms * farads }
}

/* Supplies */
export const linearSupply = ({ input, output, amps }: { input: number; output: number; amps: number }) => ({ heat: (input - output) * amps, efficiency: output / input })
/** Ideal buck converter in continuous conduction. Ripple is measured from peak to peak. */
export function buck({ input, output, amps, hertz, share = 0.3 }: { input: number; output: number; amps: number; hertz: number; share?: number }) {
  const duty = output / input, wanted = share * amps, exact = ((input - output) * duty) / (hertz * wanted), henries = standard(exact, 'up', E6), ripple = ((input - output) * duty) / (hertz * henries)
  return { duty, exact, henries, ripple, peak: amps + ripple / 2, capacitor: (dip: number) => ripple / (8 * hertz * dip) }
}

/* Traces. IPC-2221: I = k · ΔT^0.44 · A^0.725, with the area in square mils. */
const MIL = 0.0254
export function trace({ amps, warming, ounces, inside, length }: { amps: number; warming: number; ounces: number; inside: boolean; length: number }) {
  const k = inside ? 0.024 : 0.048, area = (amps / (k * warming ** 0.44)) ** (1 / 0.725), thick = ounces * 1.378
  const width = (area / thick) * MIL, ohms = (0.0172e-6 * (length / 1000)) / ((width / 1000) * (ounces * 35e-6)) * (1 + 0.0039 * (warming + 5))
  return { area, width, ohms, drop: ohms * amps, heat: ohms * amps ** 2 }
}
