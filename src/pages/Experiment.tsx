import { lazy, Suspense, useCallback, useState } from 'react'
import { useLoaderData, useSearchParams, type LoaderFunctionArgs } from 'react-router'
import { domain, levels } from '@/content'
import { experimentHref, getExperiment, loadExperiment, room, type Configs, type Experiment, type ExperimentSummary, type Readings, type SimId } from '@/labs/experiments'
import { Steps } from '@/labs/experiments/Steps'
import { Workbench } from '@/labs/engine/Workbench'
import { useLab } from '@/labs/persistence/store'
import { usePage } from '@/lib/hooks'
import { Check } from '@/components/lesson/Check'
import { Loading, toast } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { Rich } from '@/components/ui/Prose'
import { BenchHead } from './lab/BenchHead'
import { Finish, Related } from './lab/Finish'
import { Guide, type GuideView } from './lab/Guide'
import { NotFound } from './Fallback'
import s from './experiment.module.css'

const Equation = lazy(() => import('@/components/ui/Equation'))
export const loader = ({ params }: LoaderFunctionArgs) => loadExperiment(params.lab!, params.experiment!)
const empty: number[] = []

function Why({ e }: { e: Experiment }) {
  return (
    <section className={s.explain}>
      <h2>Why it happened</h2>
      {e.explanation.map((x, i) => typeof x === 'string' ? <p key={i}><Rich text={x} /></p> : <div key={i} className={s.formula} tabIndex={0} role="group" aria-label="Formula"><Suspense fallback={<Loading />}><Equation tex={x.tex} /></Suspense><dl>{x.where.map(([symbol, meaning]) => <div key={symbol}><dt><Suspense><Equation tex={symbol} /></Suspense></dt><dd>{meaning}</dd></div>)}</dl></div>)}
      <aside className={s.simple}><h3>What the simulation leaves out</h3><p><Rich text={e.simplified} /></p></aside>
    </section>
  )
}

function Page({ e, summary }: { e: Experiment; summary: ExperimentSummary }) {
  const here = room(summary.lab), d = domain(here.domain)
  usePage(summary.title, [{ label: 'Engineering Lab', to: '/lab' }, { label: here.name, to: `/lab/${here.id}` }, { label: summary.title }], { href: experimentHref(summary), title: summary.title, type: 'lab' }, d.stratum)
  const [params, setParams] = useSearchParams(), [view, setView] = useState<GuideView>('steps')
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
  const head = (<>
    <BenchHead title={summary.title} question={summary.question}>
      <span>{levels[summary.level].name}</span><span>About {summary.minutes} minutes</span><span>Simulation</span>
      {summary.after && <span>Helps to do first: {summary.after.map((id, i) => <span key={id}>{i > 0 && ', '}<Go className="link" to={experimentHref(getExperiment(id)!)}>{getExperiment(id)!.title}</Go></span>)}</span>}
    </BenchHead>
    <h2 className="sr-only">Workspace</h2>
  </>)
  return (
    <article data-tone={d.stratum}>
      <section className={s.area} aria-label="Workspace">
        <Workbench lab={summary.lab} experiment={e.id} title={summary.title} head={head} sim={e.sim} start={e.start} solution={e.solution} palette={e.palette} open={params.get('save') ?? undefined} onOpened={() => setParams((p) => { p.delete('save'); return p }, { replace: true, preventScrollReset: true })} report={report}
          guide={({ showSolution }) => <Guide e={e} view={view} onView={setView} done={steps} onTick={tick('steps')} showSolution={showSolution} />} />
      </section>
      <div className={`wrap ${s.after}`}>
        <Why e={e} />
        <div className={s.further}>
          <div><h2 className="sr-only">More to try and to read</h2><Steps free title="Go further" list={e.challenges as never} done={tried} onTick={tick('tried')} />{steps.length < e.steps.length && <p>The bench recognises these once the steps above are done.</p>}</div>
          <Related e={e} summary={summary} />
        </div>
        <section className={s.check}><h2>Check yourself</h2><Check lesson={`lab.${e.id}`} questions={e.questions} /></section>
      </div>
      <Finish e={e} summary={summary} />
    </article>
  )
}

export function Component() {
  const e = useLoaderData<typeof loader>()
  const summary = e && getExperiment(e.id)
  return summary ? <Page key={e.id} e={e} summary={summary} /> : <NotFound />
}
