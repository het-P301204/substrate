import { useEffect, useId, useState, type CSSProperties } from 'react'
import { si } from '@/lib/units'
import { Button, Switch } from '@/components/ui/controls'
import { connect, MOST, remove, settings, setValue, wireId } from './board'
import type { Board, Item, Kinds, Prop, Value } from './types'
import s from './board.module.css'

const powers: Record<string, number> = { p: 1e-12, n: 1e-9, u: 1e-6, µ: 1e-6, μ: 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 }
/** Reads “4.7k”, “4k7”, “100 nF”, “1,000 lx” and “1e3”. The unit of the field may be left out. */
export function parseAmount(text: string, unit = ''): number | undefined {
  let t = text.trim()
  // The unit goes first, because “m” alone could also mean “thousandth”.
  if (unit && (unit === 'm' ? t.endsWith(unit) : t.toLowerCase().endsWith(unit.toLowerCase()))) t = t.slice(0, -unit.length).trim()
  t = /^-?[1-9]\d{0,2}(,\d{3})+(?!\d)/.test(t) ? t.replaceAll(',', '') : t.replace(',', '.')
  t = t.replace(/(Ω|ohms?|Hz|V|A|F|H|W|°C|lx|%|ppm|s)$/i, '').trim()
  const middle = t.match(/^(\d+)([pnuµμmkKMG])(\d+)$/)
  if (middle) return Number(`${middle[1]}.${middle[3]}`) * powers[middle[2]]
  const m = t.match(/^(-?\d*\.?\d+(?:e[+-]?\d+)?)\s*([pnuµμmkKMG])?$/)
  return m ? Number(m[1]) * (m[2] ? powers[m[2]] : 1) : undefined
}
const nice = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2, 10]
/** The nearest value you could buy. */
export function standard(value: number) {
  const power = 10 ** Math.floor(Math.log10(value)), n = value / power
  return Number((nice.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a)) * power).toPrecision(3))
}

function Amount({ prop, value, onChange }: { prop: Extract<Prop, { type: 'number' }>; value: number; onChange: (v: number) => void }) {
  const [text, setText] = useState<string>()
  const id = useId()
  const shown = si(value, prop.unit)
  const read = text === undefined || text === shown ? value : parseAmount(text, prop.unit)
  const wrong = read === undefined || read < prop.min || read > prop.max
  const low = Math.max(prop.min, 1e-12)
  const at = prop.log ? (Math.log(Math.max(value, low) / low) / Math.log(prop.max / low)) * 1000 : value
  // What is shown is rounded. Leaving it as it was must not change the value behind it.
  const finish = () => { if (!wrong && text !== undefined && text !== shown) onChange(read!); setText(undefined) }
  return (
    <div className={s.field}>
      <label htmlFor={id}>{prop.name}</label>
      <div className={s.quantity}>
        <input type="range" aria-label={`${prop.name}, slider`} aria-valuetext={shown} style={{ '--fill': `${at / 10}%` } as CSSProperties} {...(prop.log ? { min: 0, max: 1000, step: 1 } : { min: prop.min, max: prop.max, step: prop.step ?? 'any' })} value={at}
          onChange={(e) => { const n = e.target.valueAsNumber; onChange(prop.log ? Math.min(prop.max, Math.max(prop.min, standard(low * (prop.max / low) ** (n / 1000)))) : n) }} />
        <input id={id} value={text ?? shown} aria-invalid={wrong} inputMode="text" spellCheck={false} onFocus={(e) => { setText(shown); requestAnimationFrame(() => e.target.select()) }} onChange={(e) => setText(e.target.value)} onBlur={finish} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      </div>
      {wrong && <em role="status">Between {si(prop.min, prop.unit)} and {si(prop.max, prop.unit)}. Short forms such as 4.7k and 100n work.</em>}
    </div>
  )
}
function Words({ prop, value, onChange }: { prop: Extract<Prop, { type: 'text' }>; value: string; onChange: (v: string) => void }) {
  const wrong = prop.check?.(value)
  const all = { value, placeholder: prop.hint, spellCheck: false, 'aria-invalid': !!wrong, maxLength: 600 }
  return <label className={s.field}>{prop.name}{prop.lines ? <textarea rows={prop.lines} {...all} onChange={(e) => onChange(e.target.value)} /> : <input {...all} onChange={(e) => onChange(e.target.value)} />}{wrong && <em role="status">{wrong}</em>}</label>
}
export function Field({ prop, value, onChange }: { prop: Prop; value: Value; onChange: (v: Value) => void }) {
  switch (prop.type) {
    case 'number': return <Amount prop={prop} value={value as number} onChange={onChange} />
    case 'text': return <Words prop={prop} value={value as string} onChange={onChange} />
    case 'toggle': return <Switch label={prop.name} checked={value as boolean} onChange={onChange} />
    case 'choice': return <label className={s.field}>{prop.name}<select value={value as string} onChange={(e) => onChange(e.target.value)}>{prop.options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}</select></label>
  }
}

/** Joins two terminals without a mouse. */
function Joins({ board, item, kinds, onChange, single }: { board: Board; item: Item; kinds: Kinds; onChange: (b: Board) => void; single?: boolean }) {
  const pins = kinds[item.kind].pins
  const [from, setFrom] = useState(pins[0].id)
  const [to, setTo] = useState('')
  useEffect(() => { setFrom(pins[0].id); setTo('') }, [item.id])
  const ends = board.items.flatMap((i) => kinds[i.kind].pins.map((p) => ({ end: `${i.id}.${p.id}`, name: `${i.id}, ${p.name}` }))).filter((e) => e.end !== `${item.id}.${from}`)
  const name = (end: string) => { const [id, pin] = [end.slice(0, end.lastIndexOf('.')), end.slice(end.lastIndexOf('.') + 1)], i = board.items.find((x) => x.id === id); return i ? `${id} ${kinds[i.kind].pins.find((p) => p.id === pin)!.name}` : end }
  const mine = board.wires.filter((w) => w.some((e) => e.startsWith(`${item.id}.`)))
  if (!pins.length) return null
  return (
    <details className={s.joins}>
      <summary>Wires of {item.id} ({mine.length})</summary>
      <ul>{mine.map((w) => <li key={wireId(w)}><span>{name(w[0])} to {name(w[1])}</span><button type="button" onClick={() => onChange(remove(board, [], [wireId(w)]))}>Remove</button></li>)}</ul>
      <div>
        <select aria-label={`Terminal of ${item.id}`} value={from} onChange={(e) => setFrom(e.target.value)}>{pins.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select aria-label="Join it to" value={to} onChange={(e) => setTo(e.target.value)}><option value="">join to…</option>{ends.map((e) => <option key={e.end} value={e.end}>{e.name}</option>)}</select>
        <Button disabled={!to || board.wires.length >= MOST.wires} onClick={() => { onChange(connect(board, `${item.id}.${from}`, to, single)); setTo('') }}>Join</Button>
      </div>
    </details>
  )
}

export function Inspector({ board, id, kinds, facts, onChange, single }: { single?: boolean; board: Board; id: string; kinds: Kinds; facts?: [name: string, value: string][]; onChange: (b: Board, key?: string) => void }) {
  const item = board.items.find((i) => i.id === id)
  if (!item) return null
  const kind = kinds[item.kind], set = settings(item, kind)
  return (
    <div className={s.inspector}>
      <div><h3>{kind.name}<small>{item.id}</small></h3><p className={s.about}>{kind.about}</p></div>
      {facts && facts.length > 0 && <dl className={s.facts}>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
      {kind.props.length > 0 && <div className={s.fields}>{kind.props.map((p) => <Field key={`${item.id}.${p.key}`} prop={p} value={set[p.key]} onChange={(v) => onChange(setValue(board, item.id, p.key, v), `${item.id}.${p.key}`)} />)}</div>}
      <Joins board={board} item={item} kinds={kinds} onChange={onChange} single={single} />
    </div>
  )
}
