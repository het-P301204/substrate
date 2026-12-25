import { useState } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { lessonsIn, topic, topicHref } from '@/content'
import { designHref, designs, getDesignSummary, loadDesign, type DesignExercise } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { si } from '@/lib/units'
import { References } from '@/components/lesson/References'
import { Expand } from '@/components/ui/blocks'
import { Button, Slider } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { NotFound } from '../Fallback'
import c from '../common.module.css'
import s from './engineering.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadDesign(params.id!)

/** Units that already carry a prefix are shown as they are. */
const show = (n: number, unit: string) => (/^(mA|µA|mV|nF|µs|kHz|mΩ|mm|oz|K|bits|°C|%)$/.test(unit) ? `${Number(n.toPrecision(3)).toLocaleString('en-GB')}${unit === '%' ? '' : ' '}${unit}` : si(n, unit))

function Page({ x }: { x: DesignExercise }) {
  usePage(x.title, [{ label: 'Hardware engineering', to: '/engineering' }, { label: 'Design exercises', to: '/engineering/design' }, { label: x.title }], { href: designHref(x), title: x.title, type: 'engineering' }, 'matter')
  const start = () => Object.fromEntries(x.inputs.map((i) => [i.key, i.value])), [v, setV] = useState(start), r = x.design(v)
  const t = topic(x.topic), lesson = lessonsIn(t.id)[0], next = designs[(designs.findIndex((d) => d.id === x.id) + 1) % designs.length]
  return (
    <article data-tone="matter">
      <header className={`wrap ${s.head}`}><h1>{x.title}</h1><p className="lead">{x.brief}</p></header>
      <section className="wrap" aria-label="Calculation">
        <div className={s.bench}>
          <div className={s.inputs}>
            {x.inputs.map((i) => { const to = i.log ? Math.log10 : (n: number) => n, back = (n: number) => (i.log ? Number((10 ** n).toPrecision(3)) : n)
              return <Slider key={i.key} label={i.name} min={to(i.min)} max={to(i.max)} step={i.log ? 0.01 : i.step ?? 1} value={to(v[i.key])} show={(n) => show(back(n), i.unit)} onChange={(n) => setV({ ...v, [i.key]: Math.min(i.max, Math.max(i.min, back(n))) })} /> })}
            <div><Button onClick={() => setV(start())}>Back to the example</Button></div>
          </div>
          {r.steps.length > 0 ? <ol className={s.sum}>{r.steps.map((k) => <li key={k.name}><strong>{k.name}</strong><b>{k.result}</b>{k.sum && <code>{k.sum}</code>}<span>{k.why}</span></li>)}</ol> : <p className="muted">There is nothing to calculate with these values.</p>}
          <div className={s.outcome}>
            {r.warnings.length > 0 && <div className={s.warn} role="status"><h2>Look at this</h2>{r.warnings.map((w) => <p key={w}>{w}</p>)}</div>}
            {r.choose.length > 0 && <div><h2>Parts to choose</h2><dl className={s.papers}>{r.choose.map(([part, value, why]) => <div key={part}><dt>{part}: {value}</dt><dd>{why}</dd></div>)}</dl></div>}
            {r.expect.length > 0 && <div><h2>What to expect</h2><ul className={s.list}>{r.expect.map((e) => <li key={e}>{e}</li>)}</ul></div>}
          </div>
        </div>
      </section>
      <section className={`wrap ${c.section}`}>
        <div className={s.pair}>
          <div><h2>What is assumed</h2><ul className={s.list}>{x.assumptions.map((a) => <li key={a}>{a}</li>)}</ul></div>
          <div><h2>What it leaves out</h2><p>{x.limits}</p></div>
          <div><h2>Try this</h2><ul className={s.list}>{x.tryThis.map((a) => <li key={a}>{a}</li>)}</ul></div>
          <div><h2>Go on from here</h2><ul className={`${s.rows} ${s.single}`}>{x.see.map((l) => <li key={l.to}><Go to={l.to}><strong>{l.label}</strong></Go></li>)}{!x.see.some((l) => l.to === `/learn/${lesson?.id}`) && <li><Go to={lesson ? `/learn/${lesson.id}` : topicHref(t)}><strong>{lesson?.title ?? t.name}</strong><span>{lesson ? 'Lesson' : 'Topic'}</span></Go></li>}<li><Go to={designHref(next)}><strong>{next.title}</strong><span>Next exercise</span></Go></li></ul></div>
        </div>
        <div style={{ maxWidth: 820, marginTop: 'var(--s6)' }}><Expand title="Sources"><References list={x.references} /></Expand></div>
      </section>
      <div className={c.end} />
    </article>
  )
}
export function Component() { const x = useLoaderData<typeof loader>(); return x && getDesignSummary(x.id) ? <Page key={x.id} x={x} /> : <NotFound /> }
