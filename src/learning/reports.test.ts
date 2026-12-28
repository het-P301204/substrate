import { describe, expect, it } from 'vitest'
import { addDays, dayOf } from './days'
import { bucket, buckets, estimateAndRecord } from './history'
import type { Records } from './progress'
import { report, reportList, tablesOf, toCSV, toMarkdown } from './reports'
import { fresh } from './revision'
import { emptyLearning } from './store'
import type { PortfolioProject } from './types'

const today = '2026-12-26', at = (d: string, h = 12) => new Date(`${d}T${String(h).padStart(2, '0')}:00`).getTime()
const entry: PortfolioProject = { id: 'p', name: 'Lamp | desk', about: 'A lamp.\nWith two lines.', field: 'electronics', difficulty: 2, technologies: ['PWM'], hardware: [], software: [], objectives: '', notes: '', challenges: '', results: 'It works.', images: [], links: [{ label: 'Plans', url: 'https://example.org/a' }], status: 'done', created: at('2026-12-01'), finished: '2026-12-22', lessons: [], skills: ['subnetting'] }
const records = (): Records => ({
  ...emptyLearning(), lessons: { subnetting: { at: 'next', seen: ['intro'], updated: at('2026-12-22'), done: at('2026-12-22') }, ipv6: { at: 'next', seen: ['intro'], updated: at('2026-12-13'), done: at('2026-12-13') } }, topics: {}, ticks: {}, notes: [], runs: {},
  time: { '2026-12-22': { 'lesson:subnetting': 1200, 'experiment:subnetting': 600 }, '2026-12-23': { 'page:learning': 120 }, '2026-12-01': { 'lesson:subnetting': 600 } }, portfolio: [entry],
  cards: [{ id: 'term:ip', topic: 'ip-addressing', created: at('2026-12-01'), schedule: fresh(today), history: [{ at: at('2026-12-02'), grade: 'good', after: 0 }, ...Array.from({ length: 11 }, (_, i) => ({ at: at(addDays('2026-12-03', i)), grade: i < 2 ? ('again' as const) : ('good' as const), after: 1 }))] }],
  attempts: [{ id: 'a', at: at('2026-12-23'), scope: { kind: 'topic', ref: 'subnetting', title: 'Subnetting' }, mode: 'practice', seconds: 60, responses: Array.from({ length: 4 }, (_, i) => ({ question: `subnetting.q${i}`, topic: 'subnetting', score: 1, sure: i ? ('sure' as const) : ('guess' as const), seconds: 5 })) }],
})

describe('periods', () => {
  it('cover the days up to today without a gap', () => {
    for (const [p, n] of [['4w', 28], ['12w', 12], ['12m', 12]] as const) { const b = buckets(records(), p, today); expect(b).toHaveLength(n); expect(b.at(-1)!.to >= today && b.at(-1)!.from <= today).toBe(true); b.slice(1).forEach((x, i) => expect(x.from).toBe(addDays(b[i].to, 1))) }
  })
  it('split time and reviews', () => {
    const b = bucket(records(), '2026-12-01', '2026-12-31'); expect(b).toMatchObject({ minutes: 42, theory: 30, practice: 10, other: 2, lessons: 2, projects: 1, questions: 4, reviews: 12, recalled: 9, forgotten: 2, firstLooks: 1 }); expect(b.theory + b.practice + b.other).toBe(b.minutes)
  })
  it('keep estimate and record apart', () => { const l = estimateAndRecord(records(), '2026-12-21', '2026-12-27'); expect(l.map((x) => x.id)).toEqual(['subnetting']); expect(l[0].recorded).toBe(30); expect(l[0].estimated).toBeGreaterThan(0) })
})
describe('reports', () => {
  it('hold only their period, and lead to the ones next to it', () => {
    const x = report('week', records(), '2026-12-24', today); expect(x.covers).toBe('21 Dec to 27 December 2026'); expect(x.intro).toContain('32 min'); expect(x.intro).toContain('One lesson'.toLowerCase().replace('one', '1')); expect(x.intro).toContain('not over yet'); expect(x.span).toMatchObject({ before: '2026-12-20', after: undefined })
    // Days that lie ahead are not shown.
    expect(tablesOf(x)[0].rows).toHaveLength(6); expect(toMarkdown(x)).not.toContain('IPv6')
    expect(report('week', records(), '2026-12-10', today)).toMatchObject({ span: { from: '2026-12-07', after: '2026-12-14' } }); expect(report('week', records(), 'nonsense', today).span!.from).toBe('2026-12-21'); expect(report('month', records(), '2027-05-01', today).span!.from).toBe('2026-12-01')
  })
  it('cut the weeks of a month at its ends, and add up', () => { const rows = tablesOf(report('month', records(), today, today))[0].rows; expect(rows.map((r) => r[0])).toEqual(['1 Dec to 6 Dec', '7 Dec to 13 Dec', '14 Dec to 20 Dec', '21 Dec to 27 Dec']); expect(rows.reduce((n, r) => n + Number(r[2]), 0)).toBe(2) })
  it('give a share of recalled cards only from ten answers on', () => { expect(report('revision', records(), today, today).intro).toContain('Of 11 answers'); const few = records(); few.cards[0].history = few.cards[0].history.slice(0, 5); expect(report('revision', few, today, today).intro).toContain('too few') })
  it.each(reportList.map((x) => x.id))('%s is whole with and without records', (id) => {
    for (const r of [records(), { ...records(), ...emptyLearning(), lessons: {} }]) { const x = report(id, r, today, today); expect(x.intro.length).toBeGreaterThan(20); for (const t of tablesOf(x)) for (const row of t.rows) expect(row, t.name).toHaveLength(t.head.length); expect(`${JSON.stringify(x)}${toMarkdown(x)}`).not.toMatch(/undefined|NaN|\[object/) }
  })
})
describe('files', () => {
  it('keep a table whole in Markdown', () => { const m = toMarkdown(report('portfolio', records(), null, today)); expect(m).toContain('| Lamp \\| desk | Electronics |'); expect(m).toContain('**Results.** It works.'); expect(m).toContain('https://example.org/a') })
  it('quote what needs it, and disarm formulas', () => expect(toCSV({ head: ['a', 'b'], rows: [['x, "y"', 3], ['=1+1', -2], ['two\nlines', '']] })).toBe('a,b\r\n"x, ""y""",3\r\n\'=1+1,-2\r\n"two\nlines",\r\n'))
})
it('uses the local day', () => expect(dayOf(at(today, 0))).toBe(today))
