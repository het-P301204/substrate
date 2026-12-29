import { useMemo } from 'react'
import { ArrowRight, Check as Tick, NotebookPen, Sparkles } from 'lucide-react'
import { abbreviations, lessonsIn, shortFormsIn, topic, topicHref } from '@/content'
import { experimentHref, experimentsIn, getRoom, type Experiment, type ExperimentSummary } from '@/labs/experiments'
import { useLab } from '@/labs/persistence/store'
import { useNoting, useStore } from '@/lib/store'
import { NextStep } from '@/components/learning/NextStep'
import { References } from '@/components/lesson/References'
import { Expand, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './finish.module.css'

/** Lessons and topics that belong to an experiment. */
export function Related({ e, summary }: { e: Experiment; summary: ExperimentSummary }) {
  return (
    <section className={s.related}><h2>Related</h2><ul>
      {e.see.map((x) => <li key={x.to}><Go to={x.to}><strong>{x.label}</strong><span>{x.why}</span></Go></li>)}
      {summary.topics.map(topic).map((t) => { const lesson = lessonsIn(t.id)[0]; return e.see.some((x) => x.to === `/learn/${lesson?.id}`) ? null : <li key={t.id}><Go to={lesson ? `/learn/${lesson.id}` : topicHref(t)}><strong>{lesson?.title ?? t.name}</strong><span>{lesson ? 'Lesson' : 'Topic, with its lessons still planned'}</span></Go></li> })}
    </ul></section>
  )
}

export function Finish({ e, summary }: { e: Experiment; summary: ExperimentSummary }) {
  const run = useLab((x) => x.runs[e.id]), keep = useLab((x) => x.keep)
  const { topics, setTopic } = useStore()
  const note = useNoting((x) => x.show)
  const list = experimentsIn(summary.lab), next = list[list.indexOf(summary) + 1]
  const other = getRoom(summary.lab)!
  const finish = () => {
    keep(e.id, { done: run?.done ? undefined : Date.now() })
    // Finishing starts the topic. Only the learner can say that it is understood.
    if (!run?.done && !topics[summary.topics[0]]) setTopic(summary.topics[0], 'started')
    toast(run?.done ? 'Marked as unfinished' : 'Experiment finished')
  }
  const forms = useMemo(() => shortFormsIn(JSON.stringify([e.intro, e.background, e.objectives, e.parts, e.explanation, e.simplified, e.questions, e.steps, e.challenges])).filter((f) => abbreviations[f]), [e])
  return (
    <section className={`wrap ${s.finish}`} aria-label="Finish and go on">
      <div className={s.band} data-done={!!run?.done}>
        <div className={s.mine}>
          <Button variant={run?.done ? 'secondary' : 'primary'} onClick={finish}>{run?.done && <Tick size={17} aria-hidden />}{run?.done ? 'Experiment finished' : 'Finish this experiment'}</Button>
          <div>
            <Button variant="quiet" onClick={note}><NotebookPen size={17} strokeWidth={1.75} aria-hidden />Write a note</Button>
            <ButtonLink variant="quiet" to={`/learning/tutor?about=${experimentHref(summary)}`}><Sparkles size={17} strokeWidth={1.75} aria-hidden />Ask the tutor</ButtonLink>
          </div>
          {run?.done && <NextStep not={e.id} />}
        </div>
        {next
          ? <Go to={experimentHref(next)} className={s.next}><span>Next experiment<ArrowRight size={16} strokeWidth={1.75} aria-hidden /></span><strong>{next.title}</strong><em>{next.summary}</em></Go>
          : <Go to={`/lab/${other.id}`} className={s.next}><span>This was the last one here</span><strong>Back to {other.name}</strong><em>Use the open bench to build something of your own.</em></Go>}
      </div>
      {(forms.length > 0 || e.sources) && <div className={s.folds}>
        {forms.length > 0 && <Expand title="Short forms used here"><dl className={s.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}
        {e.sources && <Expand title="Sources"><References list={e.sources} /></Expand>}
      </div>}
    </section>
  )
}
