import type { Prop, Settings } from '../engine/types'
import { access, cache, emptySlots, faults, HIT, KIB, MOST_ASKS, paging, pagesOf, RAM, readAsks, readPages, rules, pageRules, schedule, sizes, spaced, tally, TEXTBOOK, through, translations, type Access, type CacheShape, type Job, type Order, type PageRule, type Pattern, type Rule } from './model'

const number = (key: string, name: string, unit: string, value: number, min: number, max: number, step = 1): Prop => ({ key, name, type: 'number', unit, value, min, max, step })
const choice = (key: string, name: string, value: string, options: [string, string][]): Prop => ({ key, name, type: 'choice', value, options })
const toggle = (key: string, name: string, value: boolean): Prop => ({ key, name, type: 'toggle', value })
const text = (key: string, name: string, value: string, hint?: string, check?: (t: string) => string | undefined): Prop => ({ key, name, type: 'text', value, hint, check })
const same = (list: number[]): [string, string][] => list.map((x) => [String(x), String(x)])
/** How far the learner has gone. Kept with the settings, so that a saved copy opens at the same place. */
const at = number('at', 'Step', '', 0, 0, 1000)
/** A whole number, also when a file says 3.4. */
export const whole = (v: Settings, key: string) => Math.round(Number(v[key]))

export type Metrics = Record<string, number | string | boolean>
export interface Scene {
  id: string; name: string; props: Prop[]
  /** Settings that are chosen in the picture itself, and not in the list beside it. */
  inside: string[]
  /** What is calculated, and what is left out. */
  formula: string
  /** Steps from the beginning to the end. */
  most: (v: Settings) => number
  /** `now` lies between 0 and `most`. */
  read: (v: Settings, now: number) => Metrics
}

export const walkShape = (v: Settings): CacheShape => ({ lines: Number(v.lines), ways: Number(v.lines), words: Number(v.words) })
export const setsShape = (v: Settings): CacheShape => ({ lines: 8, ways: Number(v.ways), words: 4 })
export const walkOf = (v: Settings) => cache(through(v.order as Order), walkShape(v))
export const setsOf = (v: Settings) => cache(spaced(whole(v, 'count'), whole(v, 'spacing')), setsShape(v))
export const slotsAt = (list: Access[], now: number, shape: CacheShape) => list[now - 1]?.slots ?? emptySlots(shape)
export const momentsOf = (v: Settings) => translations(readAsks(String(v.asks)), Number(v.tlb))
export const pagingOf = (v: Settings) => paging(pagesOf(String(v.pages)), whole(v, 'frames'), v.rule as PageRule)
export const jobNames = ['A', 'B', 'C', 'D']
export const jobsOf = (v: Settings): Job[] => jobNames.map((name) => ({ name, arrives: whole(v, `${name}-arrives`), needs: whole(v, `${name}-needs`), rank: whole(v, `${name}-rank`) }))
export const planOf = (v: Settings) => schedule(jobsOf(v), v.rule as Rule, whole(v, 'slice'), whole(v, 'cost'))
const jobProps = ([['A', 0, 12, 2], ['B', 0, 3, 3], ['C', 0, 3, 3], ['D', 0, 2, 4]] as const).flatMap(([n, arrives, needs, rank]) => [number(`${n}-arrives`, `Arrival of ${n}`, '', arrives, 0, 20), number(`${n}-needs`, `Length of ${n}`, '', needs, 1, 20), number(`${n}-rank`, `Rank of ${n}`, '', rank, 1, 4)])

export const scenes: Scene[] = [
  { id: 'walk', name: 'Walk through an array', inside: ['at'], formula: `Every access is looked up in a cache whose lines may lie anywhere, and the line that was not used for longest has to go. A look into the cache is taken as ${HIT} nanosecond, and a line from RAM as ${RAM} more. These are typical orders of magnitude, not measurements. Prefetching, further levels of cache and the work between two accesses are left out.`,
    props: [choice('order', 'Walk through the array', 'row', [['row', 'row by row'], ['column', 'column by column']]), choice('lines', 'Lines in the cache', '4', same([2, 4, 8, 16])), choice('words', 'Numbers in one line', '4', same([1, 2, 4, 8])), at],
    most: () => 64,
    read: (v, now) => { const t = tally(walkOf(v).slice(0, now)); return { order: v.order, lines: Number(v.lines), words: Number(v.words), ...t } } },
  { id: 'sets', name: 'Sets of a cache', inside: ['at'], formula: `The cache has 8 lines of 4 numbers. The line number divided by the number of sets leaves a remainder, and that is the set. A miss counts as a conflict if a cache of the same size without sets would have had the line. Times are typical: ${HIT} nanosecond to look, ${RAM} more for RAM. Real caches have hundreds of sets, and the last level spreads addresses with a more complicated rule.`,
    props: [choice('ways', 'Ways, places in each set', '1', [['1', '1, direct mapped'], ['2', '2'], ['4', '4'], ['8', '8, only one set']]), number('spacing', 'Distance between the addresses', '', 32, 4, 64), number('count', 'How many addresses take turns', '', 2, 2, 12), at],
    most: (v) => setsOf(v).length,
    read: (v, now) => {
      const list = setsOf(v), t = tally(list.slice(0, now)), one = tally(cache(list.map((a) => a.at), { lines: 8, ways: 8, words: 4 }))
      return { ways: Number(v.ways), spacing: whole(v, 'spacing'), many: whole(v, 'count'), ...t, ended: now === list.length, /** Sets that were used at all. */ sets: new Set(list.slice(0, now).map((a) => a.set)).size, /** Rate of a cache with one single set, for the whole run. */ whole: one.rate }
    } },
  { id: 'translate', name: 'From page to frame', inside: ['at', 'asks', 'v', 'what'], formula: 'An invented program with 8 pages of 4,096 bytes, on a machine with 8 frames. The page table has one level, so that each look into it is one access to memory. Real tables have four or five levels, and real TLBs hold hundreds of pages or more. A real kernel would end the program after a protection fault. Here you may go on asking. Writing pages back to the drive, and taking a frame from somebody else, are left out.',
    props: [choice('tlb', 'Entries in the TLB', '2', same([1, 2, 4])), number('v', 'Address', '', 4100, 0, 32767), choice('what', 'What to do', 'read', [['read', 'read'], ['write', 'write'], ['run', 'run as code']]), text('asks', 'Requests', ''), at],
    most: (v) => momentsOf(v).length - 1,
    read: (v, now) => { const list = momentsOf(v), m = list[now]; return { tlb: Number(v.tlb), stage: m.stage, end: m.end ?? '', page: m.page, offset: m.offset, what: m.what, known: m.known ?? false, fetched: m.fetched ?? false, real: m.real ?? -1, asked: m.ask + 1, hits: m.hits, misses: m.misses, faults: m.faults, refused: m.refused, found: m.found, reads: m.reads, room: readAsks(String(v.asks)).length < MOST_ASKS } } },
  { id: 'replace', name: 'Which page has to go?', inside: ['at'], formula: 'One program, a fixed number of frames, and a list of requests. The rules are followed exactly. Real kernels only come close to “least recently used”, because noting the time of every access would cost too much. They also weigh whether a page was changed, and whether it belongs to a file.',
    props: [choice('rule', 'Rule', 'fifo', pageRules), number('frames', 'Frames', '', 3, 2, 5), text('pages', 'Pages in the order of the requests', TEXTBOOK, 'digits from 0 to 9', (t) => (readPages(t) ? undefined : 'Up to 24 digits from 0 to 9, with spaces between them.')), toggle('compare', 'Show all rules side by side', false), at],
    most: (v) => pagesOf(String(v.pages)).length,
    read: (v, now) => {
      const asks = pagesOf(String(v.pages)), s = pagingOf(v)[now].state, size = whole(v, 'frames')
      return { rule: v.rule, frames: size, faults: s.faults, hits: s.hits, asked: now, ended: now === asks.length, gone: s.out ?? -1, pages: new Set(asks).size, textbook: asks.join(' ') === TEXTBOOK, /** More frames, and more faults. */ anomaly: faults(asks, 4, 'fifo') > faults(asks, 3, 'fifo') }
    } },
  { id: 'schedule', name: 'Four jobs, one core', inside: ['at', ...jobProps.map((p) => p.key)], formula: 'One core and whole units of time. A job is known to need so much and never waits for a drive or the network. A change of job costs what you set. Think of a unit as a millisecond: a real change then costs only a few thousandths of a unit, plus the time in which the caches fill again. It is exaggerated here so that you can see it. Real systems do not know in advance how long a job will be.',
    props: [choice('rule', 'Rule', 'fcfs', rules), number('slice', 'Time slice for round robin', '', 2, 1, 20), number('cost', 'Cost of a change of job', '', 0, 0, 3), ...jobProps, at],
    most: (v) => planOf(v).total,
    read: (v, now) => {
      const p = planOf(v), jobs = jobsOf(v), waits = p.results.map((r) => r.waits)
      return {
        rule: v.rule, slice: whole(v, 'slice'), cost: whole(v, 'cost'), now, ended: now === p.total, waits: p.waits, response: p.response, turnaround: p.turnaround, total: p.total, lost: p.lost, share: p.share, switches: p.switches, longest: Math.max(...waits),
        /** Somebody came later than A, is more important, and got the core at once. */ urgent: jobs.some((j, i) => i > 0 && j.arrives > jobs[0].arrives && j.rank < jobs[0].rank && j.arrives < p.results[0].done && p.results[i].first <= whole(v, 'cost') && p.results[0].turnaround > jobs[0].needs), late: jobs[0].arrives === 0 && jobs.slice(1).every((j) => j.arrives === 1),
        likeFirst: p.core.join() === schedule(jobs, 'fcfs', 1, whole(v, 'cost')).core.join(),
      }
    } },
  { id: 'levels', name: 'Where the time jumps', inside: ['at'], formula: 'Sizes and times are typical of a desktop computer, not measured on yours: 32 KiB, 1 MiB and 16 MiB of cache, 16 GiB of RAM and an SSD. The average follows from the share of accesses that each level answers. Real curves are rounder. The TLB often runs out before the last cache does, prefetching hides much of the way in order, and other programs want their part of the cache too.',
    props: [choice('pattern', 'The program reads', 'random', [['random', 'at random places'], ['order', 'in order, again and again']]), choice('last', 'Size of the L3 cache', '16', [['8', '8 MiB'], ['16', '16 MiB'], ['32', '32 MiB'], ['64', '64 MiB']]), at],
    most: () => sizes.length - 1,
    read: (v, now) => { const last = Number(v.last), r = access(sizes[now], v.pattern as Pattern, last); return { pattern: v.pattern, last, kib: sizes[now] / KIB, ns: r.ns, level: r.levels[r.home].id, times: access(sizes[now], 'random', last).ns / access(sizes[now], 'order', last).ns } } },
]
export const getScene = (id: string) => scenes.find((x) => x.id === id) ?? scenes[0]
/** The step that is shown. A file may ask for one that does not exist. */
export const stepOf = (scene: Scene, v: Settings) => Math.min(whole(v, 'at'), scene.most(v))
export const measure = (scene: Scene, v: Settings): Metrics => scene.read(v, stepOf(scene, v))
