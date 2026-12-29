import { useState } from 'react'
import { Check } from 'lucide-react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { topic, topicHref } from '@/content'
import { faultHref, faults, loadFault } from '@/networks/faults'
import type { Fault } from '@/networks/types'
import { usePage } from '@/lib/hooks'
import { DiagramView } from '@/components/lesson/DiagramView'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import { NotFound } from '../Fallback'
import { Shell } from '../engineering/frame'
import s from './faults.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadFault(params.id!)

/** One call for help on one desk: tests on the left, what they say in the middle, causes on the right. Nothing is counted or kept. */
function Page({ f }: { f: Fault }) {
  usePage(f.title, [{ label: 'Networks and internet', to: '/networks' }, { label: 'Find the fault', to: '/networks/troubleshoot' }, { label: f.title }], { href: faultHref(f), title: f.title, type: 'engineering' }, 'connection')
  const [done, setDone] = useState<string[]>([]), [shown, setShown] = useState<string>(), [tried, setTried] = useState<number[]>([])
  const test = f.tests.find((t) => t.id === shown), solved = tried.some((i) => f.causes[i].right), next = faults[(faults.findIndex((x) => x.id === f.id) + 1) % faults.length]
  return (
    <article data-tone="connection">
      <header className={s.head}><div className="wrap"><RisingText>{f.title}</RisingText><p className="voice">{f.report}</p></div></header>
      <div className={`wrap ${s.desk}`}>
        <section className={s.tests}>
          <h2>What do you test?</h2>
          <p>Any order. Try to find out with as few as you can.</p>
          <ul>{f.tests.map((t) => <li key={t.id}><button type="button" aria-pressed={t.id === shown} onClick={() => { setShown(t.id); if (!done.includes(t.id)) setDone([...done, t.id]) }}><span>{t.name}</span>{done.includes(t.id) && <><Check size={16} strokeWidth={2} aria-hidden /><span className="sr-only">tested</span></>}</button></li>)}</ul>
        </section>
        <section className={s.middle} aria-label="The network, and the answer to your test">
          <div className={s.drawing}><DiagramView diagram={f.diagram} /></div>
          <div aria-live="polite" className={s.answer}>{test ? <><h3>{test.name}</h3><Shell label={`Answer to: ${test.name}`} command={test.command ? `${test.command}\n` : undefined} output={test.output} /><p><Rich text={test.says} /></p></> : <p>The answer to your test appears here.</p>}</div>
        </section>
        <section className={s.causes}>
          <h2>What is the cause?</h2>
          <p>{done.length ? `${done.length} ${done.length === 1 ? 'test' : 'tests'} so far.` : 'Test something first. Guessing is slower.'}</p>
          <ul>{f.causes.map((x, i) => { const open = tried.includes(i); return <li key={x.text} data-state={open ? (x.right ? 'right' : 'wrong') : undefined}><button type="button" aria-expanded={open} onClick={() => { if (!open) setTried([...tried, i]) }}>{x.text}</button>{open && <p role="status"><strong>{x.right ? 'Yes. ' : 'No. '}</strong><Rich text={x.why} /></p>}</li> })}</ul>
        </section>
      </div>
      {solved && <section className={s.solved}><div className="wrap">
        <div><h2>Repair</h2><p><Rich text={f.repair} /></p></div>
        <div><h2>So that it does not come back</h2><p><Rich text={f.prevent} /></p></div>
        <div><h2>The shortest way</h2><p>You used {done.length} {done.length === 1 ? 'test' : 'tests'}.</p><ol>{f.path.map((x) => <li key={x}><Rich text={x} /></li>)}</ol></div>
        <div className={s.on}><ButtonLink variant="primary" to={faultHref(next)}>Next: {next.title}</ButtonLink>{f.lab && <ButtonLink to={f.lab}>Try it in the lab</ButtonLink>}<ButtonLink variant="quiet" to={topicHref(topic(f.topic))}>{topic(f.topic).name}</ButtonLink><Button variant="quiet" onClick={() => { setDone([]); setShown(undefined); setTried([]) }}>Start again</Button></div>
      </div></section>}
    </article>
  )
}
export function Component() { const f = useLoaderData<typeof loader>(); return f ? <Page key={f.id} f={f} /> : <NotFound /> }
