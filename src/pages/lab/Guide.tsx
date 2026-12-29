import type { Experiment } from '@/labs/experiments'
import { Steps } from '@/labs/experiments/Steps'
import { Segmented } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import s from './guide.module.css'

export type GuideView = 'steps' | 'about'

/** The pane of the task: what to do, and what it is about. Both are there, one is in front. */
export function Guide({ e, view, onView, done, onTick, showSolution }: { e: Experiment; view: GuideView; onView: (v: GuideView) => void; done: number[]; onTick: (n: number, on: boolean) => void; showSolution?: () => void }) {
  return (
    <div className={s.guide}>
      <Segmented label="Beside the bench" value={view} onChange={onView} options={[{ value: 'steps', label: 'Steps' }, { value: 'about', label: 'What this is about' }]} />
      <div hidden={view !== 'steps'}><Steps title="What to do" list={e.steps as never} done={done} onTick={onTick} showSolution={showSolution} /></div>
      <section hidden={view !== 'about'} className={s.about} aria-label="What this is about">
        <p className={s.intro}><Rich text={e.intro} /></p>
        <ul>{e.background.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
        <h3>You will</h3><ul>{e.objectives.map((x) => <li key={x}>{x}</li>)}</ul>
        <h3>On the bench</h3><ul>{e.parts.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
    </div>
  )
}
