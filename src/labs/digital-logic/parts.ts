import type { Kind, Kinds, Pin } from '../engine/types'

type Bits = Record<string, boolean>
export interface LogicKind extends Kind {
  ins: string[]
  outs: string[]
  /** Outputs from inputs, and from what the part remembers. */
  now: (i: Bits, state: number, set: Record<string, unknown>) => Bits
  /** Input that makes it remember, when it goes from 0 to 1. */
  clock?: string
  /** What it remembers after a clock edge. */
  next?: (i: Bits, state: number) => number
  /** Clears it at once, without waiting for the clock. */
  clear?: string
  /** What each output means, for the parts list. */
  rule: string
}

const bit = (n: number, k: number) => Boolean((n >> k) & 1)
const number = (i: Bits, names: string[]) => names.reduce((n, name, k) => n + (i[name] ? 2 ** k : 0), 0)
const spread = (names: string[], n: number): Bits => Object.fromEntries(names.map((name, k) => [name, bit(n, k)]))
const D = ['d0', 'd1', 'd2', 'd3'], Q = ['q0', 'q1', 'q2', 'q3']

const make = (id: string, name: string, group: string, prefix: string, about: string, rule: string, ins: string[], outs: string[], now: LogicKind['now'], more: Partial<LogicKind> = {}): LogicKind => {
  const rows = Math.max(ins.length, outs.length)
  const h = Math.max(rows * 20 + 20, 60), w = more.w ?? 80
  const side = (names: string[], x: number, s: Pin['side']): Pin[] => names.map((n, k) => ({ id: n, name: n.toUpperCase(), x, y: names.length === 1 ? h / 2 : names.length === 2 && rows === 2 ? 20 + k * (h - 40) : 20 + k * 20, side: s }))
  return { id, name, group, prefix, about, rule, w, h, turns: false, pins: [...side(ins, 0, 'l'), ...side(outs, w, 'r')], props: [], ins, outs, now, ...more }
}
const gate = (id: string, name: string, prefix: string, about: string, f: (a: boolean, b: boolean) => boolean) => make(id, name, 'Gates', prefix, about, about, ['a', 'b'], ['y'], (i) => ({ y: f(i.a, i.b) }))

const list: LogicKind[] = [
  make('in', 'Input switch', 'Inputs and outputs', 'IN', 'Gives a 0 or a 1. Click it to flip it.', 'The value you choose.', [], ['y'], (_, __, set) => ({ y: Boolean(set.on) }), { w: 60, h: 40, pins: [{ id: 'y', name: 'value', x: 60, y: 20, side: 'r' }], props: [{ key: 'on', name: 'Value is 1', type: 'toggle', value: false, live: true }] }),
  make('clock', 'Clock', 'Inputs and outputs', 'CLK', 'Beats between 0 and 1. Parts that remember act when it rises.', 'Rises and falls with every tick.', [], ['y'], (_, state) => ({ y: state === 1 }), { w: 60, h: 40, pins: [{ id: 'y', name: 'clock', x: 60, y: 20, side: 'r' }] }),
  make('out', 'Lamp', 'Inputs and outputs', 'OUT', 'Lights up when it receives a 1.', 'Shows its input.', ['a'], [], () => ({}), { w: 60, h: 40, pins: [{ id: 'a', name: 'input', x: 0, y: 20, side: 'l' }] }),
  make('digit', 'Digit display', 'Inputs and outputs', 'DIG', 'Shows four bits as one hexadecimal digit. D0 is worth 1, D3 is worth 8.', 'Shows D3 D2 D1 D0 as a digit.', D, [], () => ({}), { w: 80 }),
  gate('and', 'AND', 'AND', '1 only when both inputs are 1.', (a, b) => a && b),
  gate('or', 'OR', 'OR', '1 when at least one input is 1.', (a, b) => a || b),
  make('not', 'NOT', 'Gates', 'NOT', '1 when its input is 0.', '1 when its input is 0.', ['a'], ['y'], (i) => ({ y: !i.a })),
  gate('nand', 'NAND', 'NAND', '0 only when both inputs are 1.', (a, b) => !(a && b)),
  gate('nor', 'NOR', 'NOR', '1 only when both inputs are 0.', (a, b) => !(a || b)),
  gate('xor', 'XOR', 'XOR', '1 when the inputs differ.', (a, b) => a !== b),
  gate('xnor', 'XNOR', 'XNOR', '1 when the inputs match.', (a, b) => a === b),
  make('half', 'Half adder', 'Arithmetic and routing', 'HA', 'Adds two bits.', 'S is the sum digit, C the carry.', ['a', 'b'], ['s', 'c'], (i) => ({ s: i.a !== i.b, c: i.a && i.b })),
  make('full', 'Full adder', 'Arithmetic and routing', 'FA', 'Adds two bits and the carry from the column before.', 'S is the sum digit, CO the carry out.', ['a', 'b', 'ci'], ['s', 'co'], (i) => { const n = number(i, []) + Number(i.a) + Number(i.b) + Number(i.ci); return { s: bit(n, 0), co: bit(n, 1) } }),
  make('mux', 'Multiplexer, 2 to 1', 'Arithmetic and routing', 'MUX', 'Passes one of two inputs on. S chooses which.', 'Y is D0 while S is 0, and D1 while S is 1.', ['d0', 'd1', 's'], ['y'], (i) => ({ y: i.s ? i.d1 : i.d0 })),
  make('mux4', 'Multiplexer, 4 to 1', 'Arithmetic and routing', 'MX', 'Passes one of four inputs on. S1 and S0 choose which.', 'Y is the input whose number is S1 S0 in binary.', [...D, 's0', 's1'], ['y'], (i) => ({ y: i[D[number(i, ['s0', 's1'])]] })),
  make('decoder', 'Decoder, 2 to 4', 'Arithmetic and routing', 'DEC', 'Turns a two-bit number into one of four separate signals.', 'Only the output whose number is A1 A0 is 1.', ['a0', 'a1'], ['y0', 'y1', 'y2', 'y3'], (i) => spread(['y0', 'y1', 'y2', 'y3'], 1 << number(i, ['a0', 'a1']))),
  make('encoder', 'Priority encoder, 4 to 2', 'Arithmetic and routing', 'ENC', 'Says which of four inputs is 1, as a two-bit number. The highest one wins.', 'Y1 Y0 is the number of the highest input that is 1. V is 1 when there is one.', D, ['y0', 'y1', 'v'], (i) => { const n = number(i, D); return { ...spread(['y0', 'y1'], n ? 31 - Math.clz32(n) : 0), v: n > 0 } }),
  make('dff', 'D flip-flop', 'Memory', 'FF', 'Remembers one bit. It copies D at the moment the clock rises.', 'Q is the remembered bit, QN its opposite. R clears it at once.', ['d', 'clk', 'r'], ['q', 'qn'], (_, state) => ({ q: state === 1, qn: state !== 1 }), { clock: 'clk', clear: 'r', next: (i) => Number(i.d) }),
  make('register', 'Register, 4 bits', 'Memory', 'REG', 'Four flip-flops with one clock. It stores a number while LD is 1.', 'Q3 to Q0 hold the number. It copies D3 to D0 on a clock edge, but only while LD is 1.', [...D, 'ld', 'clk', 'r'], Q, (_, state) => spread(Q, state), { clock: 'clk', clear: 'r', next: (i, state) => (i.ld ? number(i, D) : state) }),
  make('counter', 'Counter, 4 bits', 'Memory', 'CNT', 'Adds one on every clock edge while EN is 1, from 0 to 15 and round again.', 'Q3 to Q0 hold the count. C is 1 at 15, while EN is 1.', ['en', 'clk', 'r'], [...Q, 'c'], (i, state) => ({ ...spread(Q, state), c: state === 15 && i.en }), { clock: 'clk', clear: 'r', next: (i, state) => (i.en ? (state + 1) % 16 : state) }),
]
export const logicKinds = Object.fromEntries(list.map((k) => [k.id, k])) as Record<string, LogicKind> & Kinds
