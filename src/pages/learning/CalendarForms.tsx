import { useMemo, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { kindNames, onlyFree, plan } from '@/learning/calendar'
import { builtIn, experiments, itemOf, lessons } from '@/learning/catalogue'
import { isDay, nameOf } from '@/learning/days'
import type { Records } from '@/learning/progress'
import { useLearning } from '@/learning/store'
import type { Day, ItemKind, LearningSession, SessionKind } from '@/learning/types'
import { Choice, Field } from '@/components/learning/parts'
import { toast } from '@/components/ui/blocks'
import { Button, IconButton, Switch } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { long, weekdays } from './CalendarViews'
import s from './learning.module.css'
import own from './calendar.module.css'

/* ---- Plan one session ---- */
const kinds: SessionKind[] = ['study', 'revision', 'assessment', 'deadline', 'milestone']
const things: { kind: ItemKind; ref: string; title: string; word: string }[] = [...lessons.map((x) => ({ kind: 'lesson' as const, ref: x.id, title: x.title, word: 'Lesson' })), ...experiments.map((x) => ({ kind: 'experiment' as const, ref: x.id, title: x.title, word: 'Experiment' })), ...builtIn.map((x) => ({ kind: 'project' as const, ref: x.id, title: x.title, word: 'Project' }))]
const pages = [{ href: '/learning/revision', title: 'Revision' }, { href: '/learning/assessments', title: 'Assessments' }]
/** The name of a page that a session leads to. */
function nameOfPage(href: string, r: Records): string {
  const own_ = pages.find((p) => p.href === href) ?? r.paths.map((p) => ({ href: `/learning/paths/${p.id}`, title: p.name })).find((p) => p.href === href); if (own_) return own_.title
  return things.find((t) => itemOf(t.kind, t.ref)?.href === href)?.title ?? 'A page of this app'
}
export function SessionForm({ start, isNew, r, onClose }: { start: LearningSession; isNew: boolean; r: Records; onClose: () => void }) {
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
export function PlanForm({ r, today, onClose }: { r: Records; today: Day; onClose: () => void }) {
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
