import { useState } from 'react'
import { useLoaderData, type LoaderFunctionArgs } from 'react-router'
import { topic, topicHref } from '@/content'
import { incidentHref, incidents, type Decision, type Incident } from '@/security'
import { loadIncident } from '@/security/incidents'
import { useSecurity } from '@/security/store'
import { usePage } from '@/lib/hooks'
import { References } from '@/components/lesson/References'
import { Expand, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Rich } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import { NotFound } from '../Fallback'
import { clock, SeverityMark } from './parts'
import s from './incident.module.css'

export const loader = ({ params }: LoaderFunctionArgs) => loadIncident(params.id!)
const phases: Record<Decision['phase'], string> = { triage: 'Is it real, and how far does it go?', containment: 'Stop it', eradication: 'Remove it', recovery: 'Back to work', lessons: 'Afterwards' }
const day = (m: number) => (m >= 1440 ? `day ${Math.floor(m / 1440) + 1}, ` : '')
const notes = (i: Incident) => [`# ${i.title}`, `Alarm: ${i.alert} (${i.severity})`, '## What belongs to it', ...i.events.filter((e) => e.matters).map((e) => `- ${day(i.start + e.at)}${clock(i.start + e.at)} ${e.host}, ${e.source}: ${e.text}`), '## What was decided', ...i.decisions.map((d) => `- ${phases[d.phase]} ${d.question}\n  ${d.answers.find((a) => a.right)!.text}`), '## What happened', i.story, '## So that it does not happen again', ...i.prevent.map((t) => `- ${t}`), '## So that it is noticed sooner', ...i.detect.map((t) => `- ${t}`), '', 'An invented incident at an invented company.'].join('\n')

/** The evidence on the left, and what one makes of it on the right. */
function Page({ i }: { i: Incident }) {
  usePage(i.title, [{ label: 'Security', to: '/security' }, { label: 'Watch room', to: '/security/soc' }, { label: i.title }], { href: incidentHref(i), title: i.title, type: 'engineering' }, 'connection')
  const chosen = useSecurity((z) => z.watch[i.id]) ?? [], decide = useSecurity((z) => z.decide)
  const [marks, setMarks] = useState<string[]>([]), [shown, setShown] = useState(chosen.length > 0), [source, setSource] = useState('all')
  const sources = [...new Set(i.events.map((e) => e.source))], next = incidents[(incidents.findIndex((y) => y.id === i.id) + 1) % incidents.length]
  const first = i.decisions.findIndex((_, n) => chosen[n] === undefined || chosen[n] < 0), finished = first < 0
  const missed = i.events.filter((e) => e.matters && !marks.includes(e.id)).length, extra = i.events.filter((e) => !e.matters && marks.includes(e.id)).length
  const choose = (n: number, a: number) => { const all = i.decisions.map((_, k) => chosen[k] ?? -1); all[n] = a; decide(i.id, all.slice(0, Math.max(n, chosen.length - 1) + 1)) }
  const copy = async () => { try { await navigator.clipboard.writeText(notes(i)); toast('Copied the report') } catch { toast('The browser does not allow copying here.') } }
  return (
    <article data-tone="connection">
      <header className={s.head}><div className="wrap"><div><p><SeverityMark is={i.severity} />{i.alert}</p><RisingText>{i.title}</RisingText></div><p>{i.summary}</p></div></header>
      <div className={`wrap ${s.desk}`}>
        <section className={s.evidence} aria-labelledby="logs">
          <header><h2 id="logs">What the logs say</h2><label>Source<select value={source} onChange={(e) => setSource(e.target.value)}><option value="all">All</option>{sources.map((y) => <option key={y} value={y}>{y}</option>)}</select></label></header>
          {!shown && <p className={s.hint}>Mark the lines that belong together, and compare below.</p>}
          <ol>{i.events.filter((e) => source === 'all' || e.source === source).map((e) => { const on = shown ? e.matters : marks.includes(e.id), t = i.start + e.at; return (
            <li key={e.id} data-on={on} data-missed={shown && marks.length > 0 && e.matters !== marks.includes(e.id)}>
              <button type="button" disabled={shown} aria-pressed={on} onClick={() => setMarks(marks.includes(e.id) ? marks.filter((m) => m !== e.id) : [...marks, e.id])}>
                <time>{day(t)}{clock(t)}</time><span><strong>{e.text}</strong><small>{e.source}, {e.host}{e.user && `, ${e.user}`}</small></span><em>{shown ? (e.matters ? 'belongs to it' : 'ordinary') : on ? 'marked' : ''}</em>
              </button>
              {shown && <p><Rich text={e.why} /></p>}
            </li>) })}</ol>
        </section>
        <div className={s.hand}>
          <section className={s.marks} aria-labelledby="marks">
            <h2 id="marks">{shown ? 'The evidence, compared' : 'Which lines belong together?'}</h2>
            <p>{shown ? 'With a word on each line. Whatever is marked belongs to the incident.' : 'Some of these lines belong to the incident, others only to an ordinary day. Mark those that belong together. Then compare.'}</p>
            {shown && marks.length > 0 && <p role="status" className={s.verdict} data-ok={!missed && !extra}>{!missed && !extra ? 'You found every line, and nothing besides.' : `${missed ? `${missed} ${missed === 1 ? 'line' : 'lines'} missing` : 'Nothing is missing'}, ${extra ? `${extra} marked that only looked suspicious` : 'and nothing superfluous'}. The reasons stand below the lines.`}</p>}
            <div>{!shown ? <><Button variant="primary" onClick={() => setShown(true)}>{marks.length ? 'Compare my marks' : 'Show me which ones'}</Button>{marks.length > 0 && <small>{marks.length} marked</small>}</> : <Button variant="quiet" onClick={() => { setShown(false); setMarks([]); decide(i.id, []) }}>Start again</Button>}</div>
          </section>
          <section className={s.decisions} aria-labelledby="decisions" data-waiting={!shown}>
            <h2 id="decisions">What do you do?</h2>
            {!shown ? <p>{i.decisions.length} decisions follow, one after the other, as soon as you have read the evidence.</p> : <ol>{i.decisions.map((d, n) => { if (first >= 0 && n > first) return null; const a = chosen[n], open = a === undefined || a < 0; return (
              <li key={d.question} data-open={open}><h3>{phases[d.phase]}</h3><p>{d.question}</p>
                <ul>{d.answers.map((y, k) => <li key={y.text} data-state={open ? undefined : y.right ? 'right' : k === a ? 'wrong' : undefined}><button type="button" aria-pressed={a === k} disabled={!open} onClick={() => choose(n, k)}>{y.text}</button>{!open && (k === a || y.right) && <p><strong>{y.right ? (k === a ? 'Yes. ' : 'Better: ') : 'Not yet. '}</strong><Rich text={y.why} /></p>}</li>)}</ul>
              </li>) })}</ol>}
            {shown && !finished && <p className="data">Decision {first + 1} of {i.decisions.length}</p>}
          </section>
        </div>
      </div>
      {shown && finished && <section className={s.after} aria-labelledby="after"><div className="wrap">
        <div><h2 id="after">What had happened</h2><p><Rich text={i.story} /></p>
          {i.techniques.length > 0 && <p className={s.mitre}>In the words of MITRE ATT&amp;CK: {i.techniques.map((t, k) => <span key={t.id}>{k > 0 && ', '}<a className="link" href={`https://attack.mitre.org/techniques/${t.id.replace('.', '/')}/`} target="_blank" rel="noreferrer">{t.name} ({t.id})</a></span>)}.</p>}</div>
        <div><h2>So that it does not happen again</h2><ul>{i.prevent.map((t) => <li key={t}><Rich text={t} /></li>)}</ul></div>
        <div><h2>So that it is noticed sooner</h2><ul>{i.detect.map((t) => <li key={t}><Rich text={t} /></li>)}</ul></div>
        <div className={s.on}><ButtonLink variant="primary" to={incidentHref(next)}>Next: {next.title}</ButtonLink><Button onClick={() => void copy()}>Copy as a report</Button><ButtonLink variant="quiet" to={topicHref(topic(i.topic))}>{topic(i.topic).name}</ButtonLink></div>
        <div className={s.on}><Expand title="Sources"><References list={i.references} /></Expand></div>
      </div></section>}
    </article>
  )
}
export function Component() { const i = useLoaderData<typeof loader>(); return i ? <Page key={i.id} i={i} /> : <NotFound /> }
