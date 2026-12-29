import { useMemo, useState } from 'react'
import { CalendarPlus, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { AGENDA, ahead, entries, missed, range, step, toICS, type Entry, type View } from '@/learning/calendar'
import { addDays, dayOf, isDay, nameOf } from '@/learning/days'
import { useRecords } from '@/learning/records'
import { useNotifySwitch } from '@/learning/reminders'
import { newId, useLearning } from '@/learning/store'
import type { Day, LearningSession } from '@/learning/types'
import { usePage } from '@/lib/hooks'
import { Head } from '@/components/learning/parts'
import { Dialog, Expand, toast } from '@/components/ui/blocks'
import { Button, IconButton, Segmented, Switch } from '@/components/ui/controls'
import { PlanForm, SessionForm } from './CalendarForms'
import { DayList, EntryRow, long, Month, undoAll, Week } from './CalendarViews'
import s from './learning.module.css'
import own from './calendar.module.css'

const views: { value: View; label: string }[] = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'agenda', label: 'Agenda' }]

function Reminders() {
  const { notify, permission, turn } = useNotifySwitch()
  return (
    <section className={own.reminders}>
      <div><h2>Reminders</h2><p>They come only while Substrate is open in a tab, because nothing of yours is on a server that could send them. For reminders at any time, export your sessions and open the file in the calendar you use.</p></div>
      <div>      {permission === 'unsupported' ? <p className="small muted">This browser has no notifications.</p> : <>
        <div><Switch label="Ten minutes before a session that has a time" checked={notify.sessions && permission === 'granted'} onChange={(on) => void turn('sessions', on)} /></div>
        <div><Switch label="Once a day, when cards are due" checked={notify.revision && permission === 'granted'} onChange={(on) => void turn('revision', on)} /></div>
        {permission === 'denied' && <p className="small muted" role="status">Notifications are blocked for this page. You can allow them in the settings of your browser.</p>}
      </>}</div>
    </section>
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
      <section className={own.calendar} aria-label="Calendar" data-view={view}>
        <div className={own.bar}>
          <h2 aria-live="polite">{title}</h2>
          <div className={own.turn}><IconButton label={`Previous ${word}`} onClick={() => at({ date: step(view, day, -1) })}><ChevronLeft size={19} /></IconButton><Button variant="quiet" onClick={() => at({ date: today })}>Today</Button><IconButton label={`Next ${word}`} onClick={() => at({ date: step(view, day, 1) })}><ChevronRight size={19} /></IconButton></div>
          <Segmented label="View" value={view} options={views} onChange={(v) => at({ view: v })} />
          <Switch label="Show what is done" checked={past} onChange={(on) => at({ done: on })} />
        </div>
        {view === 'month' && <Month day={day} by={by} today={today} r={r} choose={(date) => at({ date })} />}
        {(view === 'month' || view === 'day') && <DayList key={day} day={day} list={by.get(day) ?? []} r={r} today={today} onEdit={edit} onPlan={create} />}
        {view === 'week' && <Week day={day} by={by} today={today} onDay={(date) => at({ view: 'day', date })} onEdit={edit} />}
        {view === 'agenda' && (by.size ? <div className={own.agenda}>{[...by.keys()].sort().map((d) => <DayList key={d} day={d} list={by.get(d)!} r={r} today={today} onEdit={edit} />)}</div> : <p className={own.none}>Nothing in these {AGENDA / 7} weeks. Plan a session, or simply learn when it suits you.</p>)}
      </section>
      <Reminders />
      <Dialog title={form?.isNew ? 'Plan a session' : 'Edit the session'} open={!!form} onClose={() => setForm(undefined)}>{form && <SessionForm key={form.session.id} start={form.session} isNew={form.isNew} r={r} onClose={() => setForm(undefined)} />}</Dialog>
      <Dialog title="Plan several weeks" open={planning} onClose={() => setPlanning(false)}>{planning && <PlanForm r={r} today={today} onClose={() => setPlanning(false)} />}</Dialog>
    </>
  )
}
