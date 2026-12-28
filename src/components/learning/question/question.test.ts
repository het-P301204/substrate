import { describe, expect, it } from 'vitest'
import type { BankQuestion, Given, Scope } from '@/learning/types'
import { judge, secondsFor } from '@/learning/assess'
import { complete, mixed, muddled } from './mix'
import { answered, attemptOf, certain, end, give, go, left, newRun, over, pass, readRun, settled, waiting } from './run'
import { eligible, levelsFrom, titleOf } from './setup'

const base = { topic: 'dns', level: 1 as const, prompt: 'A question', why: '' }, yes = { text: 'r', why: '', right: true as const }, no = { text: 'w', why: '' }
const flag: BankQuestion = { ...base, id: 'a.flag', lesson: 'how-dns-works', form: 'truefalse', right: true }, short: BankQuestion = { ...base, id: 'a.short', form: 'short', model: 'm', must: [] }, order: BankQuestion = { ...base, id: 'a.order', form: 'order', items: ['1', '2', '3', '4'] }
const gaps: BankQuestion = { ...base, id: 'a.gaps', form: 'blanks', text: '___ and ___', gaps: [['one'], ['two']] }, single: BankQuestion = { ...base, id: 'a.single', form: 'single', answers: [yes, no, no] }, lab: BankQuestion = { ...base, id: 'a.lab', form: 'lab', experiment: 'dns-resolution' }
const list = [flag, short, order], scope: Scope = { kind: 'topic', ref: 'dns', title: 'DNS' }, bench = () => false, T = 1_000_000, right: Given = { form: 'flag', value: true }
const practice = () => newRun(scope, 'practice', list, T, 'run', 7), timed = () => newRun(scope, 'timed', list, T, 'run', 7)

describe('orders', () => {
  it('stay the same for a seed, and are complete', () => { expect(mixed(6, 3, 'x')).toEqual(mixed(6, 3, 'x')); expect([...mixed(6, 3, 'x')].sort()).toEqual([0, 1, 2, 3, 4, 5]); expect(new Set(Array.from({ length: 40 }, (_, s) => mixed(6, s, 'x').join())).size).toBeGreaterThan(30) })
  it('put every answer everywhere about equally often', () => { const first = [0, 0, 0, 0]; for (let s = 0; s < 2000; s++) first[mixed(4, s, 'q')[0]]++; for (const n of first) expect(Math.abs(n - 500)).toBeLessThan(90) })
  it('never begin solved', () => { for (let s = 0; s < 300; s++) { expect(muddled(3, s, 'y')).not.toEqual([0, 1, 2]); expect(judge(order, { form: 'places', places: muddled(4, s, 'y') })).toBeLessThan(1) } })
})
it('knows when an answer is whole', () => {
  expect(complete(gaps, { form: 'texts', texts: ['one', ' '] })).toBe(false); expect(complete(gaps, { form: 'texts', texts: ['one', 'x'] })).toBe(true); expect(complete(single, { form: 'pick', picks: [] })).toBe(false); expect(complete(flag, { form: 'flag', value: false })).toBe(true); expect(complete(short, { form: 'judged', text: '', score: 0 })).toBe(false)
  const match: BankQuestion = { ...base, id: 'm', form: 'match', pairs: [['a', '1'], ['b', '2']] }; expect(complete(match, { form: 'places', places: [0, -1] })).toBe(false); expect(complete(match, { form: 'places', places: [0, 1] })).toBe(true)
})

describe('practice', () => {
  it('asks for certainty before the result, and closes the answer after it', () => {
    let r = give(practice(), 0, right); expect(settled(r, flag)).toBe(false); r = certain(r, 'guess', T + 9000); expect(r.steps[0]).toMatchObject({ checked: true, sure: 'guess', seconds: 9 }); expect(settled(r, flag)).toBe(true)
    expect(give(r, 0, { form: 'flag', value: false }).steps[0].given).toEqual(right); expect(certain(r, 'sure', T + 10_000).steps[0].sure).toBe('guess')
  })
  it('waits until a written answer is compared, and keeps its text', () => {
    let r = go(certain(give(practice(), 0, right), 'sure', T + 1000), 1, T + 60_000); r = certain(give(r, 1, { form: 'judged', text: 'mine', score: 0 }), 'sure', T + 80_000); expect(settled(r, short)).toBe(false)
    r = give(r, 1, { form: 'judged', text: 'changed', score: 0.5 }); expect(r.steps[1].given).toEqual({ form: 'judged', text: 'mine', score: 0.5 }); expect(settled(r, short)).toBe(true); expect(r.steps[0].seconds).toBe(1); expect(r.steps[1].seconds).toBe(20)
  })
  it('keeps only what was answered', () => {
    expect(attemptOf(practice(), list, T, bench)).toBeUndefined()
    let r = go(certain(give(practice(), 0, right), 'guess', T + 5000), 1, T + 5000); r = pass(r, T + 8000); const a = attemptOf(r, list, T + 9000, bench)!
    expect(a.responses).toEqual([{ question: 'a.flag', topic: 'dns', lesson: 'how-dns-works', score: 1, sure: 'guess', seconds: 5 }, { question: 'a.short', topic: 'dns', score: 0, sure: 'unsure', seconds: 3 }]); expect(a).toMatchObject({ id: 'run', mode: 'practice', seconds: 8 }); expect(a.limit).toBeUndefined(); expect(settled(r, short)).toBe(true); expect(answered(r, list)).toBe(2)
  })
  it('does not count an hour away', () => expect(certain(give(practice(), 0, right), 'sure', T + 3_600_000).steps[0].seconds).toBe(900))
})

describe('timed', () => {
  const limit = list.reduce((n, q) => n + secondsFor(q), 0)
  it('ends by itself, and what is open is not known', () => {
    let r = timed(); expect(r.limit).toBe(limit); expect(left(r, T)).toBe(limit); expect(over(r, T + limit * 1000 - 1)).toBe(false); expect(over(r, T + limit * 1000)).toBe(true)
    r = certain(give(r, 0, right), 'sure', T + 1000); expect(r.steps[0].checked).toBeUndefined(); r = give(r, 0, { form: 'flag', value: false }); expect(r.steps[0].given).toEqual({ form: 'flag', value: false }); r = give(r, 0, right)
    r = end(r, T + limit * 1000 + 50_000); expect(r.ended).toBe(T + limit * 1000); expect(over(r, T + 1e9)).toBe(false); const a = attemptOf(r, list, T + 1e6, bench)!
    expect(a.responses.map((x) => [x.score, x.sure])).toEqual([[1, 'sure'], [0, 'unsure'], [0, 'unsure']]); expect(a.seconds).toBe(limit)
  })
  it('lets nobody answer after the end, except to compare', () => {
    let r = end(give(timed(), 1, { form: 'judged', text: 'mine', score: 0 }), T + 20_000); expect(waiting(r, list)).toEqual([1]); expect(give(r, 0, right).steps[0].given).toBeUndefined(); expect(certain(r, 'sure', T).steps[0].sure).toBeUndefined()
    r = give(r, 1, { form: 'judged', text: 'mine', score: 1 }); expect(waiting(r, list)).toEqual([]); expect(attemptOf(r, list, T + 90_000, bench)).toMatchObject({ seconds: 20, responses: [{ score: 0 }, { score: 1 }, { score: 0 }] })
  })
  it('gives part of the points for gaps that were half filled', () => { const r = end(give(newRun(scope, 'timed', [gaps], T, 'x', 1), 0, { form: 'texts', texts: ['one', ''] }), T + 5000); expect(attemptOf(r, [gaps], T, bench)!.responses[0]).toMatchObject({ score: 0.5, sure: 'unsure' }) })
})

describe('storage and setup', () => {
  it('brings a run back as it was, and refuses a broken one', () => {
    const r = go(certain(give(timed(), 0, right), 'sure', T + 1000), 2, T + 2000); expect(readRun(JSON.stringify(r))).toEqual(r); expect(readRun(null)).toBeUndefined(); expect(readRun('{')).toBeUndefined()
    for (const bad of [{ at: 9 }, { ids: [] }, { mode: 'exam' }, { limit: undefined }, { steps: [] }, { scope: { kind: 'x', ref: '', title: '' } }]) expect(readRun(JSON.stringify({ ...r, ...bad }))).toBeUndefined()
    expect(readRun(JSON.stringify({ ...r, steps: [{ given: { form: 'pick', picks: 'all' }, seconds: -4 }, {}, {}] }))!.steps).toEqual([{ seconds: 0 }, { seconds: 0 }, { seconds: 0 }])
  })
  it('chooses levels and leaves the bench out of timed ones', () => {
    expect(levelsFrom('3,1,9', 'topic', 'gentle', [])).toEqual([1, 3]); expect(levelsFrom(null, 'topic', 'gentle', [])).toEqual([1, 2, 3, 4]); expect(levelsFrom(null, 'domain', 'gentle', [flag])).toEqual([1, 2]); expect(levelsFrom(null, 'domain', 'steep', [flag])).toEqual([1, 2, 3, 4])
    const all = { levels: [1, 2, 3, 4] as (1 | 2 | 3 | 4)[], forms: [] }; expect(eligible([flag, lab], { ...all, mode: 'timed' })).toEqual([flag]); expect(eligible([flag, lab], { ...all, mode: 'practice' })).toHaveLength(2); expect(eligible([flag, lab], { ...all, forms: ['lab'], mode: 'practice' })).toEqual([lab])
    expect(titleOf('chapter', 'addressing/addresses', { paths: [] })).toBeTruthy(); expect(titleOf('topic', 'nowhere', { paths: [] })).toBeUndefined(); expect(titleOf('path', 'x', { paths: [] })).toBeUndefined()
  })
})
