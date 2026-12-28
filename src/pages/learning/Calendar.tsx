import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { CalendarPlus, ChevronLeft, ChevronRight, Download, Pencil, Trash2, X } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { byDay } from '@/learning/history'
import { AGENDA, ahead, dayForKey, entries, kindNames, missed, monthGrid, onlyFree, plan, range, step, toICS, type Entry, type View } from '@/learning/calendar'
import { builtIn, experiments, itemOf, lessons } from '@/learning/catalogue'
import { addDays, dateOf, dayOf, daysFrom, hours, inDays, isDay, nameOf, weekOf } from '@/learning/days'
import type { Records } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { useNotifySwitch } from '@/learning/reminders'
import { newId, useLearning } from '@/learning/store'
import type { Day, ItemKind, LearningSession, SessionKind } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { Choice, Field, Head, Section } from '@/components/learning/parts'
import { Dialog, Expand, toast } from '@/components/ui/blocks'
import { Button, IconButton, Segmented, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'
import own from './calendar.module.css'

const views: { value: View; label: string }[] = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'agenda', label: 'Agenda' }]
const long: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }
const weekdays = daysFrom('2026-01-05', 7).map((d) => ({ day: dateOf(d).getDay(), short: nameOf(d, { weekday: 'short' }), long: nameOf(d, { weekday: 'long' }) }))
const Kind = ({ e }: { e: Entry }) => <i className={own.kind} data-kind={e.kind} data-done={!!e.done} aria-hidden />
const undoAll = (list: LearningSession[]) => { const { put } = useLearning.getState(); for (const x of list) put('sessions', x) }

/* ---- One day as a list, with everything that can be done to its entries ---- */
function EntryRow({ e, today, onEdit }: { e: Entry; today: Day; onEdit: (x: LearningSession) => void }) {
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
function DayList({ day, list, r, today, onEdit, onPlan }: { day: Day; list: Entry[]; r: Records; today: Day; onEdit: (x: LearningSession) => void; onPlan?: (day: Day) => void }) {
  const spent = byDay(r, day, 1)[0].minutes, near = inDays(day, today)
  return (
    <section className={own.day}>
      <h3>{nameOf(day, { ...long, ...(day.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' }) })}<span>{[near.startsWith('on ') ? '' : near, spent >= 1 ? `${hours(spent)} recorded` : ''].filter(Boolean).join(', ')}</span></h3>
      {list.length ? <ul className={s.rows}>{list.map((e) => <EntryRow key={e.key} e={e} today={today} onEdit={onEdit} />)}</ul> : <p className={own.none}>{day < today ? 'Nothing is noted for this day.' : 'Nothing is planned.'}</p>}
      {onPlan && day >= today && <Button variant="quiet" style={{ marginLeft: 'calc(-1 * var(--s3))' }} onClick={() => onPlan(day)}><CalendarPlus size={16} strokeWidth={1.75} />Plan something on this day</Button>}
    </section>
  )
}

/* ---- Month ---- */
function Month({ day, by, today, choose }: { day: Day; by: Map<Day, Entry[]>; today: Day; choose: (d: Day) => void }) {
  const table = useRef<HTMLTableElement>(null), keyed = useRef(false), days = monthGrid(day)
  // The chosen day follows the arrow keys, and the focus follows the chosen day.
  useEffect(() => { if (keyed.current) { keyed.current = false; table.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus() } }, [day])
  const onKey = (e: KeyboardEvent) => { const to = e.altKey || e.ctrlKey || e.metaKey ? undefined : dayForKey(e.key, day); if (to) { e.preventDefault(); keyed.current = true; choose(to) } }
  return (
    <table ref={table} className={own.month} role="grid" aria-label={nameOf(day, { month: 'long', year: 'numeric' })} onKeyDown={onKey}>
      <thead><tr>{weekdays.map((w) => <th key={w.day} scope="col" abbr={w.long}>{w.short}</th>)}</tr></thead>
      <tbody>
        {Array.from({ length: days.length / 7 }, (_, w) => (
          <tr key={days[w * 7]}>
            {days.slice(w * 7, w * 7 + 7).map((d) => { const list = by.get(d) ?? []; return (
              <td key={d} role="gridcell" aria-selected={d === day} data-out={d.slice(0, 7) !== day.slice(0, 7)}>
                <button type="button" data-day={d} tabIndex={d === day ? 0 : -1} aria-current={d === today ? 'date' : undefined} onClick={() => choose(d)}
                  aria-label={`${nameOf(d, long)}${d === today ? ', today' : ''}${list.length ? `, ${list.length === 1 ? 'one entry' : `${list.length} entries`}` : ''}`}>
                  <span className={own.num} data-today={d === today}>{Number(d.slice(8))}</span>
                  <span className={own.dots}>{list.slice(0, 3).map((e) => <span key={e.key} className={own.brief}><Kind e={e} /><span>{e.at && `${e.at} `}{e.title}</span></span>)}{list.length > 3 && <span className={own.more}>{list.length - 3} more</span>}</span>
                </button>
              </td>
            ) })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/* ---- Plan one session ---- */
const kinds: SessionKind[] = ['study', 'revision', 'assessment', 'deadline', 'milestone']
const things: { kind: ItemKind; ref: string; title: string; word: string }[] = [...lessons.map((x) => ({ kind: 'lesson' as const, ref: x.id, title: x.title, word: 'Lesson' })), ...experiments.map((x) => ({ kind: 'experiment' as const, ref: x.id, title: x.title, word: 'Experiment' })), ...builtIn.map((x) => ({ kind: 'project' as const, ref: x.id, title: x.title, word: 'Project' }))]
const pages = [{ href: '/learning/revision', title: 'Revision' }, { href: '/learning/assessments', title: 'Assessments' }]
/** The name of a page that a session leads to. */
function nameOfPage(href: string, r: Records): string {
  const own_ = pages.find((p) => p.href === href) ?? r.paths.map((p) => ({ href: `/learning/paths/${p.id}`, title: p.name })).find((p) => p.href === href); if (own_) return own_.title
  return things.find((t) => itemOf(t.kind, t.ref)?.href === href)?.title ?? 'A page of this app'
}
function SessionForm({ start, isNew, r, onClose }: { start: LearningSession; isNew: boolean; r: Records; onClose: () => void }) {
  const { put, drop } = useLearning(), [x, setX] = useState(start), [minutes, setMinutes] = useState(String(start.minutes || 30)), [find, setFind] = useState(''), [wrong, setWrong] = useState<{ title?: string; day?: string; minutes?: string }>({})
  const set = (p: Partial<LearningSession>) => setX((y) => ({ ...y, ...p })), timed = x.kind !== 'deadline' && x.kind !== 'milestone', active = r.paths.filter((p) => p.status === 'active')
  const words = find.toLowerCase().trim().split(/\s+/), found = find.trim().length < 2 ? [] : things.filter((t) => words.every((w) => t.title.toLowerCase().includes(w))).slice(0, 12)
  const lead = (href: string, title: string, kind?: SessionKind) => { set({ href, title: x.title || title.slice(0, 200), ...(kind && x.kind === 'study' ? { kind } : {}) }); setFind('') }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(minutes), bad = { ...(x.title.trim() ? {} : { title: 'Give it a name, or choose a page below.' }), ...(isDay(x.day) ? {} : { day: 'Choose a day.' }), ...(timed && !(Number.isInteger(n) && n >= 5 && n <= 1440) ? { minutes: 'From 5 minutes to a whole day.' } : {}) }
    setWrong(bad); if (Object.keys(bad).length) return
    put('sessions', { ...x, title: x.title.trim(), at: x.at || undefined, minutes: timed ? n : 0 }); toast(isNew ? `Planned for ${nameOf(x.day, long)}` : 'Session saved'); onClose()
  }
  return (
    <form className={s.form} onSubmit={submit} noValidate>
      <Field label="What" value={x.title} maxLength={200} autoFocus onChange={(e) => set({ title: e.target.value })} error={wrong.title} />
      <div className={s.fields}>
        <Choice label="Kind" options={kinds.map((k) => ({ value: k, label: kindNames[k] }))} value={x.kind} onValue={(kind) => set({ kind })} />
        <Field label="Day" type="date" value={x.day} onChange={(e) => set({ day: e.target.value })} error={wrong.day} />
        <Field label="Time (optional)" type="time" value={x.at ?? ''} onChange={(e) => set({ at: e.target.value || undefined })} />
        {timed && <Field label="Minutes" type="number" inputMode="numeric" min={5} max={1440} step={5} value={minutes} onChange={(e) => setMinutes(e.target.value)} error={wrong.minutes} />}
      </div>
      <fieldset className={own.group}>
        <legend>Page to open (optional)</legend>
        {x.href ? <div className={own.picked}><span>{nameOfPage(x.href, r)}</span><IconButton label="Remove the page" onClick={() => set({ href: undefined })}><X size={17} /></IconButton></div> : (
          <div className={s.form} style={{ gap: 'var(--s2)' }}>
            <div className={s.chips}>{active.slice(0, 3).map((p) => <button key={p.id} type="button" className={s.chip} onClick={() => lead(`/learning/paths/${p.id}`, p.name)}>{p.name}</button>)}{pages.map((p) => <button key={p.href} type="button" className={s.chip} onClick={() => lead(p.href, p.title, p.href.endsWith('revision') ? 'revision' : 'assessment')}>{p.title}</button>)}</div>
            <Field label="Or find a lesson, experiment or project" type="search" value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const t = found[0], i = t && itemOf(t.kind, t.ref); if (i) lead(i.href, i.title) } }} />
            {found.length > 0 && <div className={own.found}>{found.map((t) => <button key={`${t.kind}:${t.ref}`} type="button" onClick={() => { const i = itemOf(t.kind, t.ref); if (i) lead(i.href, i.title) }}>{t.title}<small>{t.word}</small></button>)}</div>}
            {find.trim().length >= 2 && !found.length && <p className="small muted" role="status">Nothing has this in its title.</p>}
          </div>
        )}
      </fieldset>
      {!isNew && <div><Switch label="Done" checked={!!x.done} onChange={(on) => set({ done: on ? Date.now() : undefined })} /></div>}
      <div className={s.formEnd}>
        {!isNew && <Button variant="quiet" style={{ marginRight: 'auto' }} onClick={() => { const gone = drop('sessions', x.id); if (gone) toast('Session removed', { label: 'Undo', run: () => put('sessions', gone) }); onClose() }}>Delete</Button>}
        <Button variant="quiet" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">{isNew ? 'Plan it' : 'Save'}</Button>
      </div>
    </form>
  )
}

/* ---- Plan several weeks ---- */
function PlanForm({ r, today, onClose }: { r: Records; today: Day; onClose: () => void }) {
  const { put, drop, prefer } = useLearning(), p = r.preferences
  const [days, setDays] = useState(p.days), [minutes, setMinutes] = useState(String(p.minutes)), [weeks, setWeeks] = useState('2'), [from, setFrom] = useState(today), [at, setAt] = useState(''), [revision, setRevision] = useState(true), [free, setFree] = useState(true), [usual, setUsual] = useState(false)
  const m = Number(minutes), w = Number(weeks), okMinutes = Number.isInteger(m) && m >= 5 && m <= 600, okWeeks = Number.isInteger(w) && w >= 1 && w <= 12, ok = okMinutes && okWeeks && isDay(from) && days.length > 0
  const list = useMemo(() => { if (!ok) return []; const all = plan(r, { from, weeks: w, days, minutes: m, at: at || undefined, revision }); return free ? onlyFree(all, r) : all }, [ok, r, from, w, days, m, at, revision, free])
  const path = r.paths.find((x) => x.id === r.current && x.status === 'active')
  const save = (e: FormEvent) => {
    e.preventDefault(); if (!list.length) return
    for (const x of list) put('sessions', x)
    if (usual) prefer({ days: [...days].sort(), minutes: m })
    toast(list.length === 1 ? 'One session planned' : `${list.length} sessions planned`, { label: 'Undo', run: () => { for (const x of list) drop('sessions', x.id) } }); onClose()
  }
  return (
    <form className={s.form} onSubmit={save} noValidate>
      <p className="small muted">{path ? <>The sessions follow “{path.name}”. How far each one gets is an estimate.</> : <>You follow no path at the moment, so the sessions are simply called Study. <Go to="/learning/paths" className="link">Choose a path</Go></>}</p>
      <fieldset className={own.group}><legend>Days that suit you</legend><div className={s.chips}>{weekdays.map((d) => <button key={d.day} type="button" className={s.chip} style={{ minHeight: 40 }} aria-pressed={days.includes(d.day)} onClick={() => setDays(days.includes(d.day) ? days.filter((y) => y !== d.day) : [...days, d.day])}><span aria-hidden>{d.short}</span><span className="sr-only">{d.long}</span></button>)}</div></fieldset>
      <div className={s.fields}>
        <Field label="Minutes each" type="number" inputMode="numeric" min={5} max={600} step={5} value={minutes} onChange={(e) => setMinutes(e.target.value)} error={okMinutes ? undefined : 'From 5 to 600.'} />
        <Field label="Weeks" type="number" inputMode="numeric" min={1} max={12} value={weeks} onChange={(e) => setWeeks(e.target.value)} error={okWeeks ? undefined : 'From 1 to 12.'} />
        <Field label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} error={isDay(from) ? undefined : 'Choose a day.'} />
        <Field label="Time (optional)" type="time" value={at} onChange={(e) => setAt(e.target.value)} />
      </div>
      <div><div><Switch label="Leave some minutes for revision" checked={revision} onChange={setRevision} /></div><div><Switch label="Leave out days that already have a study session" checked={free} onChange={setFree} /></div><div><Switch label="Remember these days and minutes as my usual ones" checked={usual} onChange={setUsual} /></div></div>
      <div role="status" className="small muted">{list.length ? `${list.length === 1 ? 'One session' : `${list.length} sessions`}. Nothing is saved yet.` : days.length ? (ok ? 'No free day is left in this time.' : '') : 'Choose at least one day to see the plan.'}</div>
      {list.length > 0 && <ol className={own.preview} tabIndex={0} aria-label="Suggested sessions">{list.map((x) => <li key={x.id}><span>{nameOf(x.day, { weekday: 'short', day: 'numeric', month: 'short' })}</span><span>{x.title}</span></li>)}</ol>}
      <div className={s.formEnd}><Button variant="quiet" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit" disabled={!list.length}>{list.length === 1 ? 'Save one session' : list.length ? `Save ${list.length} sessions` : 'Save the sessions'}</Button></div>
    </form>
  )
}

function Reminders() {
  const { notify, permission, turn } = useNotifySwitch()
  return (
    <Section title="Reminders">
      <p className="muted" style={{ maxWidth: '62ch', marginBottom: 'var(--s3)' }}>They come only while Substrate is open in a tab, because nothing of yours is on a server that could send them. For reminders at any time, export your sessions and open the file in the calendar you use.</p>
      {permission === 'unsupported' ? <p className="small muted">This browser has no notifications.</p> : <>
        <div><Switch label="Ten minutes before a session that has a time" checked={notify.sessions && permission === 'granted'} onChange={(on) => void turn('sessions', on)} /></div>
        <div><Switch label="Once a day, when cards are due" checked={notify.revision && permission === 'granted'} onChange={(on) => void turn('revision', on)} /></div>
        {permission === 'denied' && <p className="small muted" role="status">Notifications are blocked for this page. You can allow them in the settings of your browser.</p>}
      </>}
    </Section>
  )
}

function download(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a')
  a.href = url; a.download = 'substrate-sessions.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Component() {
  usePage('Calendar', [{ label: 'My learning', to: '/learning' }, { label: 'Calendar' }])
  const r = useRecords(), { put, drop } = useLearning(), today = dayOf(), [params, setParams] = useSearchParams()
  const wanted = params.get('view') as View, view: View = views.some((v) => v.value === wanted) ? wanted : 'month', given = params.get('date'), day = isDay(given) ? given : today, past = params.get('done') !== '0'
  const [form, setForm] = useState<{ session: LearningSession; isNew: boolean }>(), [planning, setPlanning] = useState(false), [to, setTo] = useState(today)
  const at = (change: { view?: View; date?: Day; done?: boolean }) => setParams((old) => { const p = new URLSearchParams(old); if (change.view) p.set('view', change.view); if (change.date) p.set('date', change.date); if (change.done !== undefined) { if (change.done) p.delete('done'); else p.set('done', '0') } return p }, { replace: true, preventScrollReset: true })
  const [from, count] = range(view, day), list = useMemo(() => entries(r, from, count, today).filter((e) => past || !e.done), [r, from, count, today, past])
  const by = useMemo(() => { const m = new Map<Day, Entry[]>(); for (const e of list) m.set(e.day, [...(m.get(e.day) ?? []), e]); return m }, [list])
  const open = missed(r, today), out = ahead(r, today)
  const create = (on: Day) => setForm({ session: { id: newId(), day: on < today ? today : on, minutes: r.preferences.minutes, kind: 'study', title: '' }, isNew: true }), edit = (session: LearningSession) => setForm({ session, isNew: false })
  const title = view === 'month' ? nameOf(day, { month: 'long', year: 'numeric' }) : view === 'day' ? nameOf(day, { day: 'numeric', month: 'long', year: 'numeric' }) : `${nameOf(from, { day: 'numeric', month: 'short' })} to ${nameOf(addDays(from, count - 1), { day: 'numeric', month: 'short', year: 'numeric' })}`
  const word = view === 'agenda' ? 'four weeks' : view
  return (
    <>
      <Head title="Calendar" actions={<><Button variant="primary" onClick={() => create(day)}><CalendarPlus size={17} strokeWidth={1.75} />Plan a session</Button><Button onClick={() => setPlanning(true)}>Plan several weeks</Button><Button variant="quiet" disabled={!out.length} onClick={() => { download(toICS(out)); toast(out.length === 1 ? 'One session exported' : `${out.length} sessions exported`) }}><Download size={16} strokeWidth={1.75} />Export sessions</Button></>}>
        What you planned, next to dates from your goals and paths, revision that is due, and what you have done. You decide whether there is a schedule at all.
      </Head>
      {open.length > 0 && (
        <Expand title={open.length === 1 ? 'One planned session is not done yet' : `${open.length} planned sessions are not done yet`}>
          <form className={s.actions} style={{ marginBottom: 'var(--s3)' }} onSubmit={(e) => { e.preventDefault(); if (!isDay(to)) return; for (const x of open) put('sessions', { ...x, day: to }); toast(`Moved to ${nameOf(to, long)}`, { label: 'Undo', run: () => undoAll(open) }) }}>
            <input className={s.input} style={{ width: 170 }} type="date" min={today} required aria-label="Day to move them to" value={to} onChange={(e) => setTo(e.target.value)} />
            <Button type="submit" disabled={!isDay(to) || to < today}>{open.length === 1 ? 'Move it there' : 'Move all there'}</Button>
            <Button variant="quiet" onClick={() => { for (const x of open) drop('sessions', x.id); toast(open.length === 1 ? 'Session removed' : `${open.length} sessions removed`, { label: 'Undo', run: () => undoAll(open) }) }}>{open.length === 1 ? 'Remove it' : 'Remove all'}</Button>
          </form>
          <ul className={s.rows}>{open.map((x) => <EntryRow key={x.id} e={{ key: x.id, day: x.day, at: x.at, minutes: x.minutes, kind: x.kind, title: x.title, href: x.href, session: x, detail: nameOf(x.day, { weekday: 'short', day: 'numeric', month: 'short' }) }} today={today} onEdit={edit} />)}</ul>
        </Expand>
      )}
      <section className={s.section} aria-label="Calendar">
        <div className={own.bar}>
          <h2 aria-live="polite">{title}</h2>
          <div className={own.turn}><IconButton label={`Previous ${word}`} onClick={() => at({ date: step(view, day, -1) })}><ChevronLeft size={19} /></IconButton><Button variant="quiet" onClick={() => at({ date: today })}>Today</Button><IconButton label={`Next ${word}`} onClick={() => at({ date: step(view, day, 1) })}><ChevronRight size={19} /></IconButton></div>
          <Segmented label="View" value={view} options={views} onChange={(v) => at({ view: v })} />
          <Switch label="Show what is done" checked={past} onChange={(on) => at({ done: on })} />
        </div>
        {view === 'month' && <Month day={day} by={by} today={today} choose={(date) => at({ date })} />}
        {(view === 'month' || view === 'day') && <DayList key={day} day={day} list={by.get(day) ?? []} r={r} today={today} onEdit={edit} onPlan={create} />}
        {view === 'week' && (
          <ul className={own.week}>
            {daysFrom(weekOf(day), 7).map((d) => (
              <li key={d}>
                <h3><button type="button" onClick={() => at({ view: 'day', date: d })} aria-label={`${nameOf(d, long)}${d === today ? ', today' : ''}, open the day`}>{nameOf(d, { weekday: 'short' })} <span className={own.num} data-today={d === today}>{Number(d.slice(8))}</span></button></h3>
                <ul>{(by.get(d) ?? []).map((e) => { const body = <><Kind e={e} /><span>{e.title}</span><small>{[e.at, kindNames[e.kind], e.done && e.kind !== 'done' ? 'done' : ''].filter(Boolean).join(', ')}</small></>; return <li key={e.key}>{e.session ? <button type="button" className={own.item} onClick={() => edit(e.session!)}>{body}</button> : <Go to={e.href ?? '/learning'} className={own.item}>{body}</Go>}</li> })}</ul>
              </li>
            ))}
          </ul>
        )}
        {view === 'agenda' && (by.size ? [...by.keys()].sort().map((d) => <DayList key={d} day={d} list={by.get(d)!} r={r} today={today} onEdit={edit} />) : <p className={own.none}>Nothing in these {AGENDA / 7} weeks. Plan a session, or simply learn when it suits you.</p>)}
      </section>
      <Reminders />
      <Dialog title={form?.isNew ? 'Plan a session' : 'Edit the session'} open={!!form} onClose={() => setForm(undefined)}>{form && <SessionForm key={form.session.id} start={form.session} isNew={form.isNew} r={r} onClose={() => setForm(undefined)} />}</Dialog>
      <Dialog title="Plan several weeks" open={planning} onClose={() => setPlanning(false)}>{planning && <PlanForm r={r} today={today} onClose={() => setPlanning(false)} />}</Dialog>
    </>
  )
}
