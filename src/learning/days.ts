import type { Day } from './types'

/** Local days as text, so that a day is the learner's day and sorts by itself. */
export const dayOf = (at: number | Date = Date.now()): Day => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const isDay = (x: unknown): x is Day => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && dayOf(dateOf(x)) === x
/** Noon, so that a change of the clocks never moves it into another day. */
export const dateOf = (day: Day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const addDays = (day: Day, n: number): Day => { const d = dateOf(day); d.setDate(d.getDate() + n); return dayOf(d) }
export const between = (from: Day, to: Day) => Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / 864e5)
/** Weeks begin on Monday. */
export const weekOf = (day: Day): Day => addDays(day, -((dateOf(day).getDay() + 6) % 7))
export const monthOf = (day: Day) => day.slice(0, 7)
export const daysFrom = (from: Day, count: number) => Array.from({ length: count }, (_, i) => addDays(from, i))
export const nameOf = (day: Day, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => dateOf(day).toLocaleDateString('en-GB', options)
/** 'today', 'tomorrow', 'in 5 days', '3 days ago'. */
export const inDays = (day: Day, today: Day = dayOf()) => { const n = between(today, day); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? (n < 21 ? `in ${n} days` : `on ${nameOf(day)}`) : n > -21 ? `${-n} days ago` : `on ${nameOf(day)}` }
/** First and last day of the period in which a day lies. */
export const spanOf = (span: 'day' | 'week' | 'month', day: Day): [Day, Day] => { if (span === 'day') return [day, day]; if (span === 'week') { const from = weekOf(day); return [from, addDays(from, 6)] } const d = dateOf(day); return [dayOf(new Date(d.getFullYear(), d.getMonth(), 1, 12)), dayOf(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12))] }
export const hours = (minutes: number) => { const m = Math.round(minutes); return m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h` }
