/** Numbers as bits, and an ALU made of four equal slices. No drawing here. */
export const bitsOf = (n: number, width: number) => Array.from({ length: width }, (_, i) => (n >> (width - 1 - i)) & 1)
export const flip = (n: number, bit: number) => n ^ (1 << bit)

/* ---- One byte ---- */
export function readByte(n: number) {
  const bits = bitsOf(n, 8), letter = n >= 32 && n < 127 ? String.fromCharCode(n) : undefined
  return { n, bits, weights: bits.map((b, i) => b * 2 ** (7 - i)), hex: n.toString(16).toUpperCase().padStart(2, '0'), signed: n > 127 ? n - 256 : n, letter }
}
export type ByteState = ReturnType<typeof readByte>

/* ---- Two's complement with four bits ---- */
export const wrap4 = (n: number) => ((((n + 8) % 16) + 16) % 16) - 8
export function ring(a: number, b: number) {
  const raw = (a & 15) + (b & 15), sum = wrap4(a + b)
  return { a, b, sum, exact: a + b, /** Left the range from −8 to 7. */ overflow: a + b !== sum, /** A fifth bit came out. */ carry: raw > 15, bitsA: bitsOf(a & 15, 4), bitsB: bitsOf(b & 15, 4), bitsSum: bitsOf(raw & 15, 4) }
}
export type RingState = ReturnType<typeof ring>

/* ---- Half precision: 1 sign bit, 5 bits of exponent, 10 bits of fraction ---- */
export function halfValue(word: number) {
  const sign = word >> 15 ? -1 : 1, e = (word >> 10) & 31, f = word & 1023
  if (e === 31) return f ? NaN : sign * Infinity
  return e ? sign * (1 + f / 1024) * 2 ** (e - 15) : sign * (f / 1024) * 2 ** -14
}
/** The nearest number of the format. Ties go to the even one. */
export function toHalf(x: number) {
  if (Number.isNaN(x)) return 0x7e00
  const sign = x < 0 || Object.is(x, -0) ? 0x8000 : 0, a = Math.abs(x)
  if (a >= 65520) return sign | 0x7c00
  const e = Math.max(-14, Math.floor(Math.log2(a || 2 ** -30))), scaled = a / 2 ** (e - 10), low = Math.floor(scaled), rest = scaled - low
  const whole = rest > 0.5 || (rest === 0.5 && low % 2) ? low + 1 : low
  return sign | (whole >= 1024 ? ((e + 15) << 10) + (whole - 1024) : whole)
}
export function readHalf(word: number) {
  const e = (word >> 10) & 31, f = word & 1023, value = halfValue(word), size = word & 0x7fff
  const kind: 'zero' | 'tiny' | 'usual' | 'infinite' | 'none' = e === 31 ? (f ? 'none' : 'infinite') : e ? 'usual' : f ? 'tiny' : 'zero'
  const next = size < 0x7c00 ? Math.abs(halfValue(size + 1)) : undefined, gap = next !== undefined && Number.isFinite(next) ? next - Math.abs(value) : undefined
  return { word, bits: bitsOf(word, 16), sign: word >> 15, e, f, value, kind, gap, power: e ? e - 15 : -14, lead: e ? 1 : 0 }
}
export type HalfState = ReturnType<typeof readHalf>

/* ---- An ALU of four slices ---- */
export type AluOp = 'add' | 'sub' | 'and' | 'or' | 'xor'
export interface Slice { a: 0 | 1; b: 0 | 1; /** b, turned round for a subtraction. */ b2: 0 | 1; carryIn: 0 | 1; carryOut: 0 | 1; and: 0 | 1; or: 0 | 1; xor: 0 | 1; sum: 0 | 1; out: 0 | 1 }
export function alu(a: number, b: number, op: AluOp) {
  const slices: Slice[] = [], sub = op === 'sub'
  let carry = (sub ? 1 : 0) as 0 | 1
  for (let n = 0; n < 4; n++) {
    const x = ((a >> n) & 1) as 0 | 1, y = ((b >> n) & 1) as 0 | 1, y2 = (y ^ Number(sub)) as 0 | 1, half = (x ^ y2) as 0 | 1
    const s: Slice = { a: x, b: y, b2: y2, carryIn: carry, and: (x & y) as 0 | 1, or: (x | y) as 0 | 1, xor: (x ^ y) as 0 | 1, sum: (half ^ carry) as 0 | 1, carryOut: ((x & y2) | (half & carry)) as 0 | 1, out: 0 }
    s.out = op === 'and' ? s.and : op === 'or' ? s.or : op === 'xor' ? s.xor : s.sum
    slices.push(s); carry = s.carryOut
  }
  const result = slices.reduce((sum, s, n) => sum + s.out * 2 ** n, 0), sums = op === 'add' || sub
  return { a, b, op, slices, result, zero: result === 0, negative: slices[3].out === 1, carry: sums && carry === 1, overflow: sums && slices[3].carryIn !== slices[3].carryOut }
}
export type AluState = ReturnType<typeof alu> & { bit: number }
