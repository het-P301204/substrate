import { Check } from 'lucide-react'
import { domain, levels } from '@/content'
import { useLab } from '../persistence/store'
import { experimentHref, room, type ExperimentSummary } from '.'
import { Go } from '@/components/ui/Go'
import t from '@/components/curriculum/topics.module.css'
import s from './list.module.css'

/** Rows of experiments, with how far you are in each. */
export function ExperimentList({ list, where }: { list: ExperimentSummary[]; where?: boolean }) {
  const runs = useLab((x) => x.runs)
  return (
    <ul className={t.rows}>
      {list.map((e) => {
        const run = runs[e.id], state = run?.done ? 'completed' : run?.steps.length || run?.config ? 'available' : 'planned'
        return (
          <li key={e.id} className={t.row} data-tone={domain(room(e.lab).domain).stratum}>
            <Go to={experimentHref(e)}>
              <span className={t.what}><strong>{e.title}</strong><span>{e.summary}</span></span>
              <span className={`${t.facts} ${s.facts}`}>{where && <span>{room(e.lab).name}</span>}<span>{levels[e.level].name}</span><span>{e.minutes} min</span><span className={t.mark} data-state={state}><i className={state === 'planned' ? s.open : undefined}>{state === 'completed' && <Check size={11} strokeWidth={3} aria-hidden />}</i>{state === 'completed' ? 'Finished' : state === 'available' ? 'Started' : 'Not tried'}</span></span>
            </Go>
          </li>
        )
      })}
    </ul>
  )
}
