import { useState } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { topic, topicHref } from '@/content'
import { faultHref, faults, loadFault } from '@/networks/faults'
import type { Fault } from '@/networks/types'
import { usePage } from '@/lib/hooks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'
import n from './networks.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadFault(params.id!)

/** One call for help: tests in any order, then one cause. Nothing is counted or kept. */
function Page({ f }: { f: Fault }) {
  usePage(f.title, [{ label: 'Networks and internet', to: '/networks' }, { label: 'Find the fault', to: '/networks/troubleshoot' }, { label: f.title }], { href: faultHref(f), title: f.title, type: 'engineering' }, 'connection')
  const [done, setDone] = useState<string[]>([]), [shown, setShown] = useState<string>(), [tried, setTried] = useState<number[]>([])
  const test = f.tests.find((t) => t.id === shown), solved = tried.some((i) => f.causes[i].right), next = faults[(faults.findIndex((x) => x.id === f.id) + 1) % faults.length]
  return (
    <article data-tone="connection">
      <header className={`wrap ${c.head}`}><h1>{f.title}</h1><p className="lead">{f.report}</p></header>
      <section className={`wrap ${n.case}`}>
        <div className={n.stack}>
          <div className={n.drawing}><DiagramView diagram={f.diagram} /></div>
          <div aria-live="polite">{test ? <div className={n.result}><h2 style={{ fontSize: '1.4rem' }}>{test.name}</h2><pre tabIndex={0}>{test.command && <><b>{test.command}</b>{'\n\n'}</>}{test.output}</pre><p><Rich text={test.says} /></p></div> : <p className="muted">The answer to your test appears here.</p>}</div>
        </div>
        <div className={n.tests}>
          <h2 style={{ fontSize: '1.4rem' }}>What do you test?</h2>
          <p className="muted" style={{ marginBottom: 'var(--s2)' }}>Any order. Try to find out with as few as you can.</p>
          {f.tests.map((t) => <button key={t.id} type="button" aria-pressed={t.id === shown} onClick={() => { setShown(t.id); if (!done.includes(t.id)) setDone([...done, t.id]) }}><span>{t.name}</span><small>{done.includes(t.id) ? 'tested' : ''}</small></button>)}
        </div>
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>What is the cause?</h2>
        {!done.length && <p className="muted" style={{ marginBottom: 'var(--s4)' }}>Test something first. Guessing is slower.</p>}
        <ul className={n.causes}>{f.causes.map((x, i) => { const open = tried.includes(i); return <li key={x.text} data-state={open ? (x.right ? 'right' : 'wrong') : undefined}><button type="button" aria-expanded={open} onClick={() => { if (!open) setTried([...tried, i]) }}>{x.text}</button>{open && <p role="status"><strong>{x.right ? 'Yes. ' : 'No. '}</strong><Rich text={x.why} /></p>}</li> })}</ul>
      </section>
      {solved && <section className={`wrap ${c.section}`}>
        <div className={s.pair}>
          <div><h2>Repair</h2><p><Rich text={f.repair} /></p><h2 style={{ marginTop: 'var(--s5)' }}>So that it does not come back</h2><p><Rich text={f.prevent} /></p></div>
          <div><h2>The shortest way</h2><p className="muted" style={{ marginBottom: 'var(--s3)' }}>You used {done.length} {done.length === 1 ? 'test' : 'tests'}.</p><ol className={n.how}>{f.path.map((x) => <li key={x}><span><Rich text={x} /></span></li>)}</ol></div>
        </div>
        <div className={c.buttons} style={{ marginTop: 'var(--s6)' }}><ButtonLink variant="primary" to={faultHref(next)}>Next: {next.title}</ButtonLink>{f.lab && <ButtonLink to={f.lab}>Try it in the lab</ButtonLink>}<ButtonLink variant="quiet" to={topicHref(topic(f.topic))}>{topic(f.topic).name}</ButtonLink><Button variant="quiet" onClick={() => { setDone([]); setShown(undefined); setTried([]) }}>Start again</Button></div>
      </section>}
      <div className={c.end} />
    </article>
  )
}
export function Component() { const f = useLoaderData<typeof loader>(); return f ? <Page key={f.id} f={f} /> : <NotFound /> }
