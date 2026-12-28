import { addDays, between, dayOf } from './days'
import type { Day, Grade, RevisionCard, RevisionSchedule } from './types'

/** Spaced repetition after the idea of SM-2 (Wozniak, 1987): each card has an ease, and the time until the next review grows with it.
 *  Four grades take the place of the six of SM-2, the first steps differ by grade, and a late but right answer counts for some of the delay. */
export const EASE = 2.5, LEAST = 1.3, MOST_EASE = 3, LONGEST = 365
export const fresh = (today: Day = dayOf()): RevisionSchedule => ({ due: today, interval: 0, ease: EASE, reps: 0, lapses: 0 })
const change: Record<Grade, number> = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }
const first: Record<Grade, number> = { again: 0, hard: 1, good: 1, easy: 4 }, second: Record<Grade, number> = { again: 0, hard: 3, good: 6, easy: 8 }

export function next(s: RevisionSchedule, grade: Grade, today: Day, pace = 1): RevisionSchedule {
  const ease = Math.round(Math.min(MOST_EASE, Math.max(LEAST, s.ease + change[grade])) * 100) / 100
  // Seen before its time, the answer proves less. It counts for the days that have really passed, and on the same day it changes nothing.
  if (s.reps > 0 && today < s.due && grade !== 'again') {
    const passed = Math.max(0, s.interval - between(today, s.due)); if (!passed) return s
    const n = next({ ...s, interval: passed, due: today }, grade, today, pace)
    return n.due > s.due ? { ...n, reps: s.reps } : { ...s, ease: n.ease }
  }
  // Forgotten: it starts again today. What was learnt before makes it a lapse, and a card that was never known has none.
  if (grade === 'again') return { due: today, interval: 0, ease, reps: 0, lapses: s.lapses + (s.reps > 0 ? 1 : 0) }
  const late = Math.max(0, between(s.due, today)), base = s.interval + (grade === 'hard' ? 0 : grade === 'good' ? late / 2 : late)
  const raw = s.reps === 0 ? first[grade] : s.reps === 1 ? second[grade] : base * (grade === 'hard' ? 1.2 : grade === 'good' ? s.ease : s.ease * 1.3) * pace
  // From the third time on, every answer moves the card forward by at least a day.
  const interval = Math.min(LONGEST, Math.max(s.reps > 1 ? s.interval + 1 : 1, Math.round(raw)))
  return { due: addDays(today, interval), interval, ease, reps: s.reps + 1, lapses: s.lapses }
}
export const review = (card: RevisionCard, grade: Grade, at: number, pace = 1): RevisionCard => { const today = dayOf(at), last = card.history.at(-1); return { ...card, schedule: next(card.schedule, grade, today, pace), history: [...card.history, { at, grade, after: last ? Math.max(0, between(dayOf(last.at), today)) : 0, ...(today < card.schedule.due ? { early: true as const } : {}) }].slice(-60) } }

/** A rough guess: after the planned interval about nine of ten are still known, and it falls from there. Not a measurement. */
export function recall(card: RevisionCard, today: Day = dayOf()): number | undefined {
  const last = card.history.at(-1); if (!last || card.schedule.reps === 0) return
  return Math.pow(0.9, Math.max(0, between(dayOf(last.at), today)) / Math.max(1, card.schedule.interval))
}
/** Weak: the last answer was "again", or it was forgotten twice or stayed hard and has not been known for three weeks since. */
export const weak = (c: RevisionCard) => c.history.length > 0 && (c.history.at(-1)!.grade === 'again' || (c.schedule.interval < 21 && (c.schedule.lapses >= 2 || c.schedule.ease <= 1.8)))
/** Known over three weeks: the plan says so, and the answers since it was last forgotten really span that time. */
export const settled = (c: RevisionCard) => { if (c.schedule.interval < 21 || weak(c)) return false; const from = c.history.findLastIndex((h) => h.grade === 'again') + 1, first = c.history[from], last = c.history.at(-1); return !!first && !!last && between(dayOf(first.at), dayOf(last.at)) >= 21 }
export const isDue = (c: RevisionCard, today: Day = dayOf()) => !c.paused && c.schedule.due <= today

/** What to look at today: weak ones first, then the longest overdue, then new ones, up to the daily limit less what was done today. */
export function queue(cards: RevisionCard[], most: number, today: Day = dayOf()): RevisionCard[] {
  const done = new Set(cards.filter((c) => c.history.some((r) => !r.early && dayOf(r.at) === today) && c.schedule.due > today).map((c) => c.id)).size
  const rank = (c: RevisionCard) => (c.history.length === 0 ? 2 : weak(c) ? 0 : 1)
  return cards.filter((c) => isDue(c, today)).sort((a, b) => rank(a) - rank(b) || a.schedule.due.localeCompare(b.schedule.due) || a.created - b.created).slice(0, Math.max(0, most - done))
}
/** Days in a row with a revision, counted back from today or yesterday. */
export function streak(cards: RevisionCard[], today: Day = dayOf()): number {
  const days = new Set(cards.flatMap((c) => c.history.map((r) => dayOf(r.at)))); let n = 0, day = days.has(today) ? today : addDays(today, -1)
  while (days.has(day)) { n++; day = addDays(day, -1) }
  return n
}
export const share = (cards: RevisionCard[], from: number, to = Infinity) => { const all = cards.flatMap((c) => c.history).filter((r) => r.at >= from && r.at < to && r.after > 0); return { total: all.length, known: all.filter((r) => r.grade !== 'again').length } }
