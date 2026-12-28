/** Goals count what the records already hold. Only the steps of a goal are ticked by hand. */
import { getTopic, lessons, type DomainId } from '@/content'
import { domainOfExperiment, getBuiltIn } from './catalogue'
import { addDays, between, dayOf, isDay, nameOf, spanOf } from './days'
import { progress } from './paths'
import { domainOfKey, minutes, type Records } from './progress'
import { skillLevel } from './skills'
import { newId } from './store'

import type { Day, LearningGoal } from './types'

export interface GoalNow { now: number; target: number; reached: boolean; /** The days that count. */ from: Day; to?: Day; /** Days left, never negative. */ left?: number; over: boolean }
/** A daily, weekly or monthly goal starts again with each period. Nothing is lost when one is missed. */
export function goalNow(g: LearningGoal, r: Records, today: Day = dayOf()): GoalNow {
  const [from, to] = g.span === 'long' ? [g.from, g.until] : spanOf(g.span, today), inside = (at?: number) => { if (!at) return false; const d = dayOf(at); return d >= from && (!to || d <= to) }, ok = (d?: DomainId) => !g.domain || d === g.domain
  let now = 0
  if (g.kind === 'lessons') now = lessons.filter((l) => ok(l.domain) && inside(r.lessons[l.id]?.done)).length
  else if (g.kind === 'experiments') now = Object.entries(r.runs).filter(([id, x]) => inside(x.done) && domainOfExperiment(id) && ok(domainOfExperiment(id))).length
  else if (g.kind === 'projects') now = r.portfolio.filter((p) => p.status === 'done' && p.finished && p.finished >= from && (!to || p.finished <= to) && (!g.domain || (p.project ? getTopic(getBuiltIn(p.project)?.topics[0] ?? '')?.domain === g.domain : p.lessons.some((l) => lessons.find((x) => x.id === l)?.domain === g.domain)))).length
  else if (g.kind === 'minutes') now = Math.floor([...minutes(r, from, to)].filter(([k]) => ok(domainOfKey(k))).reduce((n, [, m]) => n + m, 0))
  else if (g.kind === 'revisions') now = r.cards.filter((c) => ok(getTopic(c.topic)?.domain)).reduce((n, c) => n + new Set(c.history.filter((h) => inside(h.at)).map((h) => dayOf(h.at))).size, 0)
  else if (g.kind === 'questions') now = r.attempts.filter((a) => inside(a.at)).reduce((n, a) => n + a.responses.filter((x) => ok(getTopic(x.topic)?.domain)).length, 0)
  else if (g.kind === 'path') { const p = r.paths.find((x) => x.id === g.path); if (p) { const s = progress(p, r).must; return finish(s.done, s.total || 1) } }
  else if (g.kind === 'skill') now = g.skill && ['independent', 'demonstrated'].includes(skillLevel(g.skill, r)) ? 1 : 0
  else now = g.steps.filter((s) => s.done).length
  return finish(now, g.kind === 'steps' ? Math.max(1, g.steps.length) : g.target)
  function finish(n: number, target: number): GoalNow { return { now: n, target, reached: n >= target, from, to, left: to ? Math.max(0, between(today, to)) : undefined, over: g.span === 'long' && !!to && today > to } }
}
export const kindWords: Record<LearningGoal['kind'], [one: string, many: string]> = { lessons: ['lesson finished', 'lessons finished'], experiments: ['experiment finished', 'experiments finished'], projects: ['project finished', 'projects finished'], minutes: ['minute recorded', 'minutes recorded'], revisions: ['card revised', 'cards revised'], questions: ['question answered', 'questions answered'], path: ['step of the path', 'steps of the path'], skill: ['skill', 'skills'], steps: ['step', 'steps'] }
export const spanWords: Record<LearningGoal['span'], string> = { day: 'Every day', week: 'Every week', month: 'Every month', long: 'Until a date' }
/** Goals to look at today: active, begun, not over. */
export const current = (r: Records, today: Day = dayOf()) => r.goals.filter((g) => g.status === 'active' && g.from <= today)

/* ---- Words and forms ---- */
/** A goal made of steps may belong to a project of the portfolio. */
export type Goal = LearningGoal & { project?: string }
/** Kinds that are reached once, and therefore have no period. */
export const single = (kind: LearningGoal['kind']) => kind === 'path' || kind === 'skill' || kind === 'steps'
/** The time that counts at the moment, in words. */
export function periodWords(g: Pick<LearningGoal, 'span' | 'from' | 'until'>, n: Pick<GoalNow, 'from' | 'to'>, today: Day = dayOf()): string {
  if (g.span === 'day') return `today, ${nameOf(today)}`
  if (g.span === 'week') return n.from.slice(0, 7) === n.to!.slice(0, 7) ? `this week, ${nameOf(n.from, { day: 'numeric' })} to ${nameOf(n.to!)}` : `this week, ${nameOf(n.from)} to ${nameOf(n.to!)}`
  if (g.span === 'month') return `in ${nameOf(n.from, { month: 'long', year: 'numeric' })}`
  const far: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }
  if (g.from > today) return `begins on ${nameOf(g.from, far)}`
  return g.until ? `since ${nameOf(g.from)}, until ${nameOf(g.until, far)}` : `since ${nameOf(g.from, far)}`
}
/** One sentence about where a goal stands. A missed period is not mentioned: the next one simply begins. */
export function stand(g: LearningGoal, n: GoalNow): string {
  const again = n.to && g.span !== 'long' ? addDays(n.to, 1) : undefined
  if (n.reached) return again ? (g.span === 'day' ? 'Reached for today.' : `Reached. It begins again on ${nameOf(again, { weekday: 'long', day: 'numeric', month: 'long' })}.`) : 'Reached.'
  if (n.over) return 'The date has passed. Give it another one, or put the goal away.'
  if (g.span === 'long' && n.left !== undefined) return n.left === 0 ? 'The date is today.' : n.left === 1 ? 'One day left.' : `${n.left} days left.`
  return ''
}
export const amount = (g: Pick<LearningGoal, 'kind'>, n: Pick<GoalNow, 'now' | 'target'>) => (g.kind === 'skill' ? (n.now ? 'Done on your own' : 'Not on your own yet') : `${n.now} of ${n.target} ${kindWords[g.kind][n.target === 1 ? 0 : 1]}`)

export type GoalErrors = Partial<Record<'title' | 'target' | 'path' | 'skill' | 'steps' | 'from' | 'until', string>>
/** Puts a form in order, and says what is missing. */
export function check(g: Goal): { goal: Goal; errors: GoalErrors } {
  const errors: GoalErrors = {}, once = single(g.kind), steps = g.kind === 'steps' ? g.steps.map((s) => ({ ...s, text: s.text.trim() })).filter((s) => s.text) : []
  const goal: Goal = { ...g, title: g.title.trim(), why: g.why.trim(), steps, span: once ? 'long' : g.span, target: g.kind === 'steps' ? Math.max(1, steps.length) : once ? 1 : g.target, domain: once ? undefined : g.domain, skill: g.kind === 'skill' ? g.skill : undefined, project: g.kind === 'steps' ? g.project : undefined }
  if (goal.span !== 'long') goal.until = undefined
  if (!goal.title) errors.title = 'Give it a name.'
  if (!once && !(Number.isInteger(goal.target) && goal.target >= 1 && goal.target <= 100000)) errors.target = 'A whole number from 1 on.'
  if (goal.span === 'day' && goal.kind === 'minutes' && goal.target > 1440) errors.target = 'A day has 1,440 minutes.'
  if (goal.kind === 'path' && !goal.path) errors.path = 'Choose one of your paths.'
  if (goal.kind === 'skill' && !goal.skill) errors.skill = 'Choose a skill.'
  if (goal.kind === 'steps' && !steps.length) errors.steps = 'Write down at least one step.'
  if (!isDay(goal.from)) errors.from = 'Choose a day.'
  if (goal.until !== undefined && !isDay(goal.until)) errors.until = 'Choose a day, or leave it empty.'
  else if (goal.until && isDay(goal.from) && goal.until < goal.from) errors.until = 'This is before the first day.'
  return { goal, errors }
}
export const blankGoal = (over: Partial<Goal> = {}): Goal => ({ id: newId(), title: '', why: '', span: 'week', kind: 'lessons', target: 2, steps: [], from: dayOf(), status: 'active', created: Date.now(), ...over })
/** Three modest beginnings. Each one opens in the form, and can be changed before it is kept. */
export function suggestions(r: Pick<Records, 'paths' | 'current' | 'preferences'>): Goal[] {
  const path = r.paths.find((p) => p.id === r.current && p.status === 'active')
  return [
    blankGoal({ title: 'Two lessons a week', kind: 'lessons', target: 2, span: 'week' }),
    blankGoal({ title: 'One experiment a month', kind: 'experiments', target: 1, span: 'month' }),
    path ? blankGoal({ title: `Finish ${path.name}`.slice(0, 200), kind: 'path', path: path.id, span: 'long', target: 1, until: path.target }) : r.preferences.time ? blankGoal({ title: 'An hour of study a week', kind: 'minutes', target: 60, span: 'week' }) : blankGoal({ title: 'Twenty cards a week', kind: 'revisions', target: 20, span: 'week' }),
  ]
}
