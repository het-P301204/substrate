/** The calendar joins what the learner planned with what follows from goals, paths and revision. No schedule is assumed. */
import { addDays, between, dateOf, dayOf, daysFrom, isDay, spanOf, weekOf } from './days'
import { goalNow } from './goals'
import { events } from './history'
import { nextItems, progress } from './paths'
import type { Records } from './progress'
import { newId } from './store'
import type { Day, LearningSession, SessionKind } from './types'

export interface Entry { key: string; day: Day; at?: string; minutes?: number; kind: SessionKind | 'done'; title: string; href?: string; done?: boolean; /** Only what the learner planned can be moved here. The rest is changed where it lives. */ session?: LearningSession; detail?: string }
export const kindNames: Record<Entry['kind'], string> = { study: 'Study', revision: 'Revision', assessment: 'Assessment', deadline: 'Deadline', milestone: 'Milestone', done: 'Done' }
export function entries(r: Records, from: Day, count: number, today: Day = dayOf()): Entry[] {
  const to = addDays(from, count - 1), inside = (d?: Day): d is Day => !!d && d >= from && d <= to, out: Entry[] = []
  for (const s of r.sessions) if (inside(s.day)) out.push({ key: s.id, day: s.day, at: s.at, minutes: s.minutes, kind: s.kind, title: s.title, href: s.href, done: !!s.done, session: s })
  const due = new Map<Day, number>(); for (const c of r.cards) if (!c.paused) { const d = c.schedule.due < today ? today : c.schedule.due; if (inside(d)) due.set(d, (due.get(d) ?? 0) + 1) }
  for (const [day, n] of due) out.push({ key: `due:${day}`, day, kind: 'revision', title: n === 1 ? 'One card is due' : `${n} cards are due`, href: '/learning/revision', detail: n > r.preferences.revision.most ? `At most ${r.preferences.revision.most} a day are shown, the rest moves on.` : undefined })
  for (const g of r.goals) if (g.status === 'active' && inside(g.until)) out.push({ key: `goal:${g.id}`, day: g.until, kind: 'deadline', title: g.title, href: '/learning/goals', detail: 'Target date of a goal' })
  // Weekly and monthly goals end with their period. Only the present and later ones are shown, because nothing is owed for the past.
  for (const g of r.goals) if (g.status === 'active' && (g.span === 'week' || g.span === 'month')) for (let d = spanOf(g.span, today < from ? from : today)[1]; d <= to; d = spanOf(g.span, addDays(d, 1))[1]) if (inside(d) && d >= g.from) { const now = d === spanOf(g.span, today)[1] ? goalNow(g, r, today) : undefined; out.push({ key: `goal:${g.id}:${d}`, day: d, kind: 'milestone', title: g.title, href: '/learning/goals', done: now?.reached, detail: `${g.span === 'week' ? 'Weekly' : 'Monthly'} goal${now ? `, ${Math.min(now.now, now.target)} of ${now.target} so far` : ', begins again'}` }) }
  for (const p of r.paths) if (p.status === 'active') {
    if (inside(p.target)) out.push({ key: `path:${p.id}`, day: p.target, kind: 'deadline', title: p.name, href: `/learning/paths/${p.id}`, detail: 'Target date of a path' })
    if (p.milestones.some((m) => inside(m.due))) for (const x of progress(p, r).milestones) if (inside(x.m.due)) out.push({ key: `milestone:${x.m.id}`, day: x.m.due, kind: 'milestone', title: x.m.title, href: `/learning/paths/${p.id}`, done: x.done, detail: p.name })
  }
  for (const e of events(r)) { const day = dayOf(e.at); if (inside(day) && e.kind !== 'note') out.push({ key: `event:${e.kind}:${e.ref}`, day, kind: 'done', title: e.title, href: e.href, done: true, detail: e.detail }) }
  return out.sort((a, b) => a.day.localeCompare(b.day) || Number(a.kind === 'done') - Number(b.kind === 'done') || (a.at ?? '99').localeCompare(b.at ?? '99'))
}
/** Suggests study sessions on the days the learner likes. Nothing is saved until the learner says so. */
export function plan(r: Records, options: { from: Day; weeks: number; days: number[]; minutes: number; at?: string; revision: boolean }): LearningSession[] {
  const path = r.paths.find((p) => p.id === r.current && p.status === 'active'), items = path ? nextItems(path, r, 200).filter((x) => !x.optional) : [], out: LearningSession[] = []
  let i = 0, rest = items[0]?.item?.minutes ?? 0
  for (const day of daysFrom(options.from, options.weeks * 7)) if (options.days.includes(dateOf(day).getDay())) {
    const first = items[i]?.item, titles: string[] = []
    let room = options.minutes - (options.revision ? Math.min(10, Math.round(options.minutes / 4)) : 0)
    while (room > 0 && items[i]?.item) { titles.push(items[i].item!.title); if (rest > room) { rest -= room; room = 0 } else { room -= rest; i++; rest = items[i]?.item?.minutes ?? 0 } }
    out.push({ id: newId(), day, ...(options.at ? { at: options.at } : {}), minutes: options.minutes, kind: 'study', title: titles.length ? (titles.length === 1 ? titles[0] : `${titles[0]}, and ${titles.length - 1} more`).slice(0, 200) : 'Study', href: first?.href ?? '/learning' })
  }
  return out
}
/** Sessions that were planned, and are not done. */
export const missed = (r: Records, today: Day = dayOf()) => r.sessions.filter((s) => !s.done && s.day < today)

const escape = (x: string) => x.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n'), pad = (n: number) => String(n).padStart(2, '0')
/** Lines of a calendar file hold at most 75 bytes. The rest goes on in the next line, after a space. */
const fold = (line: string) => { const out: string[] = []; let now = '', size = 0; for (const c of line) { const n = new TextEncoder().encode(c).length; if (size + n > (out.length ? 74 : 75)) { out.push(now); now = ''; size = 0 } now += c; size += n } return [...out, now].join('\r\n ') }
/** A calendar file (RFC 5545) that other calendars can read. Times have no zone: 18:30 stays 18:30 wherever you are. */
export function toICS(list: LearningSession[], now = new Date()): string {
  const stamp = `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, day = (d: Day) => d.replace(/-/g, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Substrate//Learning calendar//EN', 'CALSCALE:GREGORIAN', ...list.filter((s) => isDay(s.day)).flatMap((s) => ['BEGIN:VEVENT', `UID:${s.id}@substrate.local`, `DTSTAMP:${stamp}`,
    ...(s.at ? (() => { const [h, m] = s.at.split(':').map(Number), start = dateOf(s.day); start.setHours(h, m, 0, 0); const end = new Date(start.getTime() + Math.max(5, s.minutes) * 6e4), f = (d: Date) => `${day(dayOf(d))}T${pad(d.getHours())}${pad(d.getMinutes())}00`; return [`DTSTART:${f(start)}`, `DTEND:${f(end)}`] })() : [`DTSTART;VALUE=DATE:${day(s.day)}`, `DTEND;VALUE=DATE:${day(addDays(s.day, 1))}`]),
    `SUMMARY:${escape(s.title)}`, `CATEGORIES:${escape(kindNames[s.kind])}`, 'END:VEVENT']), 'END:VCALENDAR']
  return lines.map(fold).join('\r\n') + '\r\n'
}

/* ---- Moving around ---- */
export type View = 'day' | 'week' | 'month' | 'agenda'
export const AGENDA = 28
/** Whole weeks, from the Monday before the first of the month to the Sunday after its last day. */
export function monthGrid(day: Day): Day[] { const [first, last] = spanOf('month', day), from = weekOf(first); return daysFrom(from, between(from, addDays(weekOf(last), 6)) + 1) }
/** The same day so many months later, or the last one that month has. */
export function addMonths(day: Day, n: number): Day { const d = dateOf(day), first = new Date(d.getFullYear(), d.getMonth() + n, 1, 12), last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(); first.setDate(Math.min(d.getDate(), last)); return dayOf(first) }
export const step = (view: View, day: Day, by: 1 | -1): Day => (view === 'month' ? addMonths(day, by) : addDays(day, by * { day: 1, week: 7, agenda: AGENDA }[view]))
/** The day that a key leads to, inside the month grid. */
export function dayForKey(key: string, day: Day): Day | undefined {
  const by: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
  if (key in by) return addDays(day, by[key])
  if (key === 'Home') return weekOf(day)
  if (key === 'End') return addDays(weekOf(day), 6)
  return key === 'PageUp' ? addMonths(day, -1) : key === 'PageDown' ? addMonths(day, 1) : undefined
}
/** First day and number of days that a view shows. */
export function range(view: View, day: Day): [from: Day, count: number] { if (view === 'month') { const g = monthGrid(day); return [g[0], g.length] } return view === 'week' ? [weekOf(day), 7] : [day, view === 'day' ? 1 : AGENDA] }
/** What goes into the calendar file: planned, from today on, not done. */
export const ahead = (r: Pick<Records, 'sessions'>, today: Day = dayOf()) => r.sessions.filter((s) => !s.done && s.day >= today).sort((a, b) => a.day.localeCompare(b.day) || (a.at ?? '').localeCompare(b.at ?? ''))
/** Suggestions for days that have no study session yet. */
export const onlyFree = (planned: LearningSession[], r: Pick<Records, 'sessions'>) => { const taken = new Set(r.sessions.filter((s) => s.kind === 'study').map((s) => s.day)); return planned.filter((s) => !taken.has(s.day)) }
