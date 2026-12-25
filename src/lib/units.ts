const prefixes: [number, string][] = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']]
/** Units that are never written with a prefix. */
const plain = new Set(['', '%', '°C', 'days', 'years', 'steps', 'dB', 'cm', 'ms', 'mAh', 'cycles', 'bits', 'mm²', 'ppm', 'lx', 'km', 'dBm', '°'])

/** Three figures and a sensible prefix: 0.0123 A becomes 12.3 mA. */
export function si(value: number, unit: string): string {
  const tidy = (n: number) => Number(n.toPrecision(3)).toLocaleString('en-GB', { maximumFractionDigits: 4 })
  if (!Number.isFinite(value)) return 'no limit'
  if (plain.has(unit) || value === 0) return `${tidy(value)}${unit === '%' || !unit ? unit : ` ${unit}`}`
  const [size, prefix] = prefixes.find(([p]) => Math.abs(value) >= p * 0.9995) ?? prefixes.at(-1)!
  return `${tidy(value / size)} ${prefix}${unit}`
}
