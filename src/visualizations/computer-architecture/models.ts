import { CELLS, cell, decode, encode, hex, power, show, signed, step, type Cpu } from '@/labs/cpu-simulator/cpu'
import { dice } from '@/labs/microcontroller/basics'
import type { DataFlow, Frame } from '../types'

/* ---- One instruction at a time, on the teaching processor S16 of the lab ---- */

export type Sample = 'add' | 'load' | 'store' | 'jump' | 'program'
export type CycleStage = 'ready' | 'fetch' | 'decode' | 'execute' | 'write'
export interface Cycle { stage: CycleStage; pc: number; ir: number; asm: string; registers: number[]; memory: number[]; alu?: { a: number; b: number; sign: string; result?: number }; address?: number; data?: number; hit?: boolean; flows: DataFlow[]; touched: { register?: number; cell?: number }; done: number }

export const DATA_AT = 20
const op = { load: 1, store: 3, add: 7, jnz: 21, halt: 0 }
/** Memory and registers as they are before the sample begins. */
export function prepare(sample: Sample, a: number, b: number): Cpu {
  const words = { add: [encode(op.add, 0, 1)], load: [encode(op.load, 0, DATA_AT)], store: [encode(op.store, 1, DATA_AT + 1)], jump: [0, 0, 0, encode(op.jnz, 0, 1)], program: [encode(op.load, 0, DATA_AT), encode(op.load, 1, DATA_AT + 1), encode(op.add, 0, 1), encode(op.store, 0, DATA_AT + 2), encode(op.halt, 0, 0)] }[sample]
  const cpu = power(words)
  if (sample === 'load' || sample === 'program') cpu.memory[DATA_AT] = a
  if (sample === 'program') cpu.memory[DATA_AT + 1] = b
  if (sample === 'add') cpu.registers = [a, b, 0, 0]
  if (sample === 'store') cpu.registers = [0, b, 0, 0]
  if (sample === 'jump') cpu.pc = 3
  return cpu
}
/** The real processor runs, and each of its three stages is shown in smaller moments. A small cache remembers groups of four cells. */
export function cycle(sample: Sample, a: number, b: number): Frame<Cycle>[] {
  let cpu = prepare(sample, a, b), done = 0, begun = false
  const known = new Set<number>(), frames: Frame<Cycle>[] = []
  const look = (at: number) => { const hit = known.has(at >> 2); known.add(at >> 2); return hit }
  const add = (text: string, lit: string[], stage: CycleStage, c: Cpu, more: Partial<Cycle> = {}) => frames.push({ text, lit, state: { stage, pc: c.pc, ir: c.ir, asm: begun ? show(c.ir) : '', registers: c.registers, memory: c.memory, flows: [], touched: {}, done, ...more } })
  add(`Ready. The program counter holds ${cell(cpu.pc)}, the address of the next instruction.`, ['pc', 'memory'], 'ready', cpu)
  for (let guard = 0; guard < 6 && !cpu.halted; guard++) {
    const at = cpu.pc, fetched = step(cpu), decoded = step(fetched), after = step(decoded), d = decode(fetched.ir)!, name = d.op.name
    const hit = look(at)
    add(`Fetch: the program counter puts ${cell(at)} on the address bus. ${hit ? 'The cache already has it.' : 'The cache does not have it, so memory must answer.'}`, hit ? ['pc', 'cache'] : ['pc', 'cache', 'memory'], 'fetch', cpu, { address: at, hit, flows: [{ from: 'pc', to: 'cache', tone: 'violet', label: cell(at) }, ...(hit ? [] : [{ from: 'cache', to: 'memory', tone: 'violet' as const, label: cell(at) }])] })
    begun = true
    add(`Fetch: the word ${hex(fetched.ir)} comes back on the data bus and goes into the instruction register. The program counter moves on to ${cell(fetched.pc)}.`, ['cache', 'ir', 'pc'], 'fetch', fetched, { address: at, data: fetched.ir, hit, flows: [{ from: 'cache', to: 'ir', tone: 'cyan', label: hex(fetched.ir) }] })
    add(`Decode: the control unit reads the first bits of ${hex(fetched.ir)}. They mean ${name}. The whole word says “${show(fetched.ir)}”.`, ['ir', 'control'], 'decode', fetched, { flows: [{ from: 'ir', to: 'control', tone: 'cyan', label: name }] })
    if (name === 'ADD') {
      const x = signed(fetched.registers[d.reg]), y = signed(fetched.registers[d.operand]), result = signed(after.registers[d.reg])
      add(`Execute: registers R${d.reg} and R${d.operand} hand ${x} and ${y} to the ALU, and the control unit tells it to add.`, ['registers', 'alu', 'control'], 'execute', fetched, { alu: { a: x, b: y, sign: '+' }, flows: [{ from: 'registers', to: 'alu', tone: 'cyan', label: `${x}, ${y}` }, { from: 'control', to: 'alu', tone: 'amber', label: 'add' }] })
      add(`Execute: the ALU works out ${x} + ${y} = ${result}.`, ['alu'], 'execute', fetched, { alu: { a: x, b: y, sign: '+', result } })
      done++
      add(`Write back: the result ${result} goes into R${d.reg}. The instruction is finished.`, ['alu', 'registers'], 'write', after, { alu: { a: x, b: y, sign: '+', result }, touched: { register: d.reg }, flows: [{ from: 'alu', to: 'registers', tone: 'mint', label: String(result) }] })
    } else if (name === 'LOAD' || name === 'STORE') {
      const where = d.operand, had = look(where), value = signed(name === 'LOAD' ? fetched.memory[where] : fetched.registers[d.reg])
      add(`Execute: the instruction itself names cell ${cell(where)}, and that address goes out. ${name === 'LOAD' ? (had ? 'The cache has it.' : 'The cache does not have it, so memory must answer.') : 'It will be written, not read.'}`, ['control', 'cache', ...(had && name === 'LOAD' ? [] : ['memory'])], 'execute', fetched, { address: where, hit: had, flows: [{ from: 'control', to: 'cache', tone: 'violet', label: cell(where) }] })
      done++
      if (name === 'LOAD') add(`Write back: ${value} comes back on the data bus, and R${d.reg} keeps it. The instruction is finished.`, ['cache', 'registers'], 'write', after, { address: where, data: value, hit: had, touched: { register: d.reg, cell: where }, flows: [{ from: 'cache', to: 'registers', tone: 'mint', label: String(value) }] })
      else add(`Write back: R${d.reg} puts ${value} on the data bus, and cell ${cell(where)} keeps it. The instruction is finished.`, ['registers', 'cache', 'memory'], 'write', after, { address: where, data: value, touched: { register: d.reg, cell: where }, flows: [{ from: 'registers', to: 'cache', tone: 'mint', label: String(value) }, { from: 'cache', to: 'memory', tone: 'mint', label: String(value) }] })
    } else if (name === 'JNZ') { done++; add(`Execute: the last result was not zero, so the jump is taken. The control unit puts ${cell(after.pc)} into the program counter, and the next fetch will come from there.`, ['control', 'pc'], 'execute', after, { flows: [{ from: 'control', to: 'pc', tone: 'violet', label: cell(after.pc) }] }) }
    else { done++; add('Execute: HALT. The processor stops fetching.', ['control'], 'execute', after) }
    cpu = after
    if (sample !== 'program') break
  }
  return frames
}
export const lastCell = CELLS - 1

/* ---- Pipeline ---- */

interface Line { text: string; writes?: string; reads: string[]; load?: boolean; branch?: boolean }
export const lineup: Line[] = [
  { text: 'LOAD R1, [R2]', writes: 'R1', reads: ['R2'], load: true }, { text: 'ADD  R3, R1, R4', writes: 'R3', reads: ['R1', 'R4'] }, { text: 'SUB  R5, R3, R1', writes: 'R5', reads: ['R3', 'R1'] },
  { text: 'JZ   R5, away', reads: ['R5'], branch: true }, { text: 'AND  R6, R4, R2', writes: 'R6', reads: ['R4', 'R2'] }, { text: 'OR   R7, R6, R4', writes: 'R7', reads: ['R6', 'R4'] },
]
export type Slot = 'F' | 'D' | 'X' | 'M' | 'W'
export interface Row { text: string; from: number; slots: { at: number; slot: Slot; waits: boolean }[]; dropped?: boolean }
/** The classic pipeline of five stages. `forward` hands results on directly; `guess` says whether the branch was guessed right. */
export function pipeline(forward: boolean, guess: boolean): { rows: Row[]; cycles: number } {
  const x: number[] = [], rows: Row[] = [], start: number[] = [], d: number[] = []
  let restart = 0
  lineup.forEach((line, i) => {
    const f = i ? Math.max(d[i - 1], restart) : 1
    const dec = Math.max(f + 1, i ? x[i - 1] : 0)
    let ex = Math.max(dec + 1, i ? x[i - 1] + 1 : 0)
    for (const r of line.reads) {
      let from = -1
      for (let k = 0; k < i; k++) if (lineup[k].writes === r) from = k
      // Forwarded: right after the ALU, or after memory for a load. Otherwise the reader waits in D until the value is written.
      if (from >= 0) ex = Math.max(ex, forward ? x[from] + (lineup[from].load ? 2 : 1) : x[from] + 3)
    }
    start.push(f); d.push(dec); x.push(ex)
    const slots: Row['slots'] = []
    for (let c = f; c < dec; c++) slots.push({ at: c, slot: 'F', waits: c > f })
    for (let c = dec; c < ex; c++) slots.push({ at: c, slot: 'D', waits: c > dec })
    slots.push({ at: ex, slot: 'X', waits: false }, { at: ex + 1, slot: 'M', waits: false }, { at: ex + 2, slot: 'W', waits: false })
    rows.push({ text: line.text, from: f, slots })
    if (line.branch && !guess) {
      // Two instructions from the wrong side are already on their way when the branch is worked out.
      restart = ex + 1
      rows.push({ text: 'wrong path', from: dec, slots: Array.from({ length: ex - dec + 1 }, (_, k) => ({ at: dec + k, slot: k === 0 || dec + k < ex ? 'F' as const : 'D' as const, waits: false })), dropped: true }, { text: 'wrong path', from: ex, slots: [{ at: ex, slot: 'F', waits: false }], dropped: true })
    }
  })
  return { rows, cycles: Math.max(...rows.flatMap((r) => r.slots.map((s) => s.at))) }
}

/* ---- Cache ---- */

export type Pattern = 'row' | 'jumps' | 'random' | 'loop'
export const WORDS = 96
export const LINE = 4
export const ACCESSES = 48
/** Nanoseconds. Typical orders of magnitude, not the figures of one computer. */
export const LEVELS = [{ id: 'registers', name: 'Registers', ns: 0.3, holds: 'hundreds of bytes' }, { id: 'cache', name: 'First cache', ns: 1, holds: 'tens of kilobytes' }, { id: 'ram', name: 'RAM', ns: 80, holds: 'some gigabytes' }, { id: 'storage', name: 'SSD', ns: 80_000, holds: 'a terabyte' }]
export function addresses(pattern: Pattern) {
  const random = dice(7)
  return Array.from({ length: ACCESSES }, (_, n) => pattern === 'row' ? n : pattern === 'jumps' ? (n * 12 + Math.floor(n / 8)) % WORDS : pattern === 'loop' ? n % 12 : Math.floor(random() * WORDS))
}
export interface CacheState { at: number; hit?: boolean; /** Newest first. */ lines: number[]; seen: number[]; hits: number; count: number; ns: number; pushed?: number }
/** A cache of whole lines that throws out what was not used for longest. */
export function caching(pattern: Pattern, size: number): Frame<CacheState>[] {
  const [, cache, ram] = LEVELS
  let lines: number[] = [], hits = 0, ns = 0
  const seen: number[] = []
  const frames: Frame<CacheState>[] = [{ text: 'The cache is empty. The processor is about to ask for its first number.', lit: ['cpu'], state: { at: -1, lines: [], seen: [], hits: 0, count: 0, ns: 0 } }]
  addresses(pattern).forEach((at, n) => {
    const line = Math.floor(at / LINE), hit = lines.includes(line)
    lines = [line, ...lines.filter((l) => l !== line)]
    const pushed = lines.length > size ? lines.pop() : undefined
    if (hit) hits++
    ns += hit ? cache.ns : cache.ns + ram.ns
    seen.push(at)
    frames.push({ text: hit ? `Word ${at}: a hit. It is in the cache, and takes about ${cache.ns} ns.` : `Word ${at}: a miss. RAM sends the whole line, words ${line * LINE} to ${line * LINE + LINE - 1}. That takes about ${ram.ns} ns.${pushed !== undefined ? ` Words ${pushed * LINE} to ${pushed * LINE + LINE - 1} had to go.` : ''}`, lit: hit ? ['cpu', 'cache'] : ['cpu', 'cache', 'ram'], state: { at, hit, lines: [...lines], seen: [...seen], hits, count: n + 1, ns, pushed } })
  })
  return frames
}

/* ---- Few fast cores, or many slow ones ---- */

export const CPU = { cores: 8, speed: 1 }
export const GPU = { cores: 2000, speed: 0.1, transfer: 5 }
/** Milliseconds. One small job takes a CPU core 1 ms. `alone` is the share that must run one after the other. */
export function race(jobs: number, alone: number, t: number) {
  const one = jobs * alone, many = jobs - one
  const cpu = one / CPU.speed + Math.max(many / (CPU.cores * CPU.speed), many > 0 ? 1 / CPU.speed : 0)
  const gpu = GPU.transfer + one / GPU.speed + Math.max(many / (GPU.cores * GPU.speed), many > 0 ? 1 / GPU.speed : 0)
  const longest = Math.max(cpu, gpu), now = t * longest
  return { jobs, alone, cpu, gpu, longest, now, cpuDone: Math.min(1, now / cpu), gpuDone: Math.min(1, now / gpu), cpuBusy: now >= cpu ? 0 : now < one / CPU.speed ? 1 : CPU.cores, gpuBusy: now >= gpu ? 0 : now < GPU.transfer ? 0 : now < GPU.transfer + one / GPU.speed ? 1 : Math.min(GPU.cores, Math.round(many)) }
}
export type Race = ReturnType<typeof race>

/* ---- RISC and CISC ---- */

export type Task = 'memory' | 'registers'
export interface Styles { task: Task; tick: number; cisc: string[]; risc: string[]; ciscBytes: number; riscBytes: number; /** What each side is doing in this tick. */ ciscNow?: string; riscNow?: string; riscAt: number; price: number; extra: number; loaded?: number; sum?: number; stored: boolean }
export function styles(task: Task): Frame<Styles>[] {
  const price = 40, extra = 5
  const base = task === 'memory'
    ? { cisc: ['ADD [price], R1'], risc: ['LOAD  R2, [price]', 'ADD   R2, R2, R1', 'STORE R2, [price]'], ciscBytes: 6, riscBytes: 12 }
    : { cisc: ['ADD R2, R1'], risc: ['ADD   R2, R2, R1'], ciscBytes: 2, riscBytes: 4 }
  const at = (tick: number, text: string, more: Partial<Styles>, lit: string[]): Frame<Styles> => ({ text, lit, state: { task, tick, ...base, riscAt: -1, price, extra, stored: false, ...more } })
  return task === 'memory' ? [
    at(0, `A number in memory, ${price}, should grow by ${extra}, which is in a register. Both sides get the same job.`, {}, ['cisc', 'risc', 'memory']),
    at(1, 'Both read the number from memory. The CISC processor does it as a hidden first part of its one instruction. The RISC processor has an instruction just for that.', { ciscNow: 'read memory', riscNow: 'read memory', riscAt: 0, loaded: price }, ['cisc', 'risc', 'memory']),
    at(2, `Both add: ${price} + ${extra} = ${price + extra}.`, { ciscNow: 'add', riscNow: 'add', riscAt: 1, loaded: price, sum: price + extra }, ['cisc', 'risc']),
    at(3, 'Both write the result back. One instruction on the left did what three did on the right, and the work inside was the same.', { ciscNow: 'write memory', riscNow: 'write memory', riscAt: 2, loaded: price, sum: price + extra, stored: true }, ['cisc', 'risc', 'memory']),
  ] : [
    at(0, 'This time both numbers are already in registers.', { loaded: price }, ['cisc', 'risc']),
    at(1, `Both add in one step: ${price} + ${extra} = ${price + extra}. For simple work the two styles hardly differ.`, { ciscNow: 'add', riscNow: 'add', riscAt: 0, loaded: price, sum: price + extra }, ['cisc', 'risc']),
  ]
}

/* ---- One bit, four ways to keep it ---- */

export type CellKind = 'sram' | 'dram' | 'flash' | 'rom'
export interface CellState { kind: CellKind; bit: number; /** 0 to 1. What is physically there. */ level: number; powered: boolean; action: 'idle' | 'write' | 'keep' | 'read' | 'off' | 'on'; /** Read at the end, or undefined while unknown. */ read?: number; lost: boolean }
export const cells: Record<CellKind, { name: string; volatile: boolean; made: string; read: string; use: string }> = {
  sram: { name: 'SRAM', volatile: true, made: 'six transistors', read: 'about 1 ns', use: 'caches and registers' },
  dram: { name: 'DRAM', volatile: true, made: 'one transistor and one capacitor', read: 'tens of ns', use: 'main memory' },
  flash: { name: 'Flash', volatile: false, made: 'one transistor with a trap for charge', read: 'tens of µs', use: 'SSDs, phones, memory cards' },
  rom: { name: 'Mask ROM', volatile: false, made: 'a wire that is there or not', read: 'tens of ns', use: 'the first code in a chip' },
}
export function cellStory(kind: CellKind, bit: number): Frame<CellState>[] {
  const v = cells[kind].volatile, on = { kind, bit, powered: true, lost: false }
  const write: Record<CellKind, string> = {
    sram: `Write ${bit}: the word line opens the two outer transistors, and the bit lines push the loop into the ${bit} state.`, dram: `Write ${bit}: the word line opens the transistor, and the capacitor is ${bit ? 'filled with' : 'emptied of'} charge.`,
    flash: bit ? 'Write 1: the cell is erased. Its trap holds no charge, and that is read as 1. A whole block is erased together.' : 'Write 0: a high voltage forces electrons through the insulation into the trap. That is read as 0.', rom: `This cannot be written. The bit was fixed at ${bit} when the chip was made.`,
  }
  const keep: Record<CellKind, string> = {
    sram: 'Keep: the two halves of the loop hold each other in place, for as long as there is power.', dram: bit ? 'Keep: the charge leaks away. Every few dozen milliseconds the cell is read and filled again. That is the refresh.' : 'Keep: an empty capacitor stays readable as 0. It is still refreshed with the rest of its row.',
    flash: 'Keep: the trap is surrounded by insulation. Nothing needs to be done.', rom: 'Keep: a wire stays a wire.',
  }
  const read: Record<CellKind, string> = {
    sram: `Read: the loop drives the bit lines, which show ${bit}. The cell does not notice.`, dram: `Read: the capacitor gives its charge to the bit line, which shows ${bit}. That empties the cell, so the bit is written back at once.`,
    flash: `Read: a voltage is put on the control gate. ${bit ? 'With an empty trap the transistor conducts: 1.' : 'The trapped electrons hold it back, and it does not conduct: 0.'}`, rom: `Read: ${bit ? 'the wire joins the bit line to 1' : 'there is no wire, so the bit line stays at 0'}.`,
  }
  // Trapped charge stands for 0 in flash, so the level is turned round there.
  const level = kind === 'flash' ? 1 - bit : bit
  return [
    { text: write[kind], lit: ['cell', 'word', 'bit'], state: { ...on, level, action: 'write' } },
    { text: keep[kind], lit: ['cell'], state: { ...on, level: kind === 'dram' ? level * 0.7 : level, action: 'keep' } },
    { text: read[kind], lit: ['cell', 'bit', 'word'], state: { ...on, level, action: 'read', read: bit } },
    { text: v ? `Power off: ${kind === 'sram' ? 'the loop collapses' : 'nobody refreshes the charge, and it is gone within moments'}. The bit is lost.` : 'Power off: nothing changes. The bit does not depend on power.', lit: ['cell', 'power'], state: { ...on, powered: false, level: v ? 0 : level, action: 'off', lost: v } },
    { text: v ? 'Power on again: the cell holds something random. The computer must load its programs anew.' : `Power on again: it still reads ${bit}.`, lit: ['cell', 'bit', 'power'], state: { ...on, level: v ? 0.5 : level, action: 'on', lost: v, read: v ? undefined : bit } },
  ]
}

/* ---- Fetching data from storage ---- */

export type Job = 'random' | 'stream'
export const PIECES = 1000
export const STREAM = 1e9
/** Typical figures: time to find something in ms, and speed in bytes a second. */
export const drives = { hdd: { name: 'Hard disk', seek: 8.5, speed: 200e6 }, sata: { name: 'SATA SSD', seek: 0.09, speed: 550e6 }, nvme: { name: 'NVMe SSD', seek: 0.07, speed: 5e9 } }
/** Milliseconds for a job: many pieces of 4 KB from all over the drive, or one gigabyte in a row. */
export function storage(job: Job, rpm: number, atOnce: number, t: number) {
  const turn = 60000 / rpm, wait = turn / 2
  const time = (seek: number, speed: number, queue: number) => (job === 'random' ? PIECES * (seek / queue + (4096 / speed) * 1000) : seek + (STREAM / speed) * 1000)
  const hdd = time(drives.hdd.seek + wait, drives.hdd.speed, 1), sata = time(drives.sata.seek, drives.sata.speed, Math.min(atOnce, 32)), nvme = time(drives.nvme.seek, drives.nvme.speed, atOnce)
  // The arm swings to a new track, waits for the right spot, and reads.
  const way = t % 1, tracks = [0.35, 0.8, 0.1, 0.6, 0.95, 0.25], n = Math.floor(t) % tracks.length, from = tracks[(n + tracks.length - 1) % tracks.length], to = job === 'random' ? tracks[n] : 0.4 + (Math.floor(t) % 4) * 0.01
  const phase = job === 'stream' ? 'read' : way < 0.4 ? 'seek' : way < 0.85 ? 'wait' : 'read'
  const move = Math.min(1, way / 0.4), track = job === 'stream' ? to : from + (to - from) * move * move * (3 - 2 * move)
  return { job, rpm, atOnce, hdd, sata, nvme, seek: drives.hdd.seek, wait, t, track, phase: phase as 'seek' | 'wait' | 'read' }
}
export type Storage = ReturnType<typeof storage>

/* ---- Flash: pages and blocks ---- */

export type Page = { kind: 'empty' } | { kind: 'data'; name: string } | { kind: 'old'; name: string }
export interface Flash { blocks: Page[][]; wear: number[]; at?: [block: number, page: number]; moved: string[] }
export function flash(): Frame<Flash>[] {
  const PAGES = 6
  let blocks: Page[][] = Array.from({ length: 3 }, () => Array.from({ length: PAGES }, () => ({ kind: 'empty' })))
  const wear = [0, 0, 0], frames: Frame<Flash>[] = []
  const snap = (text: string, lit: string[], more: Partial<Flash> = {}) => frames.push({ text, lit, state: { blocks: structuredClone(blocks), wear: [...wear], moved: [], ...more } })
  const put = (b: number, name: string) => { for (const list of blocks) list.forEach((p, i) => { if (p.kind === 'data' && p.name === name) list[i] = { kind: 'old', name } }); const i = blocks[b].findIndex((p) => p.kind === 'empty'); blocks[b][i] = { kind: 'data', name }; return [b, i] as [number, number] }
  snap('Three blocks with six pages each, all erased. Data is written page by page.', ['block', 'page'])
  let at: [number, number] = [0, 0]
  for (const n of ['A', 'B', 'C', 'D']) at = put(0, n)
  snap('Four files are written: A, B, C and D. Each takes one page.', ['page', 'controller'], { at })
  at = put(0, 'B')
  snap('File B is changed. A page cannot be overwritten, so the new B goes into a free page, and the old one is only marked as out of date.', ['page', 'controller'], { at })
  at = put(0, 'C')
  snap('File C is changed too. Now the first block has no free page left, and two of its pages are waste.', ['page', 'block'], { at })
  at = put(1, 'E')
  snap('A new file E goes into the second block.', ['page'], { at })
  const keep = blocks[0].flatMap((p) => (p.kind === 'data' ? [p.name] : []))
  for (const n of keep) at = put(1, n)
  snap(`To win space back, the controller copies what is still valid, ${keep.join(', ')}, into the second block. This is called garbage collection.`, ['controller', 'page'], { at, moved: keep })
  blocks = blocks.map((b, i) => (i === 0 ? b.map(() => ({ kind: 'empty' as const })) : b)); wear[0]++
  snap('Now the whole first block can be erased. Only whole blocks can, and each erasing wears the block a little.', ['block', 'wear'])
  at = put(2, 'F')
  snap('The next file goes into the third block, not into the one just erased. Spreading the wear makes the drive last longer.', ['wear', 'controller'], { at })
  return frames
}

/* ---- Virtual memory ---- */

export const PAGE = 4096
export type Program = 'music' | 'browser'
type Place = { frame: number } | { disk: true }
export interface Virtual { program: Program; page: number; offset: number; address: number; tables: Record<Program, Place[]>; frames: (string | undefined)[]; stage: 'ask' | 'table' | 'fault' | 'load' | 'found'; frame?: number; real?: number }
const tables = (): Record<Program, Place[]> => ({ music: [{ frame: 2 }, { frame: 5 }, { disk: true }, { frame: 0 }], browser: [{ frame: 1 }, { disk: true }, { frame: 4 }, { frame: 3 }] })
/** An address as the program sees it, and where it really lies. */
export function translate(program: Program, page: number, offset: number): Frame<Virtual>[] {
  const before = tables(), address = page * PAGE + offset, spot = before[program][page], fill = (t: typeof before) => { const f: (string | undefined)[] = Array(6).fill(undefined); for (const who of ['music', 'browser'] as Program[]) t[who].forEach((p, n) => { if ('frame' in p) f[p.frame] = `${who} ${n}` }); return f }
  const at = (text: string, lit: string[], stage: Virtual['stage'], t = before, more: Partial<Virtual> = {}): Frame<Virtual> => ({ text, lit, state: { program, page, offset, address, tables: t, frames: fill(t), stage, ...more } })
  const frames = [
    at(`The ${program === 'music' ? 'music player' : 'browser'} asks for address ${address.toLocaleString('en-GB')}. It believes that all memory is its own.`, ['program'], 'ask'),
    at(`The memory unit splits it: ${address.toLocaleString('en-GB')} is page ${page}, position ${offset.toLocaleString('en-GB')}. It looks up page ${page} in the table of this program.`, ['program', 'table'], 'table'),
  ]
  if ('frame' in spot) return [...frames, at(`Page ${page} lies in frame ${spot.frame} of the real memory. The position inside the page stays the same, so the real address is ${(spot.frame * PAGE + offset).toLocaleString('en-GB')}.`, ['table', 'ram'], 'found', before, { frame: spot.frame, real: spot.frame * PAGE + offset })]
  // The page that makes room belongs to the other program here.
  const after = structuredClone(before), other: Program = program === 'music' ? 'browser' : 'music', victim = after[other].findLastIndex((p) => 'frame' in p), frame = (after[other][victim] as { frame: number }).frame
  after[other][victim] = { disk: true }; after[program][page] = { frame }
  return [...frames,
    at(`Page ${page} is not in RAM. This is a page fault. The program is paused, and the operating system takes over.`, ['table', 'disk'], 'fault'),
    at(`The operating system frees frame ${frame}, which held page ${victim} of the ${other === 'music' ? 'music player' : 'browser'}, and loads the missing page from the drive. That takes about a thousand times as long as reading RAM.`, ['disk', 'ram'], 'load', after, { frame }),
    at(`The table is updated, and the program tries again. Now page ${page} is in frame ${frame}, at the real address ${(frame * PAGE + offset).toLocaleString('en-GB')}. The program never noticed.`, ['table', 'ram'], 'found', after, { frame, real: frame * PAGE + offset }),
  ]
}
