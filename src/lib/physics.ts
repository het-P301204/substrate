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
