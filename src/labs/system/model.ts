/** Caches, address translation and the times of the memory hierarchy, as plain calculations. Page replacement and scheduling are calculated by the models that the drawings already use. */
import { LEVELS, PAGE } from '@/visualizations/computer-architecture/models'
import { CHANGE, paging, plan, requests, type Job, type PageRule, type Paging, type Plan, type Rule } from '@/visualizations/operating-systems/models'

export { PAGE }
export type { Job, PageRule, Paging, Plan, Rule }
const timeOf = (id: string) => LEVELS.find((l) => l.id === id)!.ns
/** Nanoseconds: looking into the cache, and fetching a line from RAM. Orders of magnitude, not the figures of one computer. */
export const HIT = timeOf('cache'), RAM = timeOf('ram'), DRIVE = timeOf('storage')

/* ---- Cache ---- */
/** `lines` places in all, `ways` of them in each set, and `words` in one line. */
export interface CacheShape { lines: number; ways: number; words: number }
/** First time: nobody could have had it. Conflict: a cache of the same size without sets would have had it. Capacity: that one would have missed too. */
export type Miss = 'first' | 'conflict' | 'capacity'
export interface Access { at: number; line: number; set: number; tag: number; offset: number; hit: boolean; miss?: Miss; /** The line that had to go. */ out?: number; /** Lines in each place of each set, after this access. */ slots: (number | undefined)[][] }

export const emptySlots = ({ lines, ways }: CacheShape): (number | undefined)[][] => Array.from({ length: lines / ways }, () => Array<number | undefined>(ways).fill(undefined))
/** Every access in order. In a full set, the line that was not used for longest has to go. */
export function cache(addresses: number[], shape: CacheShape): Access[] {
  const slots = emptySlots(shape), used = new Map<number, number>()
  let whole: number[] = []
  return addresses.map((at, n) => {
    const line = Math.floor(at / shape.words), set = line % slots.length, row = slots[set]
    const hit = row.includes(line), miss: Miss | undefined = hit ? undefined : !used.has(line) ? 'first' : whole.includes(line) ? 'conflict' : 'capacity'
    whole = [line, ...whole.filter((l) => l !== line)].slice(0, shape.lines)
    let out: number | undefined
    if (!hit) {
      let place = row.indexOf(undefined)
      if (place < 0) { place = row.reduce<number>((a, l, i) => (used.get(l!)! < used.get(row[a]!)! ? i : a), 0); out = row[place] }
      row[place] = line
    }
    used.set(line, n)
    return { at, line, set, tag: Math.floor(line / slots.length), offset: at % shape.words, hit, miss, out, slots: slots.map((r) => [...r]) }
  })
}
export function tally(list: Access[]) {
  const count = list.length, hits = list.filter((a) => a.hit).length, of = (m: Miss) => list.filter((a) => a.miss === m).length
  return { count, hits, misses: count - hits, rate: count ? hits / count : 0, first: of('first'), conflict: of('conflict'), capacity: of('capacity'), /** Average access time in nanoseconds. */ ns: count ? HIT + ((count - hits) / count) * RAM : 0 }
}

export type Order = 'row' | 'column'
/** The array is stored row after row, one number in each word. */
export const SIDE = 8
export const through = (order: Order) => Array.from({ length: SIDE * SIDE }, (_, n) => (order === 'row' ? n : (n % SIDE) * SIDE + Math.floor(n / SIDE)))
export const ROUNDS = 4
/** The same few addresses, one after the other, again and again. */
export const spaced = (count: number, spacing: number) => Array.from({ length: count * ROUNDS }, (_, n) => (n % count) * spacing)

/* ---- Address translation ---- */
export type Do = 'read' | 'write' | 'run'
export interface Ask { v: number; what: Do }
export interface Entry { holds: string; can: Do[]; frame?: number }
/** What the program believes it has: eight pages. Two are on the drive, and two were never promised. */
export const space: (Entry | undefined)[] = [
  { holds: 'program code', can: ['read', 'run'], frame: 5 }, { holds: 'program code', can: ['read', 'run'], frame: 2 }, { holds: 'constants', can: ['read'] }, { holds: 'data', can: ['read', 'write'], frame: 7 },
  { holds: 'data', can: ['read', 'write'] }, undefined, undefined, { holds: 'stack', can: ['read', 'write'], frame: 1 },
]
export const SPACE = space.length * PAGE
export const FRAMES = 8
/** Frames that nobody uses at the beginning. Frame 0 belongs to the kernel, frame 4 to another program. */
export const free = [3, 6]
export const MOST_ASKS = 24
const deeds: Record<string, Do> = { r: 'read', w: 'write', x: 'run' }
/** Requests are kept as one short text, such as “4100r 0w”. Anything else in it is passed over. */
export const readAsks = (text: string): Ask[] => text.split(' ').flatMap((t) => { const m = /^(\d{1,5})([rwx])$/.exec(t), v = Number(m?.[1]); return m && v < SPACE ? [{ v, what: deeds[m[2]] }] : [] }).slice(0, MOST_ASKS)
export const writeAsk = ({ v, what }: Ask) => `${v}${what === 'run' ? 'x' : what[0]}`

export type Stage = 'start' | 'split' | 'tlb' | 'table' | 'load' | 'end'
export type End = 'found' | 'protection' | 'nothing'
export interface Moment {
  ask: number; stage: Stage; text: string; end?: End
  v: number; what: Do; page: number; offset: number; /** The answer came from the TLB. */ known?: boolean; /** The page had to be fetched. */ fetched?: boolean; frame?: number; real?: number
  /** Newest first. */ tlb: number[]; /** Frame of each page that is in memory. */ frames: (number | undefined)[]
  hits: number; misses: number; faults: number; refused: number; found: number; /** Times that the table in memory was read. */ reads: number
}
const nice = (n: number) => n.toLocaleString('en-GB')
/** Every request, stage by stage. The TLB and the table remember what happened before. */
export function translations(asks: Ask[], size: number): Moment[] {
  let now: Moment = { ask: -1, stage: 'start', text: 'Nothing has been asked for yet.', v: 0, what: 'read', page: 0, offset: 0, tlb: [], frames: space.map((e) => e?.frame), hits: 0, misses: 0, faults: 0, refused: 0, found: 0, reads: 0 }
  const spare = [...free], out = [now], add = (stage: Stage, text: string, change: Partial<Moment> = {}) => { now = { ...now, stage, text, ...change }; out.push(now) }
  asks.forEach(({ v, what }, ask) => {
    const page = Math.floor(v / PAGE), offset = v % PAGE, entry = space[page], known = now.tlb.includes(page), deed = what === 'run' ? 'run code at' : what === 'write' ? 'write to' : 'read'
    add('split', `The program wants to ${deed} address ${nice(v)}. That is page ${page}, position ${nice(offset)}.`, { ask, v, what, page, offset, known: undefined, fetched: undefined, frame: undefined, real: undefined, end: undefined })
    if (known) add('tlb', `The TLB knows page ${page}: frame ${now.frames[page]}. The page table is not needed.`, { known: true, frame: now.frames[page], hits: now.hits + 1, tlb: [page, ...now.tlb.filter((p) => p !== page)] })
    else {
      add('tlb', `The TLB does not know page ${page}. The processor has to read the page table in memory.`, { known: false, misses: now.misses + 1 })
      if (!entry) { add('table', `The table has no entry for page ${page}.`, { reads: now.reads + 1 }); add('end', 'A fault. The kernel finds that nothing was ever promised at this address, and ends the program. On Linux it says “segmentation fault”.', { end: 'nothing', refused: now.refused + 1 }); return }
      add('table', now.frames[page] === undefined ? `The table says that page ${page} belongs to the program, but is not in memory now.` : `The table says that page ${page} lies in frame ${now.frames[page]}.`, { reads: now.reads + 1, frame: now.frames[page] })
    }
    if (!entry!.can.includes(what)) { add('end', `A protection fault. Page ${page} holds ${entry!.holds}, and may not be used to ${what}. The kernel ends the program before anything has happened.`, { end: 'protection', refused: now.refused + 1 }); return }
    if (now.frames[page] === undefined) {
      const frame = spare.shift()!
      add('load', `A page fault. The program is paused, and the kernel fetches page ${page} from the drive into frame ${frame}, which was free. It corrects the table, and the program repeats the same instruction.`, { fetched: true, frame, faults: now.faults + 1, reads: now.reads + 1, frames: now.frames.map((f, i) => (i === page ? frame : f)) })
    }
    const frame = now.frames[page]!, real = frame * PAGE + offset
    add('end', `Frame ${frame}, position ${nice(offset)}: the real address is ${frame} × ${nice(PAGE)} + ${nice(offset)} = ${nice(real)}.`, { end: 'found', frame, real, found: now.found + 1, tlb: known ? now.tlb : [page, ...now.tlb].slice(0, size) })
  })
  return out
}

/* ---- Page replacement ---- */
export const TEXTBOOK = requests.textbook.join(' ')
/** Page numbers from 0 to 9. With anything else in it, the whole list is refused, so that nothing is guessed. */
export const readPages = (text: string): number[] | undefined => { const list = text.trim().split(/[\s,]+/); return list.length <= 24 && list.every((x) => /^\d$/.test(x)) ? list.map(Number) : undefined }
export const pagesOf = (text: string) => readPages(text) ?? requests.textbook
export const faults = (asks: number[], size: number, rule: PageRule) => paging(asks, size, rule).at(-1)!.state.faults
export const pageRules: [PageRule, string][] = [['fifo', 'First in, first out'], ['lru', 'Least recently used'], ['best', 'Optimal, knows the future']]
export { paging }

/* ---- Scheduling ---- */
export const rules: [Rule, string][] = [['fcfs', 'First come, first served'], ['sjf', 'Shortest job first'], ['srtf', 'Shortest remaining time first'], ['rr', 'Round robin'], ['priority', 'Priorities, may interrupt']]
/** `change`: the core is being made ready for this job. */
export interface Spell { who: 'runs' | 'waits' | 'change' | 'away'; from: number; long: number }
/** What happens to one job, as spells of equal state. */
export function spells(p: Plan, job: number, arrives: number): Spell[] {
  const out: Spell[] = [], { done } = p.results[job]
  p.core.forEach((c, t) => { const who = t < arrives || t >= done ? 'away' : c === job ? 'runs' : c === CHANGE && p.queue[t].at(-1) === job ? 'change' : 'waits', last = out.at(-1); if (last?.who === who) last.long++; else out.push({ who, from: t, long: 1 }) })
  return out
}
export function schedule(jobs: Job[], rule: Rule, slice: number, cost: number) {
  const p = plan(jobs, rule, slice, cost), lost = p.core.filter((c) => c === CHANGE).length
  return { ...p, total: p.core.length, /** Units that went into changing. */ lost, share: lost / p.core.length }
}

/* ---- The levels of memory ---- */
export const KIB = 1024, MIB = KIB * KIB, GIB = KIB * MIB
export interface Level { id: string; name: string; bytes: number; ns: number }
/** Typical of a desktop computer. The times of the first cache, RAM and drive are those of the drawing “Cache and RAM”. */
export const levels = (last: number): Level[] => [
  { id: 'l1', name: 'L1 cache', bytes: 32 * KIB, ns: HIT }, { id: 'l2', name: 'L2 cache', bytes: MIB, ns: 4 }, { id: 'l3', name: 'L3 cache', bytes: last * MIB, ns: 14 }, { id: 'ram', name: 'RAM', bytes: 16 * GIB, ns: RAM }, { id: 'ssd', name: 'SSD', bytes: Infinity, ns: DRIVE },
]
/** 4 KiB, 8 KiB and so on, up to 64 GiB. */
export const sizes = Array.from({ length: 25 }, (_, i) => 4 * KIB * 2 ** i)
export const sizeName = (bytes: number) => (bytes >= GIB ? `${bytes / GIB} GiB` : bytes >= MIB ? `${bytes / MIB} MiB` : `${bytes / KIB} KiB`)
export type Pattern = 'random' | 'order'
/** Numbers of 8 bytes. */
const PER_LINE = 64 / 8, PER_PAGE = PAGE / 8
/**
 * The share of accesses that each level answers, once the program has gone through its data many times.
 * Random: every level holds as much of the data as fits, so its chance is its size divided by that of the data.
 * In order: a level that cannot hold everything has always just lost what comes next. Only the first number of a line, or of a page on the drive, has to be fetched from further away.
 */
export function access(size: number, pattern: Pattern, last = 16) {
  const list = levels(last), home = list.findIndex((l) => size <= l.bytes)
  const share = list.map((l, i) => {
    if (pattern === 'random') return Math.min(1, l.bytes / size) - (i ? Math.min(1, list[i - 1].bytes / size) : 0)
    const far = list[home].id === 'ssd' ? { l1: 1 - 1 / PER_LINE, ram: 1 / PER_LINE - 1 / PER_PAGE, ssd: 1 / PER_PAGE } : home === 0 ? { l1: 1 } : { l1: 1 - 1 / PER_LINE, [list[home].id]: 1 / PER_LINE }
    return (far as Record<string, number>)[l.id] ?? 0
  })
  return { size, home, levels: list.map((l, i) => ({ ...l, share: share[i] })), ns: list.reduce((sum, l, i) => sum + l.ns * share[i], 0) }
}
