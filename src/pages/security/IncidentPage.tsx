import { useState } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { topic, topicHref } from '@/content'
import { incidentHref, incidents, type Decision, type Incident } from '@/security'
import { loadIncident } from '@/security/incidents'
import { useSecurity } from '@/security/store'
import { usePage } from '@/lib/hooks'
import { References } from '@/components/lesson/References'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { NotFound } from '../Fallback'
import c from '../common.module.css'
import s from '../engineering/engineering.module.css'
import x from './security.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadIncident(params.id!)
const phases: Record<Decision['phase'], string> = { triage: 'Is it real, and how far does it go?', containment: 'Stop it', eradication: 'Remove it', recovery: 'Back to work', lessons: 'Afterwards' }
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const day = (m: number) => (m >= 1440 ? `day ${Math.floor(m / 1440) + 1}, ` : '')

function Page({ i }: { i: Incident }) {
  usePage(i.title, [{ label: 'Security', to: '/security' }, { label: 'Watch room', to: '/security/soc' }, { label: i.title }], { href: incidentHref(i), title: i.title, type: 'engineering' }, 'connection')
  const kept = useSecurity((z) => z.watch[i.id]), decide = useSecurity((z) => z.decide), chosen = kept ?? []
  const [marks, setMarks] = useState<string[]>([]), [shown, setShown] = useState(chosen.length > 0), [source, setSource] = useState('all')
  const sources = [...new Set(i.events.map((e) => e.source))], next = incidents[(incidents.findIndex((y) => y.id === i.id) + 1) % incidents.length]
  const first = i.decisions.findIndex((_, n) => chosen[n] === undefined || chosen[n] < 0), finished = first < 0
  const missed = i.events.filter((e) => e.matters && !marks.includes(e.id)).length, extra = i.events.filter((e) => !e.matters && marks.includes(e.id)).length
  const choose = (n: number, a: number) => { const all = i.decisions.map((_, k) => chosen[k] ?? -1); all[n] = a; decide(i.id, all.slice(0, Math.max(n, chosen.length - 1) + 1)) }
  const notes = () => [`# ${i.title}`, `Alarm: ${i.alert} (${i.severity})`, '## What belongs to it', ...i.events.filter((e) => e.matters).map((e) => `- ${day(i.start + e.at)}${clock(i.start + e.at)} ${e.host}, ${e.source}: ${e.text}`), '## What was decided', ...i.decisions.map((d) => `- ${phases[d.phase]} ${d.question}\n  ${d.answers.find((a) => a.right)!.text}`), '## What happened', i.story, '## So that it does not happen again', ...i.prevent.map((t) => `- ${t}`), '## So that it is noticed sooner', ...i.detect.map((t) => `- ${t}`), '', 'An invented incident at an invented company.'].join('\n')
  const copy = async () => { try { await navigator.clipboard.writeText(notes()); toast('Copied the report') } catch { toast('The browser does not allow copying here.') } }
  return (
    <article data-tone="connection">
      <header className={`wrap ${c.head}`}><p className="muted"><span className={x.severity} data-severity={i.severity}>{i.severity}</span> {i.alert}</p><h1>{i.title}</h1><p className="lead">{i.summary}</p></header>
      <section className="wrap">
        <h2 className={c.sectionTitle}>What the logs say</h2>
        <p className="muted" style={{ maxWidth: '68ch', marginBottom: 'var(--s4)' }}>{shown ? 'With a word on each line. Whatever is marked belongs to the incident.' : 'Some of these lines belong to the incident, others only to an ordinary day. Mark those that belong together. Then compare.'}</p>
        <label className={x.choose}>Source<select value={source} onChange={(e) => setSource(e.target.value)}><option value="all">All</option>{sources.map((y) => <option key={y} value={y}>{y}</option>)}</select></label>
        <ol className={x.events}>{i.events.filter((e) => source === 'all' || e.source === source).map((e) => { const on = shown ? e.matters : marks.includes(e.id), t = i.start + e.at; return (
          <li key={e.id} data-on={on} data-missed={shown && marks.length > 0 && e.matters !== marks.includes(e.id)}>
            <button type="button" disabled={shown} aria-pressed={on} onClick={() => setMarks(marks.includes(e.id) ? marks.filter((m) => m !== e.id) : [...marks, e.id])}>
              <time>{day(t)}{clock(t)}</time><span><strong>{e.text}</strong><small>{e.source}, {e.host}{e.user && `, ${e.user}`}</small></span><em>{shown ? (e.matters ? 'belongs to it' : 'ordinary') : on ? 'marked' : ''}</em>
            </button>
            {shown && <p><Rich text={e.why} /></p>}
          </li>) })}</ol>
        <div className={c.buttons} style={{ marginTop: 'var(--s4)' }}>{!shown ? <Button variant="primary" onClick={() => setShown(true)}>{marks.length ? 'Compare my marks' : 'Show me which ones'}</Button> : <Button variant="quiet" onClick={() => { setShown(false); setMarks([]); decide(i.id, []) }}>Start again</Button>}</div>
        {shown && marks.length > 0 && <p role="status" className={x.verdict} data-ok={!missed && !extra}>{!missed && !extra ? 'You found every line, and nothing besides.' : `${missed ? `${missed} ${missed === 1 ? 'line' : 'lines'} missing` : 'Nothing is missing'}, ${extra ? `${extra} marked that only looked suspicious` : 'and nothing superfluous'}. The reasons stand below the lines.`}</p>}
      </section>
      {shown && <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>What do you do?</h2>
        <ol className={x.decisions}>{i.decisions.map((d, n) => { if (first >= 0 && n > first) return null; const a = chosen[n], open = a === undefined || a < 0; return (
          <li key={d.question}><h3>{phases[d.phase]}</h3><p>{d.question}</p>
            <ul>{d.answers.map((y, k) => <li key={y.text} data-state={open ? undefined : y.right ? 'right' : k === a ? 'wrong' : undefined}><button type="button" aria-pressed={a === k} disabled={!open} onClick={() => choose(n, k)}>{y.text}</button>{!open && (k === a || y.right) && <p><strong>{y.right ? (k === a ? 'Yes. ' : 'Better: ') : 'Not yet. '}</strong><Rich text={y.why} /></p>}</li>)}</ul>
          </li>) })}</ol>
      </section>}
      {shown && finished && <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>What had happened</h2><p style={{ maxWidth: '72ch' }}><Rich text={i.story} /></p>
        {i.techniques.length > 0 && <p className="muted small" style={{ marginTop: 'var(--s3)', maxWidth: '72ch' }}>In the words of MITRE ATT&amp;CK: {i.techniques.map((t, k) => <span key={t.id}>{k > 0 && ', '}<a className="link" href={`https://attack.mitre.org/techniques/${t.id.replace('.', '/')}/`} target="_blank" rel="noreferrer">{t.name} ({t.id})</a></span>)}.</p>}
        <div className={s.pair} style={{ marginTop: 'var(--s6)' }}><div><h2>So that it does not happen again</h2><ul className={x.dots}>{i.prevent.map((t) => <li key={t}><Rich text={t} /></li>)}</ul></div><div><h2>So that it is noticed sooner</h2><ul className={x.dots}>{i.detect.map((t) => <li key={t}><Rich text={t} /></li>)}</ul></div></div>
        <div className={c.buttons} style={{ marginTop: 'var(--s6)' }}><ButtonLink variant="primary" to={incidentHref(next)}>Next: {next.title}</ButtonLink><Button onClick={() => void copy()}>Copy as a report</Button><ButtonLink variant="quiet" to={topicHref(topic(i.topic))}>{topic(i.topic).name}</ButtonLink></div>
        <div style={{ marginTop: 'var(--s6)' }}><References list={i.references} /></div>
      </section>}
      <div className={c.end} />
    </article>
  )
}
export function Component() { const i = useLoaderData<typeof loader>(); return i ? <Page key={i.id} i={i} /> : <NotFound /> }
