import { useMemo } from 'react'
import { ArrowRight } from 'lucide-react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, domain, getDevice, getLesson, lessonsIn, shortFormsIn, topic, topicHref, type DomainId } from '@/content'
import { experimentHref, getExperiment } from '@/labs/experiments'
import { getVisualization, loadVisualization, visualizationHref, visualizations, visualSubjects, type VisualizationSummary } from '@/visualizations'
import { Guard } from '@/visualizations/engine/Guard'
import { Player } from '@/visualizations/engine/Player'
import type { Visualization } from '@/visualizations/types'
import { usePage } from '@/lib/hooks'
import { Expand } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { Rich, TermLink } from '@/components/ui/Prose'
import { BenchHead } from './lab/BenchHead'
import { NotFound } from './Fallback'
import s from './visualizations/visualization.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadVisualization(params.id!)
const toneOf = (v: VisualizationSummary) => domain(visualSubjects.find((x) => x.id === v.subject)!.domain as DomainId).stratum

function Page({ v, summary }: { v: Visualization; summary: VisualizationSummary }) {
  const subject = visualSubjects.find((x) => x.id === summary.subject)!, tone = toneOf(summary)
  usePage(summary.title, [{ label: 'Visualizations', to: '/visualizations' }, { label: subject.name, to: `/visualizations#${subject.id}` }, { label: summary.title }], { href: visualizationHref(summary), title: summary.title, type: 'visualization' }, tone)
  const forms = useMemo(() => shortFormsIn(JSON.stringify([v.look, v.together, v.change, v.limits, v.components, v.steps])).filter((f) => abbreviations[f]), [v])
  const experiment = summary.experiment ? getExperiment(summary.experiment) : undefined, device = summary.device ? getDevice(summary.device) : undefined
  const next = visualizations[(visualizations.indexOf(summary) + 1) % visualizations.length]
  return (
    <article data-tone={tone}>
      <section className={s.area} aria-label="Visualization">
        <div className={s.top}><BenchHead title={summary.title} question={summary.question} /></div>
        <h2 className="sr-only">The drawing</h2>
        <Guard><Player v={v} title={summary.title} /></Guard>
      </section>
      <div className={`wrap ${s.below}`}>
        <section className={s.answers}>
          <div><h2>What you are looking at</h2><p><Rich text={v.look} /></p></div>
          <div><h2>How the parts work together</h2><p><Rich text={v.together} /></p></div>
          <div className={s.change}><h2>What happens when you change something</h2><ul>{v.change.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></div>
          <div className={s.limits}><h2>What it leaves out</h2><p><Rich text={v.limits} /></p></div>
        </section>
        <aside className={s.onward}><h2>Go on from here</h2><ul>
          {summary.lessons.map((id) => getLesson(id)!).map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}><strong>{l.title}</strong><span>Lesson</span></Go></li>)}
          {experiment && <li><Go to={experimentHref(experiment)}><strong>{experiment.title}</strong><span>Experiment in the lab</span></Go></li>}
          {device && <li><Go to={`/how-things-work/${device.id}`}><strong>{device.name}</strong><span>Device, opened up</span></Go></li>}
          {summary.topics.map(topic).filter((t) => !lessonsIn(t.id).some((l) => summary.lessons.includes(l.id))).map((t) => <li key={t.id}><Go to={topicHref(t)}><strong>{t.name}</strong><span>Topic</span></Go></li>)}
        </ul></aside>
        <section className={s.parts}>
          <h2>What each part does</h2>
          <div>{v.components.map((x) => <Expand key={x.id} title={x.name}><p>{x.purpose} <Rich text={x.how} /></p><dl>{x.connects && <><dt>Works with</dt><dd><Rich text={x.connects} /></dd></>}{x.fails && <><dt>When it fails</dt><dd><Rich text={x.fails} /></dd></>}{x.security && <><dt>Security</dt><dd><Rich text={x.security} /></dd></>}</dl>{x.term && <p>In the glossary: <TermLink id={x.term} /></p>}</Expand>)}</div>
          {forms.length > 0 && <div className={s.short}><Expand title="Short forms used here"><dl className={s.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand></div>}
        </section>
      </div>
      <Go to={visualizationHref(next)} className={s.next} data-tone={toneOf(next)}><span className="wrap"><small>Next visualization</small><strong>{next.title}</strong><em className="voice">{next.question}</em><ArrowRight size={30} strokeWidth={1.4} aria-hidden /></span></Go>
    </article>
  )
}
export function Component() {
  const v = useLoaderData<typeof loader>(), summary = v && getVisualization(v.id)
  return summary ? <Page key={v.id} v={v} summary={summary} /> : <NotFound />
}
