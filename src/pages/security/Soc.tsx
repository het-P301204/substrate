import { useEffect, useState } from 'react'
import { incidentHref, incidents, type Incident, type Severity } from '@/security'
import { loadIncident } from '@/security/incidents'
import { useSecurity } from '@/security/store'
import { usePage } from '@/lib/hooks'
import { Loading } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import c from '../common.module.css'
import x from './security.module.css'

const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const order: Severity[] = ['critical', 'high', 'medium', 'low']
const signs: Record<Severity, string> = { critical: '◆', high: '▲', medium: '●', low: '○' }

/** All nine incidents together, as if they were on one screen. Everything is counted from their events. */
export function Component() {
  usePage('Watch room', [{ label: 'Security', to: '/security' }, { label: 'Watch room' }], { href: '/security/soc', title: 'Watch room', type: 'engineering' }, 'connection')
  const [all, setAll] = useState<Incident[]>(), watch = useSecurity((s) => s.watch), [show, setShow] = useState<'all' | Severity>('all')
  useEffect(() => { let on = true; void Promise.all(incidents.map((i) => loadIncident(i.id))).then((l) => { if (on) setAll(l.filter((i) => !!i)) }); return () => { on = false } }, [])
  const events = all?.flatMap((i) => i.events) ?? [], sources = Object.entries(events.reduce<Record<string, number>>((n, e) => ({ ...n, [e.source]: (n[e.source] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]), top = sources.slice(0, 8), rest = sources.slice(8).reduce((n, [, k]) => n + k, 0)
  const state = (i: Incident) => { const a = watch[i.id] ?? []; return a.length >= i.decisions.length && a.every((y) => y >= 0) ? 'closed' : a.length ? 'in work' : 'new' }
  const list = [...(all ?? [])].sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity) || a.start - b.start).filter((i) => show === 'all' || i.severity === show)
  return (
    <div data-tone="connection">
      <header className={`wrap ${c.head}`}>
        <RisingText>The watch room</RisingText>
        <p className="lead">Northwind Bakery has forty people, two shops and an oven that is online. It exists only here. Nine alarms are waiting. Choose one, read what happened, and decide.</p>
        <div className={c.buttons}><ButtonLink to="/learn/security-operations">How a watch room works</ButtonLink><ButtonLink variant="quiet" to="/lab/defence/siem-alert">Practise on one alarm first</ButtonLink></div>
      </header>
      {!all ? <Loading label="Collecting the logs" /> : <>
        <section className="wrap" aria-label="Overview">
          <dl className={x.tiles}>
            <div><dt>Alarms</dt><dd>{all.length}</dd></div><div><dt>Still open</dt><dd>{all.filter((i) => state(i) !== 'closed').length}</dd></div><div><dt>Events behind them</dt><dd>{events.length}</dd></div><div><dt>Of these, part of an attack</dt><dd>{events.filter((e) => e.matters).length}</dd></div>
          </dl>
        </section>
        <section className={`wrap ${c.section}`}>
          <div className={x.board}>
            <div>
              <h2>Alarms</h2>
              <label className={x.choose}>Show<select value={show} onChange={(e) => setShow(e.target.value as Severity)}><option value="all">All</option>{order.filter((o) => all.some((i) => i.severity === o)).map((o) => <option key={o} value={o}>{o}</option>)}</select></label>
              <ul className={x.queue}>{list.map((i) => <li key={i.id}><Go to={incidentHref(i)}><span className={x.severity} data-severity={i.severity}><b aria-hidden>{signs[i.severity]}</b>{i.severity}</span><span><strong>{i.alert}</strong><small>{clock(i.start)}, {i.title}</small></span><em>{state(i)}</em></Go></li>)}</ul>
            </div>
            <div>
              <h2>Where the events come from</h2>
              <p className="muted small">Number of events in all nine incidents, by source.</p>
              <ul className={x.bars}>{top.map(([name, k]) => <li key={name}><span>{name}</span><i style={{ width: `${(k / top[0][1]) * 100}%` }} /><b>{k}</b></li>)}</ul>
              {rest > 0 && <p className="muted small" style={{ marginTop: 'var(--s2)' }}>And {rest} more from {sources.length - 8} other sources.</p>}
              <h2 style={{ marginTop: 'var(--s6)' }}>When it begins</h2>
              <p className="muted small">First event of each incident, on a clock of 24 hours.</p>
              <svg viewBox="0 0 480 92" className={x.day} role="img" aria-label={`First events at ${[...all].sort((a, b) => a.start - b.start).map((i) => `${clock(i.start)} ${i.title}`).join(', ')}.`}>
                <rect x={10} y={30} width={(7 / 24) * 460} height={26} fill="var(--sunken)" /><rect x={10 + (19 / 24) * 460} y={30} width={(5 / 24) * 460} height={26} fill="var(--sunken)" />
                <line x1={10} x2={470} y1={56} y2={56} stroke="var(--line-strong)" />
                {[0, 6, 12, 18, 24].map((h) => <g key={h}><line x1={10 + (h / 24) * 460} x2={10 + (h / 24) * 460} y1={56} y2={62} stroke="var(--line-strong)" /><text x={10 + (h / 24) * 460} y={78} textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'} fontSize="12">{h}:00</text></g>)}
                {all.map((i) => <circle key={i.id} cx={10 + ((i.start % 1440) / 1440) * 460} cy={43} r={7} data-severity={i.severity} stroke="var(--surface)" strokeWidth="2"><title>{`${clock(i.start)} ${i.title}`}</title></circle>)}
                <text x={14} y={22} fontSize="12">night</text><text x={240} y={22} fontSize="12" textAnchor="middle">day</text><text x={466} y={22} fontSize="12" textAnchor="end">night</text>
              </svg>
            </div>
          </div>
          <p className="muted small" style={{ marginTop: 'var(--s5)', maxWidth: '68ch' }}>A real watch room sees thousands of alarms, and most of them are false. Here every incident is real, and the ordinary events beside it are the noise. Severity is what the rule says, before anybody has looked.</p>
        </section>
      </>}
      <div className={c.end} />
    </div>
  )
}
