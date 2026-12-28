import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import { useBlocker } from 'react-router'
import { getTopic, levels, lessons, type Level } from '@/content'
import { dayOf } from '@/learning/days'
import { check, fieldIds, portfolioFields, portfolioStates, stateIds, tidy, type Mistakes } from '@/learning/portfolio'
import { skillGroups, skills } from '@/learning/skills'
import type { PortfolioProject } from '@/learning/types'
import { normalise } from '@/lib/text'
import { Area, Choice, Confirm, Field, Words } from '@/components/learning/parts'
import { PicturePicker } from '@/components/learning/PicturePicker'
import { Button, IconButton } from '@/components/ui/controls'
import l from './learning.module.css'
import s from './portfolio.module.css'

interface Option { id: string; name: string; detail: string }
/** Chooses several things from a long list, by typing a part of the name. */
function Picks({ label, hint, all, value, onValue }: { label: string; hint: string; all: Option[]; value: string[]; onValue: (v: string[]) => void }) {
  const id = useId(), [text, setText] = useState(''), q = normalise(text), box = useRef<HTMLInputElement>(null)
  const byId = useMemo(() => new Map(all.map((o) => [o.id, o])), [all]), found = q ? all.filter((o) => !value.includes(o.id) && q.split(' ').every((w) => normalise(`${o.name} ${o.detail}`).includes(w))).slice(0, 8) : []
  const add = (x: string) => { onValue([...value, x]); setText(''); box.current?.focus() }
  return (
    <div className={s.picks}>
      <div className={l.field}><label htmlFor={id}>{label}</label>
        {value.length > 0 && <div className={l.chips}>{value.map((x) => <button key={x} type="button" className={l.chip} aria-label={`Remove ${byId.get(x)?.name ?? x}`} onClick={() => onValue(value.filter((y) => y !== x))}>{byId.get(x)?.name ?? x}<X size={13} aria-hidden /></button>)}</div>}
        <input ref={box} id={id} type="search" className={l.input} value={text} autoComplete="off" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (found[0]) add(found[0].id) } }} aria-describedby={`${id}-hint`} />
        <small id={`${id}-hint`}>{hint}</small>
      </div>
      {found.length > 0 && <ul className={s.matches} aria-label={`Matches for ${text}`}>{found.map((o) => <li key={o.id}><button type="button" onClick={() => add(o.id)}>{o.name}<span>{o.detail}</span></button></li>)}</ul>}
      <p className="sr-only" role="status">{q ? (found.length ? `${found.length} matches. Enter adds the first.` : 'No matches') : ''}</p>
      {q && !found.length && <p className="small muted">Nothing matches “{text}”.</p>}
    </div>
  )
}
const lessonOptions: Option[] = lessons.map((x) => ({ id: x.id, name: x.title, detail: getTopic(x.topic)!.name })), skillOptions: Option[] = skills.map((x) => ({ id: x.id, name: x.name, detail: skillGroups[x.group] }))
const levelOptions = ([1, 2, 3, 4] as Level[]).map((x) => ({ value: String(x), label: levels[x].name }))

export function PortfolioForm({ start, fresh, words, onSave, onCancel }: { start: PortfolioProject; fresh: boolean; /** Technologies that other entries use. */ words: string[]; onSave: (p: PortfolioProject) => void; onCancel: () => void }) {
  const [p, setP] = useState(start), [wrong, setWrong] = useState<Mistakes>({}), form = useRef<HTMLFormElement>(null), saving = useRef(false), leaving = useRef(false)
  const set = (change: Partial<PortfolioProject>) => setP((x) => ({ ...x, ...change })), changed = JSON.stringify(p) !== JSON.stringify(start)
  const blocker = useBlocker(({ currentLocation: a, nextLocation: b }) => changed && !saving.current && a.pathname + a.search !== b.pathname + b.search)
  useEffect(() => { if (!changed) return; const stop = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', stop); return () => removeEventListener('beforeunload', stop) }, [changed])
  // After a refusal the first field with a message gets the focus.
  useEffect(() => { if (Object.keys(wrong).length) { const el = form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]'); el?.focus(); el?.scrollIntoView({ block: 'center' }) } }, [wrong])
  const send = (e: FormEvent) => { e.preventDefault(); const ready = tidy(p), m = check(ready); setWrong(m); if (!Object.keys(m).length) { saving.current = true; onSave(ready) } }
  const link = (i: number, change: Partial<PortfolioProject['links'][number]>) => set({ links: p.links.map((x, n) => (n === i ? { ...x, ...change } : x)) })
  return (
    <form ref={form} className={s.form} onSubmit={send} noValidate>
      <fieldset className={s.part}><legend>What it is</legend>
        <Field label="Name" value={p.name} maxLength={200} required autoFocus={fresh} error={wrong.name} onChange={(e) => set({ name: e.target.value })} />
        <Area label="Description" hint="Two or three sentences for somebody who has never seen it." value={p.about} error={wrong.about} onChange={(e) => set({ about: e.target.value })} />
        <div className={l.fields}>
          <Choice label="Category" options={fieldIds.map((f) => ({ value: f, label: portfolioFields[f] }))} value={p.field} onValue={(field) => set({ field })} />
          <Choice label="Difficulty" options={levelOptions} value={String(p.difficulty)} onValue={(d) => set({ difficulty: Number(d) as Level })} />
          <Choice label="Status" options={stateIds.map((x) => ({ value: x, label: portfolioStates[x] }))} value={p.status} onValue={(status) => set({ status, ...(status === 'done' && !p.finished ? { finished: dayOf() } : {}) })} />
          <Field label="Started" type="date" value={p.started ?? ''} error={wrong.started} onChange={(e) => set({ started: e.target.value || undefined })} />
          {p.status === 'done' && <Field label="Finished" type="date" value={p.finished ?? ''} error={wrong.finished} onChange={(e) => set({ finished: e.target.value || undefined })} />}
        </div>
      </fieldset>
      <fieldset className={s.part}><legend>What it is made of</legend>
        <Words label="Technologies" hint="For example PWM, MQTT or VLAN. Enter or a comma adds one." value={p.technologies} onValue={(technologies) => set({ technologies })} suggest={words} />
        <Words label="Hardware" value={p.hardware} onValue={(hardware) => set({ hardware })} suggest={words} />
        <Words label="Software" value={p.software} onValue={(software) => set({ software })} suggest={words} />
        {wrong.words && <p className={l.error} role="alert" tabIndex={-1}>{wrong.words}</p>}
      </fieldset>
      <fieldset className={s.part}><legend>The story</legend>
        <Area label="Objectives" hint="What it had to do, and how you would know that it does." value={p.objectives} onChange={(e) => set({ objectives: e.target.value })} />
        <Area label="Build notes" hint="Decisions, values, versions: what you would need to build it again." rows={8} value={p.notes} onChange={(e) => set({ notes: e.target.value })} />
        <Area label="Challenges" hint="What went wrong, and how you found out why." value={p.challenges} onChange={(e) => set({ challenges: e.target.value })} />
        <Area label="Results" hint="What it does now, with measurements if you have them." value={p.results} onChange={(e) => set({ results: e.target.value })} />
        {wrong.text && <p className={l.error} role="alert" tabIndex={-1}>{wrong.text}</p>}
      </fieldset>
      <fieldset className={s.part}><legend>Pictures</legend><PicturePicker value={p.images} onValue={(images) => set({ images })} /></fieldset>
      <fieldset className={s.part}><legend>Documentation</legend>
        {p.links.map((x, i) => (
          <div key={i} className={s.linkRow}>
            <Field label="Label" value={x.label} maxLength={200} onChange={(e) => link(i, { label: e.target.value })} />
            <Field label="Address" type="url" inputMode="url" placeholder="https://" value={x.url} maxLength={1000} onChange={(e) => link(i, { url: e.target.value })} />
            <IconButton label={`Remove link ${x.label || i + 1}`} onClick={() => set({ links: p.links.filter((_, n) => n !== i) })}><Trash2 size={17} strokeWidth={1.6} /></IconButton>
          </div>
        ))}
        {wrong.links && <p className={l.error} role="alert" tabIndex={-1}>{wrong.links}</p>}
        <div><Button onClick={() => set({ links: [...p.links, { label: '', url: '' }] })}><Plus size={16} />Add a link</Button></div>
      </fieldset>
      <fieldset className={s.part}><legend>What it is connected to</legend>
        <Picks label="Lessons" hint="Type a part of a title." all={lessonOptions} value={p.lessons} onValue={(x) => set({ lessons: x })} />
        <Picks label="Skills" hint="A finished project counts as proof for these." all={skillOptions} value={p.skills} onValue={(x) => set({ skills: x })} />
        {wrong.connected && <p className={l.error} role="alert" tabIndex={-1}>{wrong.connected}</p>}
      </fieldset>
      <div className={s.save}>{changed && <p className="small muted">Not saved yet.</p>}<Button variant="quiet" onClick={onCancel}>Cancel</Button><Button variant="primary" type="submit">{fresh ? 'Add to the portfolio' : 'Save changes'}</Button></div>
      <Confirm title="Leave without saving?" open={blocker.state === 'blocked'} action="Leave" onClose={() => { if (!leaving.current) blocker.reset?.() }} onYes={() => { leaving.current = true; blocker.proceed?.() }}><p>What you changed on this page would be lost.</p></Confirm>
    </form>
  )
}
