/** Forward voltage of the red indicator LED used in the circuit lab. */
export const LED_FORWARD = 2
/** Above this a small indicator LED is likely to be damaged. */
export const LED_LIMIT = 0.03

/** Constant-forward-voltage model of a battery, resistor and LED in series. */
export function ledCircuit(volts: number, ohms: number) {
  const current = Math.max(0, (volts - LED_FORWARD) / ohms)
  return { current, resistorHeat: current * current * ohms, overloaded: current > LED_LIMIT, lit: current > 0.0003 }
}

/** Free-space path loss in dB, with distance in metres and frequency in MHz. */
export const pathLoss = (metres: number, megahertz: number) => 20 * Math.log10(metres) + 20 * Math.log10(megahertz) - 27.55

/** The frequency a sampled sine appears to have. */
export const apparentFrequency = (frequency: number, rate: number) => Math.abs(frequency - rate * Math.round(frequency / rate))

/** Gate voltage at which the lesson's model transistor starts to conduct. */
export const THRESHOLD = 0.7
/** Square-law model of a saturated MOSFET, with a gain of 2 mA/V². */
export const drainCurrent = (gate: number) => 0.5 * 0.002 * Math.max(0, gate - THRESHOLD) ** 2

/** Output of a TMP36-style sensor: 0.5 V at 0 °C and 10 mV more for each degree. */
export const tmp36 = (celsius: number) => 0.5 + celsius / 100
/** The number an ideal analog-to-digital converter reports. */
export const adcCode = (volts: number, reference: number, bits: number) => Math.min(2 ** bits - 1, Math.max(0, Math.floor((volts / reference) * 2 ** bits)))

/** Average current of something that wakes for `on` seconds in every `every` seconds. Currents in amps. */
export const averageCurrent = ({ awake, asleep, on, every }: { awake: number; asleep: number; on: number; every: number }) => {
  const share = Math.min(1, on / every)
  return awake * share + asleep * (1 - share)
}
