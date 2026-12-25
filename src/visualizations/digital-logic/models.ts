import { builtCircuits, evaluate, gateCircuits, gateRules, truthTable, type GateType, type Signals } from '@/lib/logic'

export const gates = Object.keys(gateRules) as GateType[]
export function gate(type: GateType, a: boolean, b: boolean) {
  const circuit = gateCircuits.find((c) => c.id === type)!
  const out = evaluate(circuit, { a, b }).g
  return { type, a, b, out, rows: truthTable(circuit).map((r) => ({ inputs: circuit.inputs.map((i) => r.inputs[i.id]), out: r.signals.g })) }
}
export type GateState = ReturnType<typeof gate>

export const circuitOf = (id: string) => builtCircuits.find((c) => c.id === id)!
export function adder(full: boolean, inputs: Signals) {
  const circuit = circuitOf(full ? 'full-adder' : 'half-adder'), signals = evaluate(circuit, inputs)
  const total = circuit.inputs.filter((i) => signals[i.id]).length
  return { full, circuit, signals, total, sum: signals.sum, carry: signals.carry }
}
export type AdderState = ReturnType<typeof adder>

export const WIDTH = 8
export const bits = (n: number, width = WIDTH) => Array.from({ length: width }, (_, i) => (n >> i) & 1)
export interface Addition { a: number; b: number; subtract: boolean; /** What really goes into the lower row: b, or b with every bit flipped. */ lower: number; /** Lowest first. */ carries: number[]; sums: (number | undefined)[]; column: number; result: number; exact: number; overflow: boolean }
/** Adds column by column, as a chain of full adders does. Subtracting adds the flipped number, and one. */
export function addition(a: number, b: number, subtract: boolean) {
  const lower = subtract ? b ^ 255 : b, x = bits(a), y = bits(lower), carries = [Number(subtract)], sums: (number | undefined)[] = Array(WIDTH).fill(undefined)
  const exact = subtract ? a - b : a + b, result = (a + lower + Number(subtract)) & 255
  const state = (column: number): Addition => ({ a, b, subtract, lower, carries: [...carries], sums: [...sums], column, result, exact, overflow: exact < 0 || exact > 255 })
  const frames = [{ text: subtract ? `To take away ${b}, flip all its bits and add 1. The 1 goes in as the first carry.` : `Two numbers of eight bits, ${a} and ${b}. Adding starts on the right, as on paper.`, lit: subtract ? ['lower', 'carry'] : ['upper', 'lower'], state: state(-1) }]
  for (let n = 0; n < WIDTH; n++) {
    const total = x[n] + y[n] + carries[n], sum = total & 1, carry = total >> 1
    sums[n] = sum; carries.push(carry)
    frames.push({ text: `Column worth ${2 ** n}: ${x[n]} + ${y[n]}${carries[n] ? ' + 1 carried' : ''} = ${total}. In binary that is ${carry}${sum}, so write ${sum}${carry ? ' and carry 1 to the left' : ', and nothing is carried'}.`, lit: ['column', 'sum', ...(carry ? ['carry'] : [])], state: state(n) })
  }
  const kept = exact < 0 ? `This row reads ${result} as a plain number. Read with a sign, it is ${exact < -128 ? 'too small for eight bits' : exact}.` : exact > 255 ? `The true answer, ${exact}, needs a ninth bit. Eight bits keep only ${result}.` : `The row reads ${result}.`
  frames.push({ text: kept, lit: ['sum'], state: state(WIDTH) })
  return frames
}

/** Four ways in and one out, or one in and four out. Two select bits choose. */
export function choose(way: 'mux' | 'demux', data: boolean[], input: boolean, s1: boolean, s0: boolean) {
  const at = Number(s1) * 2 + Number(s0)
  return { way, data, input, s1, s0, at, out: data[at], outs: [0, 1, 2, 3].map((n) => n === at && input) }
}
export type ChooseState = ReturnType<typeof choose>

export type ClockedKind = 'flipflop' | 'register' | 'counter'
export interface Clocked { kind: ClockedKind; tick: number; clock: boolean; /** Bits on the inputs, lowest first. */ d: boolean[]; q: boolean[]; rows: { clock: boolean; d: number; q: number }[]; edge: boolean }
/** What waits at the inputs during each half cycle. It often changes right after an edge, and the output does not care. */
const single = [0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1]
const numbers = [5, 5, 9, 9, 3, 12, 12, 12, 7, 7, 1, 1, 15, 15, 6, 6]
const HALVES = 16
export function clocked(kind: ClockedKind) {
  const wide = kind === 'flipflop' ? 1 : 4, value = (q: boolean[]) => q.reduce((n, b, i) => n + (b ? 2 ** i : 0), 0)
  let q: boolean[] = Array(wide).fill(false)
  const rows: Clocked['rows'] = []
  return Array.from({ length: HALVES }, (_, tick) => {
    const clock = tick % 2 === 1, edge = clock, before = value(q)
    // A counter feeds its own value plus one back to its inputs.
    const next = kind === 'counter' ? (before + 1) % 16 : (kind === 'flipflop' ? single : numbers)[tick]
    // The edge catches what was waiting before it.
    const waiting = kind === 'counter' ? next : (kind === 'flipflop' ? single : numbers)[tick - 1] ?? 0
    if (edge) q = Array.from({ length: wide }, (_, i) => !!((waiting >> i) & 1))
    const now = value(q), show = kind === 'counter' ? (now + 1) % 16 : next
    rows.push({ clock, d: show, q: now })
    const text = edge
      ? kind === 'counter' ? `The clock rises. All four flip-flops take their new value together, and ${before} becomes ${now}.` : now === before ? `The clock rises. ${waiting} was waiting, and it was already stored.` : `The clock rises. The ${wide > 1 ? 'register takes' : 'flip-flop takes'} the ${waiting} that was waiting.`
      : kind === 'counter' ? `Between two rising edges nothing changes. The adder already has ${show} ready.` : `The clock is low. The input may change to ${show}, and the output stays ${now}.`
    return { text, lit: edge ? ['clock', 'store', 'output'] : ['input'], state: { kind, tick, clock, d: Array.from({ length: wide }, (_, i) => !!((show >> i) & 1)), q: [...q], rows: [...rows], edge } as Clocked }
  })
}
