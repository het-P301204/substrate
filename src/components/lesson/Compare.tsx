import { useState } from 'react'
import { getComparison } from '@/content'
import s from './blocks.module.css'

/** Two technologies side by side, then a few situations in which to choose between them. */
export function Compare({ id }: { id: string }) {
  const { title, names, rows, cases } = getComparison(id)!
  const [open, setOpen] = useState<number>()
  const chosen = open === undefined ? undefined : cases[open]
  const marked = (i: number) => chosen && (chosen.pick === 'both' || chosen.pick === i)
  return (
    <div className={s.compare}>
      <table>
        <caption>{title}</caption>
        <thead><tr><td />{names.map((n, i) => <th key={n} scope="col" data-on={marked(i)}>{n}</th>)}</tr></thead>
        <tbody>{rows.map(([aspect, a, b]) => <tr key={aspect}><th scope="row">{aspect}</th><td data-name={names[0]} data-on={marked(0)}>{a}</td><td data-name={names[1]} data-on={marked(1)}>{b}</td></tr>)}</tbody>
      </table>
      <div className={s.cases}>
        <h4>Which would you choose?</h4>
        <div role="group" aria-label="Situations">{cases.map((x, i) => <button key={x.need} type="button" aria-pressed={i === open} onClick={() => setOpen(i === open ? undefined : i)}>{x.need}</button>)}</div>
        <p aria-live="polite">{chosen ? <><strong>{chosen.pick === 'both' ? 'Both.' : `${names[chosen.pick]}.`}</strong> {chosen.why}</> : 'Decide for yourself first, then choose a situation to check.'}</p>
      </div>
    </div>
  )
}
