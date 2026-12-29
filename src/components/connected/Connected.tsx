import { useMemo } from 'react'
import { Go } from '../ui/Go'
import { place } from '../shell/nav'
import { ties, type Ties } from './ties'
import s from './connected.module.css'

const verbs: Record<keyof Ties, string> = { learn: 'Understand it', explore: 'See it', labs: 'Try it' }

/** The three places meet at the end of every page: the same thing to read, to look at and to try. It looks the same everywhere, so one knows what to expect. */
export function Connected({ title = 'Keep going', only, ...what }: { title?: string; only?: (keyof Ties)[] } & Parameters<typeof ties>[0]) {
  const key = JSON.stringify(what), all = useMemo(() => ties(JSON.parse(key) as typeof what), [key]), columns = (Object.keys(verbs) as (keyof Ties)[]).filter((id) => all[id].length && (!only || only.includes(id)))
  if (!columns.length) return null
  return (
    <section className={s.connected} aria-label={title}>
      <h2>{title}</h2>
      <div data-n={columns.length}>{columns.map((id) => { const { icon: Icon, label } = place(id); return (
        <section key={id} data-place={id}><h3><Icon size={19} strokeWidth={1.7} aria-hidden />{verbs[id]}<small>in {label}</small></h3>
          <ul>{all[id].map((t) => <li key={t.to}><Go to={t.to}><strong>{t.name}</strong><span>{t.why}</span></Go></li>)}</ul>
        </section>
      ) })}</div>
    </section>
  )
}
