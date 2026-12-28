import { describe, expect, it } from 'vitest'
import { addMonths, dayForKey, monthGrid, onlyFree, ahead, range, step } from './calendar'
import { dateOf } from './days'
import { blankGoal, check, goalNow, periodWords, stand, suggestions } from './goals'
import type { Records } from './progress'
import { toSay } from './reminders'
import { fresh } from './revision'
import { emptyLearning } from './store'
import type { LearningSession } from './types'

const nobody = (): Records => ({ ...emptyLearning(), lessons: {}, topics: {}, ticks: {}, notes: [], runs: {} })
const session = (over: Partial<LearningSession> = {}): LearningSession => ({ id: 's', day: '2026-12-28', at: '18:30', minutes: 45, kind: 'study', title: 'Ohm’s law', ...over })

describe('moving through the calendar', () => {
  it('shows whole weeks', () => {
    const g = monthGrid('2026-12-15'); expect(g[0]).toBe('2026-11-30'); expect(g.at(-1)).toBe('2027-01-03'); expect(g).toHaveLength(35)
    expect(monthGrid('2027-02-03')).toHaveLength(28); expect(monthGrid('2026-08-01')).toHaveLength(42)
    for (const d of ['2026-03-10', '2026-10-10']) expect(new Set(monthGrid(d)).size).toBe(monthGrid(d).length)
  })
  it('keeps the day of the month where it can', () => { expect(addMonths('2026-01-31', 1)).toBe('2026-02-28'); expect(addMonths('2028-03-31', -1)).toBe('2028-02-29'); expect(addMonths('2026-12-05', 1)).toBe('2027-01-05') })
  it('follows the keys of a calendar grid', () => {
    expect(['ArrowLeft', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'x'].map((k) => dayForKey(k, '2026-12-30'))).toEqual(['2026-12-29', '2027-01-06', '2026-12-28', '2027-01-03', '2026-11-30', '2027-01-30', undefined])
    expect(range('week', '2026-12-30')).toEqual(['2026-12-28', 7]); expect(step('week', '2026-12-30', -1)).toBe('2026-12-23'); expect(step('month', '2026-12-31', 1)).toBe('2027-01-31')
  })
  it('exports what is ahead, and plans only free days', () => {
    const r = { sessions: [session(), session({ id: 'old', day: '2026-12-01' }), session({ id: 'done', done: 1 })] }; expect(ahead(r, '2026-12-26').map((s) => s.id)).toEqual(['s'])
    expect(onlyFree([session({ id: 'a' }), session({ id: 'b', day: '2026-12-29' })], r).map((s) => s.id)).toEqual(['b'])
  })
})
describe('goal forms', () => {
  it('say what is missing', () => {
    expect(Object.keys(check(blankGoal({ target: 0 })).errors)).toEqual(['title', 'target']); expect(check(blankGoal({ title: 'x', kind: 'steps', steps: [{ id: 'a', text: '  ' }] })).errors).toHaveProperty('steps')
    expect(check(blankGoal({ title: 'x', kind: 'path' })).errors).toHaveProperty('path'); expect(check(blankGoal({ title: 'x', span: 'long', from: '2026-12-26', until: '2026-12-25' })).errors).toHaveProperty('until')
    expect(check(blankGoal({ title: 'x', target: 1.5 })).errors).toHaveProperty('target')
  })
  it('drop what does not belong to the kind', () => {
    const { goal, errors } = check(blankGoal({ title: ' Alarm ', kind: 'steps', span: 'week', domain: 'iot', skill: 'x', steps: [{ id: 'a', text: ' Draw it ' }, { id: 'b', text: '' }] })); expect(errors).toEqual({}); expect(goal).toMatchObject({ title: 'Alarm', span: 'long', target: 1, steps: [{ id: 'a', text: 'Draw it' }] }); expect(goal.domain ?? goal.skill).toBeUndefined()
  })
  it('suggest three that are whole', () => { for (const g of suggestions(nobody())) expect(check(g).errors).toEqual({}); expect(suggestions(nobody())).toHaveLength(3) })
  it('speak of the period without blame', () => {
    const today = '2026-12-30', g = blankGoal({ title: 'x' }), n = goalNow(g, nobody(), today); expect(periodWords(g, n, today)).toBe('this week, 28 December to 3 January'); expect(stand(g, n)).toBe('')
    expect(stand(g, { ...n, reached: true })).toBe('Reached. It begins again on Monday 4 January.')
    const long = blankGoal({ span: 'long', from: '2026-12-01', until: '2027-01-01' }); expect(stand(long, goalNow(long, nobody(), today))).toBe('2 days left.'); expect(stand(long, goalNow(long, nobody(), '2027-02-01'))).toContain('The date has passed')
  })
})
describe('reminders', () => {
  const at = (h: number, m: number) => { const d = dateOf('2026-12-28'); d.setHours(h, m); return d.getTime() }, on = (sessions: boolean, revision: boolean) => ({ sessions: [session()], cards: [{ id: 'term:adc', topic: 'adc-dac', created: 0, schedule: fresh('2026-12-01'), history: [] }], preferences: { notify: { sessions, revision } } })
  it('come ten minutes before, once', () => {
    expect(toSay(on(true, false), [], at(18, 15))).toEqual([]); const [x] = toSay(on(true, false), [], at(18, 20)); expect(x.body).toBe('Planned for 18:30, in 10 minutes.'); expect(toSay(on(true, false), [x.key], at(18, 21))).toEqual([]); expect(toSay(on(true, false), [], at(18, 45))).toEqual([])
    expect(toSay({ ...on(true, false), sessions: [session({ done: 1 })] }, [], at(18, 25))).toEqual([])
  })
  it('name due cards once a day, and stay silent when switched off', () => { expect(toSay(on(false, true), [], at(9, 0)).map((x) => x.key)).toEqual(['revision:2026-12-28']); expect(toSay(on(false, true), ['revision:2026-12-28'], at(20, 0))).toEqual([]); expect(toSay(on(false, false), [], at(18, 25))).toEqual([]) })
})
