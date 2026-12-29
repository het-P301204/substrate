import { useEffect, useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { X } from 'lucide-react'
import type { StratumId } from '@/content'
import { isDay } from '@/learning/days'
import type { Day, LessonState, Share as ShareOf } from '@/learning/types'
import { Button } from '@/components/ui/controls'
import { Dialog } from '@/components/ui/blocks'
import s from '@/pages/learning/learning.module.css'

export const Head = ({ title, children, actions }: { title: ReactNode; children?: ReactNode; actions?: ReactNode }) => <header className={s.head}><h1>{title}</h1>{children && <p>{children}</p>}{actions && <div className={s.actions}>{actions}</div>}</header>
export const Section = ({ title, actions, children, id }: { title: ReactNode; actions?: ReactNode; children: ReactNode; id?: string }) => <section className={s.section} id={id}>{actions ? <div className={s.bar}><h2>{title}</h2><div className={s.actions}>{actions}</div></div> : <h2>{title}</h2>}{children}</section>

/** Says what will be here, and offers the first step. Like `Empty`, with the heading that follows a page title. */
export const Nothing = ({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) => <div className={s.nothing}><h2>{title}</h2><p>{children}</p>{action}</div>

/** Numbers with a name. `note` says what a number does not say. */
export const Stats = ({ items }: { items: { name: string; value: ReactNode; note?: ReactNode }[] }) => <dl className={s.stats}>{items.map((x) => <div key={x.name}><dt>{x.name}</dt><dd>{x.value}{x.note && <small>{x.note}</small>}</dd></div>)}</dl>
export function Share({ name, share, tone, mastered = 0, unit }: { name: ReactNode; share: ShareOf; tone?: StratumId; mastered?: number; unit?: string }) {
  const w = (n: number) => `${share.total ? (n / share.total) * 100 : 0}%`
  return <div className={s.share} data-tone={tone}><div><span>{name}</span><span>{share.done} of {share.total}{unit ? ` ${unit}` : ''}</span></div><div className={s.track} aria-hidden>{mastered > 0 && <i data-part="mastered" style={{ width: w(mastered) }} />}<i style={{ width: w(share.done - mastered) }} /></div></div>
}
export const stateNames: Record<LessonState, string> = { none: 'Not started', started: 'In progress', done: 'Completed', revise: 'Needs revision', mastered: 'Mastered' }
/** Shape and word together, never colour alone. */
export const State = ({ state }: { state: LessonState }) => <span className={s.state} data-state={state}><i aria-hidden />{stateNames[state]}</span>

/* ---- Form fields ---- */
interface Named { label: string; hint?: ReactNode; error?: string }
const Frame = ({ id, label, hint, error, children }: Named & { id: string; children: ReactNode }) => <div className={s.field}><label htmlFor={id}>{label}</label>{children}{hint && <small id={`${id}-hint`}>{hint}</small>}{error && <p className={s.error} id={`${id}-error`} role="alert">{error}</p>}</div>
const about = (id: string, { hint, error }: Named) => [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
export function Field({ label, hint, error, ...rest }: Named & InputHTMLAttributes<HTMLInputElement>) { const id = useId(); return <Frame {...{ id, label, hint, error }}><input id={id} className={s.input} aria-invalid={!!error} aria-describedby={about(id, { label, hint, error })} {...rest} /></Frame> }
/** A date that may be typed. While somebody types a year the browser reports years such as 0002, so only whole days, or an empty box, are handed on. */
export function DateField({ value, onDay, ...rest }: Named & { value?: Day; onDay: (day?: Day) => void }) {
  const [text, setText] = useState(value ?? '')
  useEffect(() => { setText((now) => (value === undefined && now && !isDay(now) ? now : value ?? '')) }, [value])
  return <Field type="date" value={text} onChange={(e) => { const x = e.target.value; setText(x); if (!x) onDay(undefined); else if (isDay(x) && x >= '2000') onDay(x) }} {...rest} />
}
export function Area({ label, hint, error, ...rest }: Named & TextareaHTMLAttributes<HTMLTextAreaElement>) { const id = useId(); return <Frame {...{ id, label, hint, error }}><textarea id={id} className={s.input} aria-invalid={!!error} aria-describedby={about(id, { label, hint, error })} {...rest} /></Frame> }
export function Choice<T extends string>({ label, hint, error, options, value, onValue, ...rest }: Named & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value'> & { options: { value: T; label: string }[] | { name: string; options: { value: T; label: string }[] }[]; value: T; onValue: (v: T) => void }) {
  const id = useId(), one = (o: { value: T; label: string }) => <option key={o.value} value={o.value}>{o.label}</option>
  return <Frame {...{ id, label, hint, error }}><select id={id} className={s.input} value={value} onChange={(e) => onValue(e.target.value as T)} aria-describedby={about(id, { label, hint, error })} {...rest}>{options.map((o) => ('options' in o ? <optgroup key={o.name} label={o.name}>{o.options.map(one)}</optgroup> : one(o)))}</select></Frame>
}
/** Free words. Enter or a comma adds one, Backspace in the empty box takes the last one away. */
export function Words({ label, hint, value, onValue, suggest = [] }: Named & { value: string[]; onValue: (v: string[]) => void; suggest?: string[] }) {
  const id = useId(), [text, setText] = useState(''), add = (raw: string) => { const w = raw.split(',').map((x) => x.trim().slice(0, 60)).filter((x) => x && !value.some((v) => v.toLowerCase() === x.toLowerCase())); if (w.length) onValue([...value, ...w]); setText('') }
  return (
    <Frame {...{ id, label, hint }}>
      {value.length > 0 && <div className={s.chips}>{value.map((w) => <button key={w} type="button" className={s.chip} onClick={() => onValue(value.filter((x) => x !== w))} aria-label={`Remove ${w}`}>{w}<X size={13} aria-hidden /></button>)}</div>}
      <input id={id} className={s.input} list={`${id}-list`} value={text} onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))} onBlur={() => text.trim() && add(text)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(text) } else if (e.key === 'Backspace' && !text && value.length) onValue(value.slice(0, -1)) }} aria-describedby={about(id, { label, hint })} />
      <datalist id={`${id}-list`}>{suggest.filter((x) => !value.includes(x)).map((x) => <option key={x} value={x} />)}</datalist>
    </Frame>
  )
}
/** Asks before something that cannot be undone. Whatever can be undone uses a toast with an undo button instead. */
export function Confirm({ title, open, action, onClose, onYes, children }: { title: string; open: boolean; action: string; onClose: () => void; onYes: () => void; children: ReactNode }) {
  return <Dialog title={title} open={open} onClose={onClose}><div className={s.form}><div>{children}</div><div className={s.formEnd}><Button variant="quiet" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => { onYes(); onClose() }}>{action}</Button></div></div></Dialog>
}
