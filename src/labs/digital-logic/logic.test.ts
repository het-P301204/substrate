import { describe, expect, it } from 'vitest'
import type { Board } from '../engine/types'
import { asNumber, Logic, truthTable } from './logic'

const board = (items: Record<string, string>, ...wires: string[]): Board => ({ items: Object.entries(items).map(([id, kind]) => ({ id, kind, x: 0, y: 0 })), wires: wires.map((w) => w.split(' ') as [string, string]) })
const set = (b: Board, on: Record<string, boolean | number>): Board => ({ ...b, items: b.items.map((i) => (i.id in on ? { ...i, set: { on: Boolean(on[i.id]) } } : i)) })
const pulse = (c: Logic) => { c.step(); c.step() }

describe('logic parts', () => {
  it.each([['and', '0001'], ['or', '0111'], ['nand', '1110'], ['nor', '1000'], ['xor', '0110'], ['xnor', '1001']])('%s', (kind, expected) => {
    const rows = truthTable(board({ A: 'in', B: 'in', G: kind, O: 'out' }, 'A.y G.a', 'B.y G.b', 'G.y O.a'), ['A', 'B'], ['O'])
    expect(rows.map((r) => Number(r.outputs[0])).join('')).toBe(expected)
  })
  it('half and full adders add', () => {
    const half = truthTable(board({ A: 'in', B: 'in', G: 'half', S: 'out', C: 'out' }, 'A.y G.a', 'B.y G.b', 'G.s S.a', 'G.c C.a'), ['A', 'B'], ['C', 'S'])
    for (const { inputs: [a, b], outputs: [c, s] } of half) expect(2 * Number(c) + Number(s)).toBe(Number(a) + Number(b))
    const full = truthTable(board({ A: 'in', B: 'in', I: 'in', G: 'full', S: 'out', C: 'out' }, 'A.y G.a', 'B.y G.b', 'I.y G.ci', 'G.s S.a', 'G.co C.a'), ['A', 'B', 'I'], ['C', 'S'])
    for (const { inputs, outputs: [c, s] } of full) expect(2 * Number(c) + Number(s)).toBe(inputs.filter(Boolean).length)
  })
  it('multiplexers, the decoder and the encoder choose correctly', () => {
    const mux = truthTable(board({ A: 'in', B: 'in', S: 'in', G: 'mux', O: 'out' }, 'A.y G.d0', 'B.y G.d1', 'S.y G.s', 'G.y O.a'), ['A', 'B', 'S'], ['O'])
    for (const { inputs: [a, b, s], outputs: [y] } of mux) expect(y).toBe(s ? b : a)
    const names = ['D0', 'D1', 'D2', 'D3', 'S0', 'S1']
    const four = truthTable(board({ ...Object.fromEntries(names.map((n) => [n, 'in'])), G: 'mux4', O: 'out' }, ...names.map((n) => `${n}.y G.${n.toLowerCase()}`), 'G.y O.a'), names, ['O'])
    for (const { inputs, outputs: [y] } of four) expect(y).toBe(inputs[Number(inputs[4]) + 2 * Number(inputs[5])])
    const dec = truthTable(board({ A: 'in', B: 'in', G: 'decoder', W: 'out', X: 'out', Y: 'out', Z: 'out' }, 'A.y G.a0', 'B.y G.a1', 'G.y0 W.a', 'G.y1 X.a', 'G.y2 Y.a', 'G.y3 Z.a'), ['B', 'A'], ['W', 'X', 'Y', 'Z'])
    dec.forEach((r, n) => expect(r.outputs.map(Number)).toEqual([0, 1, 2, 3].map((k) => Number(k === n))))
    const enc = truthTable(board({ A: 'in', B: 'in', C: 'in', D: 'in', G: 'encoder', Y: 'out', X: 'out', V: 'out' }, 'A.y G.d3', 'B.y G.d2', 'C.y G.d1', 'D.y G.d0', 'G.y1 Y.a', 'G.y0 X.a', 'G.v V.a'), ['A', 'B', 'C', 'D'], ['Y', 'X', 'V'])
    enc.forEach((r, n) => { expect(r.outputs[2]).toBe(n > 0); if (n) expect(2 * Number(r.outputs[0]) + Number(r.outputs[1])).toBe(Math.floor(Math.log2(n))) })
  })
})

describe('parts that remember', () => {
  it('a flip-flop copies D on the rising edge only, and clears at once', () => {
    let b = board({ D: 'in', R: 'in', CLK: 'clock', F: 'dff' }, 'D.y F.d', 'CLK.y F.clk', 'R.y F.r')
    const c = new Logic(b)
    b = set(b, { D: 1 }); c.flip(b); expect(c.at['F.q']).toBe(false)
    c.step(); expect(c.at['F.q']).toBe(true); expect(c.at['F.qn']).toBe(false)
    b = set(b, { D: 0 }); c.flip(b); c.step(); expect(c.at['F.q'], 'a falling edge changes nothing').toBe(true)
    b = set(b, { R: 1 }); c.flip(b); expect(c.at['F.q']).toBe(false)
  })
  it('two flip-flops in a row shift, rather than passing a bit straight through', () => {
    const b = set(board({ D: 'in', CLK: 'clock', F: 'dff', G: 'dff' }, 'D.y F.d', 'F.q G.d', 'CLK.y F.clk', 'CLK.y G.clk'), { D: 1 })
    const c = new Logic(b)
    pulse(c); expect([c.at['F.q'], c.at['G.q']]).toEqual([true, false])
    pulse(c); expect([c.at['F.q'], c.at['G.q']]).toEqual([true, true])
  })
  it('the counter counts to 15 and starts again, and a second one can follow it', () => {
    const b = set(board({ E: 'in', CLK: 'clock', A: 'counter', B: 'counter' }, 'E.y A.en', 'CLK.y A.clk', 'CLK.y B.clk', 'A.c B.en'), { E: 1 })
    const c = new Logic(b)
    for (let n = 1; n <= 40; n++) { pulse(c); expect(asNumber(c.at, ['A.q0', 'A.q1', 'A.q2', 'A.q3', 'B.q0', 'B.q1', 'B.q2', 'B.q3'])).toBe(n) }
  })
  it('the register loads only while LD is 1', () => {
    let b = set(board({ X: 'in', L: 'in', CLK: 'clock', R: 'register' }, 'X.y R.d0', 'X.y R.d2', 'L.y R.ld', 'CLK.y R.clk'), { X: 1 })
    const c = new Logic(b)
    pulse(c); expect(c.state.R ?? 0).toBe(0)
    b = set(b, { L: 1 }); c.flip(b); pulse(c); expect(c.state.R).toBe(5)
    b = set(b, { L: 0, X: 0 }); c.flip(b); pulse(c); expect(c.state.R).toBe(5)
  })
})

describe('faults', () => {
  it('finds a circuit that never settles, joined outputs and loose inputs', () => {
    expect(new Logic(board({ N: 'not' }, 'N.y N.a')).read().problems[0].text).toContain('never settles')
    expect(new Logic(board({ A: 'in', B: 'in', O: 'out' }, 'A.y O.a', 'B.y O.a')).read().problems[0].text).toContain('joined at their outputs')
    expect(new Logic(board({ G: 'and' })).read().problems[0].text).toContain('G A')
  })
  it('a latch made of two NOR gates holds its bit', () => {
    let b = board({ S: 'in', R: 'in', P: 'nor', Q: 'nor' }, 'R.y P.a', 'Q.y P.b', 'S.y Q.a', 'P.y Q.b')
    const c = new Logic(b)
    b = set(b, { S: 1 }); c.flip(b); expect(c.at['P.y']).toBe(true)
    b = set(b, { S: 0 }); c.flip(b); expect(c.at['P.y']).toBe(true)
    b = set(b, { R: 1 }); c.flip(b); expect(c.at['P.y']).toBe(false)
    b = set(b, { R: 0 }); c.flip(b); expect(c.at['P.y']).toBe(false)
  })
})
