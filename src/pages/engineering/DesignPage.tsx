import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { lessonsIn, topic, topicHref } from '@/content'
import { designHref, designs, getDesignSummary, loadDesign, type DesignExercise } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { NotFound } from '../Fallback'
import { Bench } from './Bench'
import { IndexHead } from './frame'
import s from './designs.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadDesign(params.id!)

function Page({ x }: { x: DesignExercise }) {
  usePage(x.title, [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Design exercises', to: '/engineering/design' }, { label: x.title }], { href: designHref(x), title: x.title, type: 'engineering' }, 'matter')
  const t = topic(x.topic), lesson = lessonsIn(t.id)[0], next = designs[(designs.findIndex((d) => d.id === x.id) + 1) % designs.length]
  return (
    <article data-tone="matter">
      <IndexHead title={x.title}><p>{x.brief}</p></IndexHead>
      <section className="wrap" aria-label="Calculation"><Bench x={x} /></section>
      <section className={`wrap ${s.notes}`}>
        <div><h2>Try this</h2><ul>{x.tryThis.map((a) => <li key={a}>{a}</li>)}</ul></div>
        <div><h2>What is assumed</h2><ul>{x.assumptions.map((a) => <li key={a}>{a}</li>)}</ul></div>
        <div><h2>What it leaves out</h2><p>{x.limits}</p></div>
      </section>
      <section className={`wrap ${s.on}`}>
        <h2>Go on from here</h2>
        <ul>{x.see.map((l) => <li key={l.to}><Go to={l.to}><strong>{l.label}</strong></Go></li>)}{!x.see.some((l) => l.to === `/learn/${lesson?.id}`) && <li><Go to={lesson ? `/learn/${lesson.id}` : topicHref(t)}><strong>{lesson?.title ?? t.name}</strong><span>{lesson ? 'Lesson' : 'Topic'}</span></Go></li>}<li><Go to={designHref(next)}><strong>{next.title}</strong><span>Next exercise</span></Go></li></ul>
        <Expand title="Sources"><References list={x.references} /></Expand>
      </section>
    </article>
  )
}
export function Component() { const x = useLoaderData<typeof loader>(); return x && getDesignSummary(x.id) ? <Page key={x.id} x={x} /> : <NotFound /> }
