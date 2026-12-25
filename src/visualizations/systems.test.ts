import { describe, expect, it } from 'vitest'
import { decode, encode } from '@/labs/riscv/riscv'
import { coherence, instructions, joined, layout, stories, translate, type Isa, type Story } from './computer-architecture/systems-models'
import { areas, bottleneck, filing, HEAP, paging, plan, program, requests, sound, switching, throughput, type Act, type Bug, type Job, type Load, type PageRule, type Rule } from './operating-systems/models'
import { alu, halfValue, readByte, readHalf, ring, toHalf, wrap4, type AluOp } from './digital-logic/numbers-models'

const bytes = (text: string) => text.split(' ').map((x) => parseInt(x, 16))

describe('numbers as bits', () => {
  it('reads a byte in every way', () => { for (let n = 0; n < 256; n++) { const r = readByte(n); expect(parseInt(r.bits.join(''), 2)).toBe(n); expect(parseInt(r.hex, 16)).toBe(n); expect(r.signed).toBe(new Int8Array([n])[0]); expect(r.weights.reduce((a, b) => a + b)).toBe(n) } })
  it('adds on a ring of sixteen, and notices when it leaves the range', () => {
    for (let a = -8; a < 8; a++) for (let b = -8; b < 8; b++) { const r = ring(a, b); expect(r.sum).toBe(((a + b) << 28) >> 28); expect(r.overflow).toBe(a + b > 7 || a + b < -8); expect(r.carry).toBe((a & 15) + (b & 15) > 15); expect(parseInt(r.bitsSum.join(''), 2)).toBe((a + b) & 15) }
    expect([wrap4(8), wrap4(-9), wrap4(16)]).toEqual([-8, 7, 0])
  })
  it('knows half precision: known values, and there and back for all of them', () => {
    for (const [word, value] of [[0x3c00, 1], [0xc000, -2], [0x7bff, 65504], [0x0400, 2 ** -14], [0x0001, 2 ** -24], [0x3555, 0.333251953125], [0x2e66, 0.0999755859375], [0x7c00, Infinity], [0x0000, 0]]) { expect(halfValue(word)).toBe(value); expect(toHalf(value)).toBe(word) }
    expect(toHalf(0.1)).toBe(0x2e66); expect(toHalf(65519)).toBe(0x7bff); expect(toHalf(65520)).toBe(0x7c00); expect(halfValue(0x7e00)).toBeNaN()
    for (let w = 0; w < 0x7c00; w += 7) expect(toHalf(halfValue(w))).toBe(w)
    expect(readHalf(toHalf(1)).gap).toBe(2 ** -10); expect(readHalf(toHalf(2048)).gap).toBe(2)
  })
  it('calculates like a processor, with every flag', () => {
    for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) for (const op of ['add', 'sub', 'and', 'or', 'xor'] as AluOp[]) {
      const r = alu(a, b, op), want = { add: a + b, sub: a - b, and: a & b, or: a | b, xor: a ^ b }[op] & 15, s = (n: number) => (n << 28) >> 28
      expect(r.result, `${a} ${op} ${b}`).toBe(want); expect(r.zero).toBe(want === 0); expect(r.negative).toBe(want > 7)
      if (op === 'add') { expect(r.carry).toBe(a + b > 15); expect(r.overflow).toBe(s(a) + s(b) !== s(want)) }
      if (op === 'sub') { expect(r.carry).toBe(a >= b); expect(r.overflow).toBe(s(a) - s(b) !== s(want)) }
    }
  })
})

describe('instructions', () => {
  /** What LLVM made of the same lines, copied from the object files. */
  const reference: Record<Isa, string> = {
    riscv: '33 85 c5 00 13 85 55 00 33 f5 c5 00 03 a5 85 00 23 a4 a5 00 63 08 b5 00 ef 00 00 01', arm64: '20 00 02 8b 20 14 00 91 20 00 02 8a 20 08 40 b9 20 08 00 b9 80 00 00 54 04 00 00 94',
    x86: '48 01 d8 48 83 c0 05 48 21 d8 8b 43 08 89 43 08 74 0e e8 0b 00 00 00',
  }
  it('have the bytes of a real assembler, and pieces that add up to them', () => {
    for (const [isa, list] of Object.entries(instructions)) {
      expect(Object.values(list).map((x) => x.bytes).join(' '), isa).toBe(reference[isa as Isa])
      for (const x of Object.values(list)) { const b = bytes(x.bytes), order = isa === 'x86' ? b : [...b].reverse(); expect(joined(x), `${isa} ${x.asm}`).toBe(order.map((n) => n.toString(2).padStart(8, '0')).join('')); expect(x.does).toHaveLength(3) }
    }
  })
  it('agree with the processor of the lab', () => { for (const x of Object.values(instructions.riscv)) { const word = parseInt(joined(x), 2), d = decode(word)!; expect(encode(d.op, d)).toBe(word); expect(x.asm.startsWith(d.op.name)).toBe(true) } })
})

describe('memory', () => {
  it('lays out bytes as real languages do', () => {
    const b = (k: Parameters<typeof layout>[0], big = false) => layout(k, big).cells.map((c) => c.byte)
    expect(b('number')).toEqual([0x78, 0x56, 0x34, 0x12]); expect(b('number', true)).toEqual([0x12, 0x34, 0x56, 0x78]); expect(b('text')).toEqual([...Buffer.from('Hé 👋\0')]); expect(b('text', true)).toEqual(b('text'))
    const record = Buffer.alloc(12); record.writeUInt8(65, 0); record.writeInt32LE(1000, 4); record.writeInt16LE(7, 8); expect(b('record')).toEqual([...record]); expect(b('list', true)).toEqual([0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 3])
  })
  it('translates addresses, faults where it must, and never changes the offset', () => {
    const end = (v: number, write = false, warm = false) => translate(v, write, warm).at(-1)!.state
    expect(end(0x1042)).toMatchObject({ stage: 'done', physical: 0x0742, reads: 3 }); expect(end(0x1042, false, true)).toMatchObject({ stage: 'done', physical: 0x0742, reads: 1, hit: true }); expect(end(0x0010, true)).toMatchObject({ stage: 'fault', why: 'not allowed' }); expect(end(0x0010, true, true).why).toBe('not allowed')
    expect(end(0x1234)).toMatchObject({ stage: 'fault', why: 'on the drive' }); expect(end(0x5000).why).toBe('not mapped'); expect(end(0x1900).why).toBe('not mapped'); expect(end(0xffff)).toMatchObject({ physical: 0x13ff })
    for (let v = 0; v < 65536; v += 37) { const x = end(v); if (x.stage === 'done') expect(x.physical! & 255).toBe(v & 255) }
  })
  it('keeps the promise of coherence: one writer, or many readers with the same value', () => {
    for (const s of Object.keys(stories) as Story[]) for (const { state: { copies: [a, b], memory } } of coherence(s)) {
      const valid = [a, b].filter((x) => x.state !== 'I'); if (valid.some((x) => x.state === 'M' || x.state === 'E')) expect(valid).toHaveLength(1)
      for (const x of valid) if (x.state !== 'M') expect(x.value).toEqual(memory)
    }
    const messages = (s: Story) => coherence(s).at(-1)!.state.messages
    expect(messages('alone')).toBe(1); expect(messages('fight')).toBe(6); expect(messages('false')).toBeGreaterThanOrEqual(5); expect(messages('share')).toBe(4)
    expect(coherence('share').at(-1)!.state).toMatchObject({ copies: [{ state: 'S', value: [6] }, { state: 'S', value: [6] }], memory: [6] })
    // Two numbers in one line: each core changes only its own, and neither is lost.
    expect(coherence('false').at(-1)!.state).toMatchObject({ copies: [{ value: [8, 9] }, { value: [8, 9] }], memory: [8, 9] })
  })
})

describe('scheduling', () => {
  const jobs = (...x: [number, number, number?][]): Job[] => x.map(([arrives, needs, rank = 1], i) => ({ name: 'ABCD'[i], arrives, needs, rank })), show = (j: Job[], r: Rule, slice?: number, cost?: number) => plan(j, r, slice, cost).core.map((n) => (n === -1 ? '-' : n === -2 ? '|' : 'ABCD'[n])).join('')
  it('gives the averages of textbooks', () => {
    const long = jobs([0, 24], [0, 3], [0, 3])
    expect(plan(long, 'fcfs').waits).toBe(17); expect(plan(long, 'sjf').waits).toBe(3); expect(plan(long, 'rr', 4).waits).toBeCloseTo(17 / 3, 9)
    expect(plan(jobs([0, 6], [0, 8], [0, 7], [0, 3]), 'sjf').waits).toBe(7)
    const late = jobs([0, 8], [1, 4], [2, 9], [3, 5]); expect(plan(late, 'srtf').waits).toBe(6.5); expect(plan(late, 'sjf').waits).toBe(7.75); expect(show(late, 'srtf').slice(0, 6)).toBe('ABBBBD')
  })
  it('follows each rule', () => {
    expect(show(jobs([0, 3], [0, 3]), 'rr', 1)).toBe('ABABAB'); expect(show(jobs([0, 3], [0, 3]), 'rr', 2)).toBe('AABBAB'); expect(show(jobs([0, 4, 3], [1, 2, 1], [2, 1, 2]), 'priority')).toBe('ABBCAAA'); expect(show(jobs([2, 2], [6, 1]), 'fcfs')).toBe('--AA--B')
    expect(show(jobs([0, 2], [0, 2]), 'rr', 1, 1)).toBe('A|B|A|B'); expect(plan(jobs([0, 2], [0, 2]), 'rr', 1, 1).switches).toBe(3)
  })
  it('never loses work, never counts a negative wait, and shortest first is never beaten when all are there', () => {
    for (let n = 0; n < 300; n++) { const r = (k: number) => 1 + ((n * 7919 + k * 104729) % 9), all = jobs([0, r(1)], [0, r(2)], [0, r(3)], [0, r(4)]), mixed = jobs([0, r(1), r(5)], [r(2), r(3), r(6)], [r(4), r(5), r(7)], [r(6), r(7), r(8)])
      const least = plan(all, 'sjf').waits; for (const rule of ['fcfs', 'rr', 'srtf'] as Rule[]) expect(plan(all, rule).waits).toBeGreaterThanOrEqual(least)
      for (const rule of ['fcfs', 'sjf', 'srtf', 'rr', 'priority'] as Rule[]) { const p = plan(mixed, rule, 2, 1); mixed.forEach((j, i) => { expect(p.core.filter((c) => c === i)).toHaveLength(j.needs); expect(p.results[i].waits).toBeGreaterThanOrEqual(0); expect(p.results[i].waits).toBe(p.queue.filter((q) => q.includes(i)).length) }) } }
  })
})
describe('pages, stacks and files', () => {
  const faults = (rule: PageRule, size: number, list = requests.textbook) => paging(list, size, rule).at(-1)!.state.faults
  it('counts the page faults of the textbook, with Belady’s anomaly', () => { expect([faults('fifo', 3), faults('fifo', 4), faults('lru', 3), faults('lru', 4), faults('best', 3), faults('best', 4)]).toEqual([9, 10, 10, 8, 7, 6]) })
  it('is never better than the rule that knows the future', () => { for (const list of Object.values(requests)) for (const size of [2, 3, 4, 5]) for (const rule of ['fifo', 'lru', 'clock'] as PageRule[]) expect(faults(rule, size, list)).toBeGreaterThanOrEqual(faults('best', size, list)); expect(faults('lru', 3, requests.loop)).toBe(12) })
  it('gives registers back exactly as they were', () => { for (const threads of [true, false]) { const f = switching(threads); expect(f.at(-1)!.state.cpu).toEqual(f[2].state.cpu); expect(f.some((x) => x.state.map === 'b')).toBe(!threads) } })
  it('never lets two living blocks overlap, and tells each kind of trouble', () => {
    for (const bug of ['none', 'leak', 'after', 'deep'] as Bug[]) { const f = areas(bug); for (const { state } of f) { expect(program[bug][state.line], bug).toBeTruthy(); const live = state.heap.filter((b) => b.state !== 'free').sort((a, b) => a.at - b.at); live.forEach((b, i) => { expect(b.at + b.size).toBeLessThanOrEqual(live[i + 1]?.at ?? HEAP) }) } expect(f.some((x) => x.state.trouble), bug).toBe(true) }
    expect(areas('none').at(-1)!.state).toMatchObject({ stack: [], heap: [] })
  })
  it('keeps the books of the file system in order, unless the power fails without a journal', () => {
    for (const act of ['write', 'rename', 'delete', 'crash'] as Act[]) for (const j of [true, false]) { const f = filing(act, j); expect(sound(f[0].state)).toBe(true); expect(sound(f.at(-1)!.state), `${act} ${j}`).toBe(true); expect(f.at(-1)!.state.journal).toEqual([]) }
    expect(filing('crash', true).at(-1)!.state.names).toHaveLength(3); expect(filing('crash', false).at(-1)!.state.names).toHaveLength(2); expect(filing('delete', true).at(-1)!.state.blocks[2]).toBe('img 1')
  })
})
describe('bottlenecks', () => {
  it('agree with queueing theory', () => {
    // Two equal stations and n customers: throughput n / ((n + 1) · D).
    for (const n of [1, 2, 5, 12]) expect(throughput(10, 10, n, 1).x).toBeCloseTo(n / ((n + 1) * 10), 9)
    const many = throughput(40, 10, 200, 1); expect(many.x).toBeCloseTo(1 / 40, 6); expect(many.cpu).toBeCloseTo(1, 6); expect(throughput(80, 0, 1, 8).x).toBeCloseTo(1 / 80, 9); expect(throughput(80, 0, 400, 8).x).toBeCloseTo(8 / 80, 3)
  })
  it('find the narrow place that one expects', () => {
    const b = (x: Partial<Load>) => bottleneck({ programs: 12, cores: 4, ram: 32, fast: true, work: 'mixed', ...x })
    expect(b({ work: 'sums' }).narrow).toBe('processor'); expect(b({ work: 'files', fast: false }).narrow).toBe('drive'); expect(b({ ram: 8 }).narrow).toBe('memory'); expect(b({ ram: 8, fast: false }).tasks).toBeLessThan(b({ fast: false }).tasks / 10); expect(b({ programs: 1 }).narrow).toBe('none')
    expect(b({ work: 'sums', cores: 8 }).tasks / b({ work: 'sums', cores: 4 }).tasks).toBeGreaterThan(1.6); expect(b({ work: 'files', fast: false, cores: 8 }).tasks / b({ work: 'files', fast: false }).tasks).toBeLessThan(1.05)
  })
})
