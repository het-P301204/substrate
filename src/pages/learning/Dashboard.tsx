import { useMemo, useState, type ReactNode } from 'react'
import { isNew, suggestions } from '@/learning/command'
import { dayOf } from '@/learning/days'
import { useRecords } from '@/learning/records'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Doors } from '@/components/shell/Doors'
import { Atmosphere } from '@/components/stage/Atmosphere'
import { Arrange } from './command/Arrange'
import { Activity, Discover, Lab, Overview, Path, Plans } from './command/Below'
import { Brief, Continue, NextStep } from './command/First'
import { arranged, type PartId } from './command/parts'
import s from './command/command.module.css'

/** The command center. It answers five questions in this order: where was I, what next, how is it going, what else is there, what did I do.
 *  Everything it says comes from the records (`learning/command.ts`). A part without a record says how to begin, or is not there. */
export function Component() {
  usePage('My Learning', [], { href: '/learning', title: 'My Learning', type: 'learning' })
  const r = useRecords(), visits = useStore((x) => x.history), today = dayOf(), first = useMemo(() => suggestions(r, 1)[0], [r]), [arranging, setArranging] = useState(false)
  const parts: Record<PartId, () => ReactNode> = { overview: () => <Overview r={r} visits={visits} />, path: () => <Path r={r} />, discover: () => <Discover visits={visits} />, lab: () => <Lab r={r} />, activity: () => <Activity r={r} visits={visits} />, plans: () => <Plans r={r} today={today} /> }
  // Somebody new sees no empty lists. They come with the first record.
  const fresh = isNew(r) && !visits.some((x) => x.type !== 'learning'), later: PartId[] = ['overview', 'activity', 'plans']
  const shown = arranged(r.preferences.order).filter((p) => !r.preferences.hidden.includes(p.id) && !(fresh && later.includes(p.id)) && (p.id !== 'path' || r.paths.some((x) => x.id === r.current)))
  return (
    <div className={s.center}>
      <div className={s.sky}><Atmosphere id="aurora" a="violet" b="cyan" read="all" /></div>
      <Brief r={r} today={today} onArrange={() => setArranging(true)} />
      <div className={s.lead}><Continue r={r} first={first} /><NextStep r={r} /></div>
      <Doors of="mine" slim />
      <div className={s.below}>{shown.map((p) => <div key={p.id} data-wide={p.wide} data-part={p.id}>{parts[p.id]()}</div>)}</div>
      {fresh && <p className={s.later}>Your progress, your last steps and your goals appear here as soon as there are some.</p>}
      <Arrange open={arranging} onClose={() => setArranging(false)} />
    </div>
  )
}
