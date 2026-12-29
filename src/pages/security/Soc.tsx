import { useEffect, useState } from 'react'
import { incidentHref, incidents, type Incident, type Severity } from '@/security'
import { loadIncident } from '@/security/incidents'
import { useSecurity } from '@/security/store'
import { usePage } from '@/lib/hooks'
import { Stage } from '@/components/stage/kit'
import { Loading } from '@/components/ui/blocks'
import { ButtonLink, Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import SplitFlapText from '@/reactbits/SplitFlapText/SplitFlapText'
import { clock, severities, SeverityMark } from './parts'
import s from './soc.module.css'

/** The figures turn into place once, like the board of a station. They are counted from the events on this page. */
const Figure = ({ name, value }: { name: string; value: number }) => <div><dt>{name}</dt><dd><SplitFlapText text={String(value)} charset="numeric" loop={false} align="right" padTo={3} tileColor="var(--raised)" textColor="var(--text)" fontSize="clamp(1.7rem, 1.1rem + 1.7vw, 2.7rem)" gap={3} tileRadius={5} glare={0} depth={0.3} flipDuration={0.09} flipsPerChar={3} /></dd></div>

const X = (m: number) => ((m % 1440) / 1440) * 100
/** One day from midnight to midnight. Every mark is the first event of an incident. It lights with its line in the list, where the link is. */
const Day = ({ all, at, onAt }: { all: Incident[]; at?: string; onAt: (id?: string) => void }) => { const order = [...all].sort((a, b) => a.start - b.start); return (
  <section className={s.day} aria-labelledby="day-name">
    <h2 id="day-name">When it begins</h2><p>First event of each incident, on a clock of 24 hours.</p>
    <div role="img" aria-label={`First events at ${order.map((i) => `${clock(i.start)} ${i.title}`).join(', ')}.`}>
      <div>{order.map((i) => <i key={i.id} style={{ left: `${X(i.start)}%` }} data-severity={i.severity} data-at={at === i.id} title={`${clock(i.start)} ${i.title}`} onPointerEnter={() => onAt(i.id)} onPointerLeave={() => onAt()} />)}</div>
      <p>{[0, 6, 12, 18, 24].map((h) => <span key={h}>{h}:00</span>)}</p>
    </div>
  </section>
) }

/** All nine incidents together, as if they were on one screen. */
export function Component() {
  usePage('Watch room', [{ label: 'Security', to: '/security' }, { label: 'Watch room' }], { href: '/security/soc', title: 'Watch room', type: 'engineering' }, 'connection')
  const [all, setAll] = useState<Incident[]>(), watch = useSecurity((x) => x.watch), [show, setShow] = useState<'all' | Severity>('all'), [at, setAt] = useState<string>()
  useEffect(() => { let on = true; void Promise.all(incidents.map((i) => loadIncident(i.id))).then((l) => { if (on) setAll(l.filter((i) => !!i)) }); return () => { on = false } }, [])
  const events = all?.flatMap((i) => i.events) ?? [], sources = Object.entries(events.reduce<Record<string, number>>((n, e) => ({ ...n, [e.source]: (n[e.source] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]), top = sources.slice(0, 8), rest = sources.slice(8).reduce((n, [, k]) => n + k, 0)
  const state = (i: Incident) => { const a = watch[i.id] ?? []; return a.length >= i.decisions.length && a.every((y) => y >= 0) ? 'closed' : a.length ? 'in work' : 'new' }
  const list = [...(all ?? [])].sort((a, b) => severities.indexOf(a.severity) - severities.indexOf(b.severity) || a.start - b.start).filter((i) => show === 'all' || i.severity === show)
  return (
    <div data-tone="connection">
      <Stage ground="radar" a="cyan" b="violet" className={s.top}>
        <div>
          <RisingText>The watch room</RisingText>
          <p>Northwind Bakery has forty people, two shops and an oven that is online. It exists only here. Nine alarms are waiting. Choose one, read what happened, and decide.</p>
          <div className={s.buttons}><ButtonLink to="/learn/security-operations">How a watch room works</ButtonLink><ButtonLink variant="quiet" to="/lab/defence/siem-alert">Practise on one alarm first</ButtonLink></div>
        </div>
        {all && <dl className={s.figures}><Figure name="Alarms" value={all.length} /><Figure name="Still open" value={all.filter((i) => state(i) !== 'closed').length} /><Figure name="Events behind them" value={events.length} /><Figure name="Part of an attack" value={events.filter((e) => e.matters).length} /></dl>}
      </Stage>
      {!all ? <Loading label="Collecting the logs" /> : (
        <div className={`wrap ${s.board}`}>
          <section className={s.queue} aria-labelledby="alarms">
            <header><h2 id="alarms">Alarms</h2><Segmented label="Show" value={show} onChange={setShow} options={[{ value: 'all', label: 'All' }, ...severities.filter((o) => all.some((i) => i.severity === o)).map((o) => ({ value: o, label: o }))]} /></header>
            <ul>{list.map((i) => <li key={i.id} data-severity={i.severity} data-at={at === i.id} onPointerEnter={() => setAt(i.id)} onPointerLeave={() => setAt(undefined)}><Go to={incidentHref(i)}><SeverityMark is={i.severity} /><time className="data">{clock(i.start)}</time><span><strong>{i.alert}</strong><small>{i.title}</small></span><em data-state={state(i)}>{state(i)}</em></Go></li>)}</ul>
          </section>
          <div className={s.aside}>
            <Day all={all} at={at} onAt={setAt} />
            <section aria-labelledby="sources">
              <h2 id="sources">Where the events come from</h2><p>Number of events in all nine incidents, by source.</p>
              <ul className={s.bars}>{top.map(([name, k]) => <li key={name}><span>{name}</span><i style={{ width: `${(k / top[0][1]) * 100}%` }} /><b>{k}</b></li>)}</ul>
              {rest > 0 && <p>And {rest} more from {sources.length - 8} other sources.</p>}
            </section>
          </div>
          <p className={s.note}>A real watch room sees thousands of alarms, and most of them are false. Here every incident is real, and the ordinary events beside it are the noise. Severity is what the rule says, before anybody has looked.</p>
        </div>
      )}
    </div>
  )
}
