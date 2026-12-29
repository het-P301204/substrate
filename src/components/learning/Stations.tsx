import { inDays } from '@/learning/days'
import { parts, progress, read } from '@/learning/paths'
import type { Records } from '@/learning/progress'
import type { PersonalPath } from '@/learning/types'
import s from './drawings.module.css'

/** A path as a line with its milestones as stations. Each stretch is filled as far as one has come on it. */
export function Stations({ path, r, small }: { path: PersonalPath; r: Records; small?: boolean }) {
  const g = progress(path, r), done = new Map(read(path, r).map((x) => [x.id, x.done])), list = parts(path).map((p, i) => { const m = g.milestones.find((x) => x.m.id === p.milestone?.id); return { id: p.milestone?.id ?? 'end', name: p.milestone?.title ?? (i ? 'The rest' : 'All steps'), due: p.milestone?.due, share: m?.share.total ? m.share : { done: p.items.filter((x) => done.get(x.id)).length, total: p.items.length }, reached: m?.done ?? p.items.every((x) => done.get(x.id)) } })
  const now = list.findIndex((x) => !x.reached)
  return (
    <ol className={s.stations} data-small={small} tabIndex={small ? undefined : 0} aria-label={`The stations of ${path.name}`}>
      {list.map((x, i) => (
        <li key={x.id} data-state={x.reached ? 'done' : i === now ? 'now' : 'open'}>
          <i aria-hidden><b style={{ scale: `${x.share.total ? x.share.done / x.share.total : 0} 1` }} /></i>
          {small ? <span className="sr-only">{x.name}: {x.share.done} of {x.share.total}</span> : <><strong>{x.name}</strong><span>{x.share.done} of {x.share.total}{x.due ? `, ${inDays(x.due)}` : ''}</span></>}
        </li>
      ))}
    </ol>
  )
}
