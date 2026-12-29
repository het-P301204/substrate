import { domain, levels } from '@/content'
import { experimentHref, room, type ExperimentSummary } from '@/labs/experiments'
import { useLab } from '@/labs/persistence/store'
import { Go } from '@/components/ui/Go'
import StatusMark from '@/reactbits/StatusMark/StatusMark'
import s from './course.module.css'

/** The experiments of one laboratory in the order in which they build on each other. The mark is StatusMark of React Bits: as much of the ring is closed as there are steps done. */
export function Course({ list, now }: { list: ExperimentSummary[]; now: string }) {
  const runs = useLab((x) => x.runs)
  return (
    <ol className={s.course} data-tone={domain(room(list[0].lab).domain).stratum}>
      {list.map((e, n) => {
        const run = runs[e.id], begun = !!(run?.steps.length || run?.config), state = run?.done ? 'Finished' : begun ? 'Started' : 'Not tried'
        return (
          <li key={e.id} data-now={e.id === now}>
            <Go to={experimentHref(e)}>
              <span className={s.mark}><span aria-hidden><StatusMark status={run?.done ? 'done' : begun ? 'running' : 'pending'} progress={Math.min(0.9, 0.15 + (run?.steps.length ?? 0) * 0.15)} size={40} strokeWidth={1.2} dashes={14} color={begun ? 'var(--cyan)' : 'var(--text-3)'} doneColor="var(--mint)" fillOpacity={0.14} />{!run?.done && <b>{n + 1}</b>}</span></span>
              <strong>{e.title}</strong>
              <span className={s.about}>{e.summary}</span>
              <span className={s.facts}><span>{levels[e.level].name}</span><span>{e.minutes} min</span><span data-state={state}>{state}</span></span>
            </Go>
          </li>
        )
      })}
    </ol>
  )
}
