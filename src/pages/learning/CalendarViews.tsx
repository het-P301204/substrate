import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarPlus, Pencil, Trash2 } from 'lucide-react'
import { byDay } from '@/learning/history'
import { dayForKey, kindNames, monthGrid, type Entry } from '@/learning/calendar'
import { addDays, dateOf, daysFrom, hours, inDays, isDay, nameOf, weekOf } from '@/learning/days'
import type { Records } from '@/learning/progress'
import { useLearning } from '@/learning/store'
import type { Day, LearningSession } from '@/learning/types'
import { toast } from '@/components/ui/blocks'
import { Button, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'
import own from './calendar.module.css'

export const long: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }
export const weekdays = daysFrom('2026-01-05', 7).map((d) => ({ day: dateOf(d).getDay(), short: nameOf(d, { weekday: 'short' }), long: nameOf(d, { weekday: 'long' }) }))
export const Kind = ({ e }: { e: Entry }) => <i className={own.kind} data-kind={e.kind} data-done={!!e.done} aria-hidden />
export const undoAll = (list: LearningSession[]) => { const { put } = useLearning.getState(); for (const x of list) put('sessions', x) }

/* ---- One day as a list, with everything that can be done to its entries ---- */
export function EntryRow({ e, today, onEdit }: { e: Entry; today: Day; onEdit: (x: LearningSession) => void }) {
  const { put, drop } = useLearning(), [moving, setMoving] = useState(false), x = e.session, [day, setDay] = useState(e.day)
  const move = (to: Day) => { if (!x || !isDay(to)) return; put('sessions', { ...x, day: to }); setMoving(false); toast(`Moved to ${nameOf(to, long)}`, { label: 'Undo', run: () => put('sessions', x) }) }
  return (
    <li className={own.entry}>
      {x ? <label className={own.tick}><input type="checkbox" checked={!!x.done} aria-label={`Done: ${x.title}`} onChange={(ev) => put('sessions', { ...x, done: ev.target.checked ? Date.now() : undefined })} /></label> : <Kind e={e} />}
      <span className={own.time}>{e.at}</span>
      <div className={own.what}>{e.href ? <Go to={e.href}>{e.title}</Go> : e.title}<small>{[kindNames[e.kind], e.minutes ? hours(e.minutes) : '', e.done && e.kind !== 'done' ? 'done' : '', e.detail].filter(Boolean).join(', ')}</small></div>
      {x && (
        <div className={own.do}>
          <Button variant="quiet" aria-expanded={moving} aria-label={`Move ${x.title}`} onClick={() => { setDay(x.day); setMoving(!moving) }}>Move</Button>
          <IconButton label={`Edit ${x.title}`} onClick={() => onEdit(x)}><Pencil size={16} strokeWidth={1.75} /></IconButton>
          <IconButton label={`Delete ${x.title}`} onClick={() => { const gone = drop('sessions', x.id); if (gone) toast('Session removed', { label: 'Undo', run: () => put('sessions', gone) }) }}><Trash2 size={16} strokeWidth={1.75} /></IconButton>
        </div>
      )}
      {x && moving && (
        <form className={own.move} onSubmit={(ev) => { ev.preventDefault(); move(day) }}>
          <Button onClick={() => move(addDays(today, 1))}>Tomorrow</Button>
          <Button onClick={() => move(addDays(x.day < today ? today : x.day, 7))}>{x.day < today ? 'In a week' : 'A week later'}</Button>
          <input className={s.input} type="date" aria-label="Another day" required value={day} onChange={(ev) => setDay(ev.target.value)} />
          <Button type="submit" disabled={!isDay(day) || day === x.day}>Move there</Button>
        </form>
      )}
    </li>
  )
}
export function DayList({ day, list, r, today, onEdit, onPlan }: { day: Day; list: Entry[]; r: Records; today: Day; onEdit: (x: LearningSession) => void; onPlan?: (day: Day) => void }) {
  const spent = byDay(r, day, 1)[0].minutes, near = inDays(day, today)
  return (
    <section className={own.day}>
      <h3>{nameOf(day, { ...long, ...(day.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' }) })}<span>{[near.startsWith('on ') ? '' : near, spent >= 1 ? `${hours(spent)} recorded` : ''].filter(Boolean).join(', ')}</span></h3>
      {list.length ? <ul className={s.rows}>{list.map((e) => <EntryRow key={e.key} e={e} today={today} onEdit={onEdit} />)}</ul> : <p className={own.none}>{day < today ? 'Nothing is noted for this day.' : 'Nothing is planned.'}</p>}
      {onPlan && day >= today && <Button variant="quiet" onClick={() => onPlan(day)}><CalendarPlus size={16} strokeWidth={1.75} />Plan something on this day</Button>}
    </section>
  )
}

/* ---- Month ---- */
export function Month({ day, by, today, r, choose }: { day: Day; by: Map<Day, Entry[]>; today: Day; r: Records; choose: (d: Day) => void }) {
  const table = useRef<HTMLTableElement>(null), keyed = useRef(false), days = monthGrid(day), spent = useMemo(() => new Map(byDay(r, days[0], days.length).map((x) => [x.day, x.minutes])), [r, days[0]]), most = Math.max(60, ...spent.values())
  // The chosen day follows the arrow keys, and the focus follows the chosen day.
  useEffect(() => { if (keyed.current) { keyed.current = false; table.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus() } }, [day])
  const onKey = (e: KeyboardEvent) => { const to = e.altKey || e.ctrlKey || e.metaKey ? undefined : dayForKey(e.key, day); if (to) { e.preventDefault(); keyed.current = true; choose(to) } }
  return (
    <table ref={table} className={own.month} role="grid" aria-label={nameOf(day, { month: 'long', year: 'numeric' })} onKeyDown={onKey}>
      <thead><tr>{weekdays.map((w) => <th key={w.day} scope="col" abbr={w.long}>{w.short}</th>)}</tr></thead>
      <tbody>
        {Array.from({ length: days.length / 7 }, (_, w) => (
          <tr key={days[w * 7]}>
            {days.slice(w * 7, w * 7 + 7).map((d) => { const list = by.get(d) ?? [], minutes = spent.get(d) ?? 0; return (
              <td key={d} role="gridcell" aria-selected={d === day} data-out={d.slice(0, 7) !== day.slice(0, 7)}>
                <button type="button" data-day={d} tabIndex={d === day ? 0 : -1} aria-current={d === today ? 'date' : undefined} onClick={() => choose(d)}>
                  <span className={own.num} data-today={d === today}>{Number(d.slice(8))}</span>
                  {/* A screen reader hears the day and how much is on it. The entries themselves stand in the list beside. */}
                  <span className="sr-only">{nameOf(d, { month: 'long' })}, {nameOf(d, { weekday: 'long' })}{d === today && ', today'}{list.length > 0 && `, ${list.length === 1 ? 'one entry' : `${list.length} entries`}`}{minutes >= 1 && `, ${hours(minutes)} recorded`}</span>
                  <span className={own.dots} aria-hidden>{list.slice(0, 3).map((e) => <span key={e.key} className={own.brief}><Kind e={e} /><span>{e.at && `${e.at} `}{e.title}</span></span>)}{list.length > 3 && <span className={own.more}>{list.length - 3} more</span>}</span>
                  {minutes >= 1 && <span className={own.spent} aria-hidden style={{ inlineSize: `${Math.max(8, (minutes / most) * 100)}%` }} title={`${hours(minutes)} recorded`} />}
                </button>
              </td>
            ) })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/* ---- Week: seven columns, and seven rows where it is narrow ---- */
export function Week({ day, by, today, onDay, onEdit }: { day: Day; by: Map<Day, Entry[]>; today: Day; onDay: (d: Day) => void; onEdit: (x: LearningSession) => void }) {
  return (
    <ul className={own.week}>
      {daysFrom(weekOf(day), 7).map((d) => (
        <li key={d} data-today={d === today}>
          <h3><button type="button" onClick={() => onDay(d)}><span>{nameOf(d, { weekday: 'short' })} </span><b>{Number(d.slice(8))}</b><span className="sr-only">{nameOf(d, { month: 'long' })}{d === today ? ', today' : ''}, open the day</span></button></h3>
          <ul>{(by.get(d) ?? []).map((e) => { const body = <><Kind e={e} /><span>{e.title}</span><small>{[e.at, kindNames[e.kind], e.done && e.kind !== 'done' ? 'done' : ''].filter(Boolean).join(', ')}</small></>; return <li key={e.key}>{e.session ? <button type="button" className={own.item} onClick={() => onEdit(e.session!)}>{body}</button> : <Go to={e.href ?? '/learning'} className={own.item}>{body}</Go>}</li> })}</ul>
        </li>
      ))}
    </ul>
  )
}
