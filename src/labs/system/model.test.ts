import { describe, expect, it } from 'vitest'
import { access, cache, faults, FRAMES, free, GIB, KIB, levels, MIB, PAGE, pagesOf, readAsks, readPages, schedule, sizes, space, spaced, spells, tally, TEXTBOOK, through, translations, writeAsk, type Job } from './model'
import { scenes, stepOf } from './scenes'

describe('cache', () => {
  const run = (addresses: number[], lines: number, ways: number, words: number) => tally(cache(addresses, { lines, ways, words }))
  it('counts what can be counted by hand', () => {
    // Rows: one miss for each of 16 lines. Columns: eight lines in turn, in a cache of four.
    expect(run(through('row'), 4, 4, 4)).toMatchObject({ hits: 48, misses: 16, first: 16, rate: 0.75, ns: 21 })
    expect(run(through('column'), 4, 4, 4)).toMatchObject({ hits: 0, first: 16, capacity: 48, ns: 81 })
    expect(run(through('column'), 8, 8, 4).hits).toBe(48); expect(run(through('row'), 4, 4, 1).hits).toBe(0); expect(run([], 4, 4, 4)).toMatchObject({ rate: 0, ns: 0 })
    expect([...through('column')].sort((a, b) => a - b)).toEqual(through('row'))
  })
  it('gives the textbook answers for 0 8 0 6 8 with four lines of one word', () => {
    // Patterson and Hennessy: five misses with one way, four with two, three with four.
    expect([1, 2, 4].map((ways) => run([0, 8, 0, 6, 8], 4, ways, 1).misses)).toEqual([5, 4, 3])
  })
  it('cuts up an address, and tells conflicts from a cache that is too small', () => {
    expect(cache([45], { lines: 8, ways: 2, words: 4 })[0]).toMatchObject({ line: 11, set: 3, tag: 2, offset: 1 })
    expect(run(spaced(2, 32), 8, 1, 4)).toMatchObject({ hits: 0, first: 2, conflict: 6, capacity: 0 }); expect(run(spaced(2, 36), 8, 1, 4)).toMatchObject({ hits: 6, conflict: 0 })
    expect(run(spaced(4, 32), 8, 2, 4)).toMatchObject({ hits: 0, conflict: 12 }); expect(run(spaced(4, 32), 8, 4, 4)).toMatchObject({ hits: 12 })
    expect(run(spaced(12, 4), 8, 8, 4)).toMatchObject({ hits: 0, capacity: 36, conflict: 0 }); expect(run(spaced(12, 4), 8, 1, 4).hits).toBe(12)
  })
  it('sends away the line that was not used for longest', () => { const list = cache([0, 1, 0, 2, 1], { lines: 2, ways: 2, words: 1 }); expect(list.map((a) => a.out)).toEqual([undefined, undefined, undefined, 1, 0]); expect(list[4].slots).toEqual([[1, 2]]) })
})

describe('address translation', () => {
  const last = (text: string, tlb = 2) => translations(readAsks(text), tlb).at(-1)!
  it('keeps the position and changes the page', () => {
    expect(last('4100r')).toMatchObject({ end: 'found', page: 1, offset: 4, frame: 2, real: 8196, known: false, reads: 1 }); expect(last('12296w').real).toBe(28680); expect(last('32767r').real).toBe(8191)
    for (const [i, e] of space.entries()) if (e) { const m = last(`${i * PAGE + 7}r`); expect(m.real! % PAGE).toBe(7); expect(m.real! / PAGE).toBeLessThan(FRAMES) }
  })
  it('remembers as many pages as the TLB has room for', () => {
    expect(last('0r 5r 4096r 9r')).toMatchObject({ hits: 2, misses: 2, reads: 2 }); expect(last('0r 4096r 12288r 0r', 2)).toMatchObject({ hits: 0, misses: 4 }); expect(last('0r 4096r 12288r 0r', 4)).toMatchObject({ hits: 1, misses: 3 })
  })
  it('fetches a page once, and never gives a frame twice', () => {
    const m = last('16384w 8192r 16385r 8193r', 1); expect(m).toMatchObject({ faults: 2, found: 4, refused: 0 }); const used = m.frames.filter((f) => f !== undefined); expect(new Set(used).size).toBe(used.length); expect(used).toEqual(expect.arrayContaining(free)); expect(used).not.toContain(0); expect(used).not.toContain(4)
  })
  it('refuses what is not allowed, before anything is fetched', () => {
    expect(last('100w')).toMatchObject({ end: 'protection', refused: 1 }); expect(last('100x').end).toBe('found'); expect(last('12288x').end).toBe('protection'); expect(last('8192w')).toMatchObject({ end: 'protection', faults: 0 })
    expect(last('0r 1w')).toMatchObject({ end: 'protection', known: true }); expect(last('24000r')).toMatchObject({ end: 'nothing', refused: 1 }); expect(last('100w').real).toBeUndefined(); expect(last('4100r 100w').real).toBeUndefined()
  })
  it('reads only requests that make sense', () => { expect(readAsks('4100r 32768r -1r x 7 8w')).toEqual([{ v: 4100, what: 'read' }, { v: 8, what: 'write' }]); expect(readAsks('1r '.repeat(50))).toHaveLength(24); for (const t of ['5r', '6w', '7x']) expect(writeAsk(readAsks(t)[0])).toBe(t) })
})

describe('page replacement', () => {
  it('agrees with the textbook, anomaly included', () => {
    const list = pagesOf(TEXTBOOK); expect(list).toEqual([1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5])
    expect([3, 4].map((n) => faults(list, n, 'fifo'))).toEqual([9, 10]); expect([3, 4].map((n) => faults(list, n, 'lru'))).toEqual([10, 8]); expect([3, 4].map((n) => faults(list, n, 'best'))).toEqual([7, 6])
    // Silberschatz, Galvin and Gagne: twenty requests, three frames.
    const long = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]; expect((['fifo', 'lru', 'best'] as const).map((r) => faults(long, 3, r))).toEqual([15, 12, 9])
  })
  it('reads a list, or refuses it', () => { expect(readPages(' 1, 2  3 ')).toEqual([1, 2, 3]); for (const t of ['', '1 a', '12', '1 '.repeat(25)]) expect(readPages(t), t).toBeUndefined() })
})

describe('scheduling', () => {
  const jobs = (...list: [arrives: number, needs: number, rank?: number][]): Job[] => list.map(([arrives, needs, rank = 1], i) => ({ name: 'ABCDE'[i], arrives, needs, rank }))
  it('agrees with the textbook', () => {
    // Silberschatz, Galvin and Gagne: 24, 3 and 3 units at once, then four jobs that arrive one after the other, then five with priorities.
    const three = jobs([0, 24], [0, 3], [0, 3]); expect(schedule(three, 'fcfs', 1, 0).waits).toBe(17); expect(schedule(three, 'sjf', 1, 0).waits).toBe(3); expect(schedule(three, 'rr', 4, 0).waits).toBeCloseTo(17 / 3)
    const four = jobs([0, 8], [1, 4], [2, 9], [3, 5]); expect(schedule(four, 'srtf', 1, 0).waits).toBe(6.5); expect(schedule(four, 'sjf', 1, 0).waits).toBe(7.75)
    expect(schedule(jobs([0, 10, 3], [0, 1, 1], [0, 2, 4], [0, 1, 5], [0, 5, 2]), 'priority', 1, 0).waits).toBe(8.2)
  })
  it('counts what changing costs', () => {
    const list = jobs([0, 2], [0, 2]), p = schedule(list, 'rr', 1, 1); expect(p.core).toEqual([0, -2, 1, -2, 0, -2, 1]); expect(p).toMatchObject({ lost: 3, total: 7, switches: 3 })
    expect(spells(p, 1, 0)).toEqual([{ who: 'waits', from: 0, long: 1 }, { who: 'change', from: 1, long: 1 }, { who: 'runs', from: 2, long: 1 }, { who: 'waits', from: 3, long: 2 }, { who: 'change', from: 5, long: 1 }, { who: 'runs', from: 6, long: 1 }])
    expect(spells(schedule(jobs([0, 1], [3, 1]), 'fcfs', 1, 0), 1, 3)).toEqual([{ who: 'away', from: 0, long: 3 }, { who: 'runs', from: 3, long: 1 }])
  })
  it('finishes even the slowest list that the bench allows', () => { const p = schedule(jobs([20, 20], [20, 20], [20, 20], [20, 20]), 'rr', 1, 3); expect(p.core.filter((c) => c >= 0)).toHaveLength(80); expect(p.total).toBeLessThan(400); expect(p.results.every((r) => r.done > 0)).toBe(true) })
})

describe('the levels of memory', () => {
  it('answer every access exactly once', () => { for (const size of sizes) for (const pattern of ['random', 'order'] as const) for (const last of [8, 16, 32, 64]) { const r = access(size, pattern, last); expect(r.levels.reduce((sum, l) => sum + l.share, 0)).toBeCloseTo(1, 9); expect(r.levels.every((l) => l.share >= 0)).toBe(true); expect(r.levels[r.home].bytes).toBeGreaterThanOrEqual(size) } })
  it('give the averages of a calculation by hand', () => {
    expect(access(32 * KIB, 'random').ns).toBe(1); expect(access(64 * KIB, 'random').ns).toBe(2.5); expect(access(32 * MIB, 'order').ns).toBeCloseTo(7 / 8 + 80 / 8); expect(access(32 * GIB, 'random').ns).toBeCloseTo(40040, -1)
    expect(access(64 * GIB, 'order').ns).toBeCloseTo((448 * 1 + 63 * 80 + 80_000) / 512)
  })
  it('get slower with size, and larger with distance', () => { for (const p of ['random', 'order'] as const) sizes.slice(1).forEach((z, i) => expect(access(z, p).ns).toBeGreaterThanOrEqual(access(sizes[i], p).ns)); const l = levels(16); l.slice(1).forEach((x, i) => { expect(x.ns).toBeGreaterThan(l[i].ns); expect(x.bytes).toBeGreaterThan(l[i].bytes) }) })
})

describe('scenes', () => {
  it('read without a complaint at the start, at the end and beyond it', () => {
    expect(scenes).toHaveLength(6)
    for (const x of scenes) for (const at of [0, 1, 1000]) { const v = { ...Object.fromEntries(x.props.map((p) => [p.key, p.value])), at }, now = stepOf(x, v); expect(now).toBeLessThanOrEqual(x.most(v)); expect(Object.values(x.read(v, now)).every((y) => y !== undefined && !Number.isNaN(y)), x.id).toBe(true); expect(x.formula.length).toBeGreaterThan(150) }
  })
})
