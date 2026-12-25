import { useMemo } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { abbreviations, domain, getDevice, getLesson, lessonsIn, shortFormsIn, topic, topicHref } from '@/content'
import { experimentHref, getExperiment } from '@/labs/experiments'
import { getVisualization, loadVisualization, visualizationHref, visualizations, visualSubjects, type VisualizationSummary } from '@/visualizations'
import { Guard } from '@/visualizations/engine/Embed'
import { Player } from '@/visualizations/engine/Player'
import type { Visualization } from '@/visualizations/types'
import { usePage } from '@/lib/hooks'
import { Expand } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { Rich, TermLink } from '@/components/ui/Prose'
import { NotFound } from './Fallback'
import c from './common.module.css'
import s from './visualizations.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadVisualization(params.id!)

function Page({ v, summary }: { v: Visualization; summary: VisualizationSummary }) {
  const subject = visualSubjects.find((x) => x.id === summary.subject)!, d = domain(subject.domain as never)
  usePage(summary.title, [{ label: 'Visualizations', to: '/visualizations' }, { label: subject.name, to: `/visualizations#${subject.id}` }, { label: summary.title }], { href: visualizationHref(summary), title: summary.title, type: 'visualization' }, d.stratum)
  const forms = useMemo(() => shortFormsIn(JSON.stringify([v.look, v.together, v.change, v.limits, v.components, v.steps])).filter((f) => abbreviations[f]), [v])
  const experiment = summary.experiment ? getExperiment(summary.experiment) : undefined, device = summary.device ? getDevice(summary.device) : undefined
  const next = visualizations[(visualizations.indexOf(summary) + 1) % visualizations.length]
  return (
    <article data-tone={d.stratum}>
      <header className={`wrap ${s.head}`}><h1>{summary.title}</h1><p className="lead">{summary.question}</p></header>
      <section className={s.area} aria-label="Visualization"><Guard><Player v={v} title={summary.title} /></Guard></section>
      <section className={`wrap ${s.answers}`}>
        <div><h2>What you are looking at</h2><p><Rich text={v.look} /></p></div>
        <div><h2>How the parts work together</h2><p><Rich text={v.together} /></p></div>
        <div><h2>What happens when you change something</h2><ul>{v.change.map((x) => <li key={x}><Rich text={x} /></li>)}</ul></div>
        <div><h2>What it leaves out</h2><p><Rich text={v.limits} /></p></div>
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>What each part does</h2>
        <div className={s.partList}>{v.components.map((x) => <Expand key={x.id} title={x.name}><p>{x.purpose} <Rich text={x.how} /></p><dl>{x.connects && <><dt>Works with</dt><dd><Rich text={x.connects} /></dd></>}{x.fails && <><dt>When it fails</dt><dd><Rich text={x.fails} /></dd></>}{x.security && <><dt>Security</dt><dd><Rich text={x.security} /></dd></>}</dl>{x.term && <p>In the glossary: <TermLink id={x.term} /></p>}</Expand>)}</div>
      </section>
      <section className={`wrap ${s.onward}`}>
        <div><h2>Go on from here</h2><ul>
          {summary.lessons.map((id) => getLesson(id)!).map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}><strong>{l.title}</strong><span>Lesson</span></Go></li>)}
          {experiment && <li><Go to={experimentHref(experiment)}><strong>{experiment.title}</strong><span>Experiment in the lab</span></Go></li>}
          {device && <li><Go to={`/how-things-work/${device.id}`}><strong>{device.name}</strong><span>Device, opened up</span></Go></li>}
          {summary.topics.map(topic).filter((t) => !lessonsIn(t.id).some((l) => summary.lessons.includes(l.id))).map((t) => <li key={t.id}><Go to={topicHref(t)}><strong>{t.name}</strong><span>Topic</span></Go></li>)}
        </ul></div>
        <div>{forms.length > 0 && <Expand title="Short forms used here"><dl className={s.forms}>{forms.map((f) => <div key={f}><dt>{f}</dt><dd>{abbreviations[f]}</dd></div>)}</dl></Expand>}<Go to={visualizationHref(next)} className={s.next}><span>Next visualization</span><strong>{next.title}</strong><em>{next.question}</em></Go></div>
      </section>
      <div className={c.end} />
    </article>
  )
}
export function Component() {
  const v = useLoaderData<typeof loader>(), summary = v && getVisualization(v.id)
  return summary ? <Page key={v.id} v={v} summary={summary} /> : <NotFound />
}
