import { lazy, Suspense, useCallback, useMemo } from 'react'
import { ArrowRight, Check as Tick, NotebookPen } from 'lucide-react'
import { useLoaderData, useSearchParams, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, domain, lessonsIn, levels, shortFormsIn, topic, topicHref } from '@/content'
import { experimentHref, experimentsIn, getExperiment, getRoom, loadExperiment, room, type Configs, type Experiment, type ExperimentSummary, type Readings, type SimId } from '@/labs/experiments'
import { Steps } from '@/labs/experiments/Steps'
import { Workbench } from '@/labs/engine/Workbench'
import { useLab } from '@/labs/persistence/store'
import { usePage } from '@/lib/hooks'
import { useNoting, useStore } from '@/lib/store'
import { Check } from '@/components/lesson/Check'
import { References } from '@/components/lesson/References'
import { Expand, Loading, toast } from '@/components/ui/blocks'
import { NextStep } from '@/components/learning/NextStep'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import { NotFound } from './Fallback'
import c from './common.module.css'
import s from './experiment.module.css'

const Equation = lazy(() => import('@/components/ui/Equation'))
export const loader = ({ params }: LoaderFunctionArgs) => loadExperiment(params.lab!, params.experiment!)
const empty: number[] = []

function Finish({ e, summary }: { e: Experiment; summary: ExperimentSummary }) {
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
    <section className={`wrap ${s.finish}`}>
      <div className={c.buttons}>
        <Button variant={run?.done ? 'secondary' : 'primary'} onClick={finish}>{run?.done && <Tick size={17} />}{run?.done ? 'Experiment finished' : 'Finish this experiment'}</Button>
        <Button variant="quiet" onClick={note}><NotebookPen size={17} strokeWidth={1.75} />Write a note</Button>
        <ButtonLink variant="quiet" to={`/learning/tutor?about=${experimentHref(summary)}`}>Ask the tutor</ButtonLink>
      </div>
      {run?.done && <NextStep not={e.id} />}
      <div className={s.onward}>
        <div>
          <h2>Where to go next</h2>
          {next
            ? <Go to={experimentHref(next)} className={s.next}><span>Next experiment<ArrowRight size={16} strokeWidth={1.75} /></span><strong>{next.title}</strong><em>{next.summary}</em></Go>
            : <Go to={`/lab/${other.id}`} className={s.next}><span>This was the last one here</span><strong>Back to {other.name}</strong><em>Use the open bench to build something of your own.</em></Go>}
        </div>
        <div><h2>Related</h2><ul className={s.links}>
          {e.see.map((x) => <li key={x.to}><Go to={x.to}><strong>{x.label}</strong><span>{x.why}</span></Go></li>)}
          {summary.topics.map(topic).map((t) => { const lesson = lessonsIn(t.id)[0]; return e.see.some((x) => x.to === `/learn/${lesson?.id}`) ? null : <li key={t.id}><Go to={lesson ? `/learn/${lesson.id}` : topicHref(t)}><strong>{lesson?.title ?? t.name}</strong><span>{lesson ? 'Lesson' : 'Topic, with its lessons still planned'}</span></Go></li> })}
        </ul></div>
      </div>
      {forms.length > 0 && <Expand title="Short forms used here"><dl className={s.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}
      {e.sources && <Expand title="Sources"><References list={e.sources} /></Expand>}
    </section>
  )
}

function Page({ e, summary }: { e: Experiment; summary: ExperimentSummary }) {
  const here = room(summary.lab), d = domain(here.domain)
  usePage(summary.title, [{ label: 'Engineering Lab', to: '/lab' }, { label: here.name, to: `/lab/${here.id}` }, { label: summary.title }], { href: experimentHref(summary), title: summary.title, type: 'lab' }, d.stratum)
  const [params, setParams] = useSearchParams()
  const steps = useLab((x) => x.runs[e.id]?.steps) ?? empty, tried = useLab((x) => x.runs[e.id]?.tried) ?? empty
  const keep = useLab((x) => x.keep)
  const tick = (key: 'steps' | 'tried') => (n: number, on: boolean) => { const now = useLab.getState().runs[e.id]?.[key] ?? []; keep(e.id, { [key]: on ? [...now, n] : now.filter((x) => x !== n) }) }
  /** Steps are taken in order, so that something that happens to be true at the start is not ticked too early. */
  const report = useCallback((r: Readings[SimId], config: Configs[SimId]) => {
    const run = useLab.getState().runs[e.id], done = [...(run?.steps ?? [])], more = [...(run?.tried ?? [])]
    const holds = (step: Experiment['steps'][number]) => { try { return !!step.when?.(r, config) } catch { return false } }
    for (;;) { const n = e.steps.findIndex((_, i) => !done.includes(i)); if (n < 0 || !holds(e.steps[n])) break; done.push(n) }
    if (done.length === e.steps.length) e.challenges.forEach((x, n) => { if (!more.includes(n) && holds(x)) more.push(n) })
    if (done.length !== (run?.steps.length ?? 0) || more.length !== (run?.tried.length ?? 0)) {
      keep(e.id, { steps: done, tried: more })
      if (more.length > (run?.tried.length ?? 0)) toast('Challenge solved')
    }
  }, [e, keep])
  return (
    <article data-tone={d.stratum}>
      <header className={`wrap ${s.head}`}>
        <RisingText>{summary.title}</RisingText>
        <p className="lead">{summary.question}</p>
        <div className={s.meta}><span>{levels[summary.level].name}</span><span>About {summary.minutes} minutes</span><span>Simulation</span>{summary.after && <span>Helps to do first: {summary.after.map((id, i) => <span key={id}>{i > 0 && ', '}<Go className="link" to={experimentHref(getExperiment(id)!)}>{getExperiment(id)!.title}</Go></span>)}</span>}</div>
      </header>
      <section className={`wrap ${s.before}`}>
        <div><h2>What this is about</h2><p className={s.intro}><Rich text={e.intro} /></p><ul className={s.background}>{e.background.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></div>
        <aside><h3>You will</h3><ul>{e.objectives.map((x) => <li key={x}>{x}</li>)}</ul><h3>On the bench</h3><ul>{e.parts.map((x) => <li key={x}>{x}</li>)}</ul></aside>
      </section>
      <section className={s.area} aria-label="Workspace">
        <div className={s.wide}>
          <Workbench lab={summary.lab} experiment={e.id} title={summary.title} sim={e.sim} start={e.start} solution={e.solution} palette={e.palette} open={params.get('save') ?? undefined} onOpened={() => setParams((p) => { p.delete('save'); return p }, { replace: true, preventScrollReset: true })} report={report}
            guide={({ showSolution }) => <Steps title="What to do" list={e.steps as never} done={steps} onTick={tick('steps')} showSolution={showSolution} />} />
        </div>
      </section>
      <section className={`wrap ${s.why}`}>
        <div className={s.explain}>
          <h2>Why it happened</h2>
          {e.explanation.map((x, i) => typeof x === 'string' ? <p key={i}><Rich text={x} /></p> : <div key={i} className={s.formula} tabIndex={0} role="group" aria-label="Formula"><Suspense fallback={<Loading />}><Equation tex={x.tex} /></Suspense><dl>{x.where.map(([symbol, meaning]) => <div key={symbol}><dt><Suspense><Equation tex={symbol} /></Suspense></dt><dd>{meaning}</dd></div>)}</dl></div>)}
          <aside className={s.simple}><h3>What the simulation leaves out</h3><p><Rich text={e.simplified} /></p></aside>
        </div>
        <div className={s.further}><Steps free title="Go further" list={e.challenges as never} done={tried} onTick={tick('tried')} />{steps.length < e.steps.length && <p className="small muted">The bench recognises these once the steps above are done.</p>}</div>
      </section>
      <section className={`wrap ${c.section}`}><h2 className={c.sectionTitle}>Check yourself</h2><Check lesson={`lab.${e.id}`} questions={e.questions} /></section>
      <Finish e={e} summary={summary} />
      <div className={c.end} />
    </article>
  )
}

export function Component() {
  const e = useLoaderData<typeof loader>()
  const summary = e && getExperiment(e.id)
  return summary ? <Page key={e.id} e={e} summary={summary} /> : <NotFound />
}
