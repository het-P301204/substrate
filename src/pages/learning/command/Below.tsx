import { useMemo, useState } from 'react'
import { ArrowRight, ChevronDown, FlaskConical, Shuffle } from 'lucide-react'
import { domain, domains, getDevice, getLesson } from '@/content'
import { bench, discovery, explored, figures, moments } from '@/learning/command'
import { entries } from '@/learning/calendar'
import { dayOf, hours, inDays, nameOf } from '@/learning/days'
import { current, goalNow, kindWords } from '@/learning/goals'
import { progress } from '@/learning/paths'
import type { Records } from '@/learning/progress'
import { room } from '@/labs/experiments'
import { timeAgo } from '@/lib/hooks'
import type { Item } from '@/lib/store'
import { getVisualization } from '@/visualizations'
import { Glimpse } from '@/visualizations/engine/Glimpse'
import { Stations } from '@/components/learning/Stations'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RoomArt } from '@/pages/lab/art'
import CountUp from '@/reactbits/CountUp/CountUp'
import s from './command.module.css'

type Visits = (Item & { at: number })[]

/** Numbers in a line of words, and the domains as bars that open. A domain that was never touched is only named when somebody asks. */
export function Overview({ r, visits }: { r: Records; visits: Visits }) {
  const f = useMemo(() => figures(r, visits), [r, visits]), grounds = useMemo(() => explored(r, visits), [r, visits]), [open, setOpen] = useState<string>(), [all, setAll] = useState(false), rest = domains.filter((d) => !grounds.some((g) => g.id === d.id))
  if (!f.length) return <section className={s.part}><h2>How it is going</h2><p className={s.nothing}>Your first finished lesson or experiment appears here, and each domain you open gets a line of its own.</p></section>
  return (
    <section className={s.part}>
      <div className={s.head}><h2>How it is going</h2><Go to="/learning/analytics" className={s.more}>All statistics<ArrowRight size={15} strokeWidth={2} aria-hidden /></Go></div>
      <ul className={s.figures}>{f.map((x) => <li key={x.id}><Go to={x.to}><b><span className="sr-only">{x.value} </span><span aria-hidden><CountUp to={Number(x.value)} duration={0.8} /></span></b><span>{x.name}</span></Go></li>)}</ul>
      <ul className={s.grounds}>{grounds.map((g) => { const d = domain(g.id), here = open === g.id; return (
        <li key={g.id} data-tone={d.stratum}>
          <button type="button" aria-expanded={here} aria-controls={`ground-${g.id}`} onClick={() => setOpen(here ? undefined : g.id)}><strong>{d.name}</strong><span className={s.bar} aria-hidden><i style={{ scale: `${g.done / g.total} 1` }} /></span><small className="data">{g.done} of {g.total} lessons</small><ChevronDown size={16} strokeWidth={2} aria-hidden /></button>
          {here && <div id={`ground-${g.id}`} className={s.open}>{g.open.length ? <><p>{g.begun ? 'Go on with, or begin' : 'Open for you now'}</p><ul>{g.open.map((l) => <li key={l.id}><Go to={`/learn/${l.id}${r.lessons[l.id]?.seen.length ? `#${r.lessons[l.id].at}` : ''}`}>{l.title}<small className="data">{r.lessons[l.id]?.seen.length ? 'begun' : `${l.minutes} min`}</small></Go></li>)}</ul></> : <p>{g.done === g.total ? 'Every written lesson is finished.' : 'The lessons left here need others first.'}</p>}<Go to={`/learn/${g.id}`} className={s.more}>Open {d.name}</Go></div>}
        </li>
      ) })}</ul>
      {rest.length > 0 && <p className={s.rest}><button type="button" aria-expanded={all} onClick={() => setAll(!all)}>{rest.length} {rest.length === 1 ? 'domain' : 'domains'} not opened yet</button>{all && <span>{rest.map((d) => <Go key={d.id} to={`/learn/${d.id}`}>{d.name}</Go>)}</span>}</p>}
    </section>
  )
}

export function Path({ r }: { r: Records }) {
  const path = r.paths.find((p) => p.id === r.current), g = useMemo(() => path && progress(path, r), [path, r]); if (!path || !g) return null
  const m = g.milestones.find((x) => !x.done), share = g.must.total ? g.must : g.all
  return (
    <section className={s.part}>
      <div className={s.head}><h2><Go to={`/learning/paths/${path.id}`}>{path.name}</Go></h2><p>{share.done} of {share.total} steps. {g.finished ? 'All are done.' : m ? `Next milestone: ${m.m.title}.` : `About ${hours(g.left)} left, an estimate.`}</p></div>
      <Stations path={path} r={r} />
    </section>
  )
}

/** One question a day. The drawing is the real one, run by its model, and not a picture of it. */
export function Discover({ visits }: { visits: Visits }) {
  const [turn, setTurn] = useState(0), d = discovery(visits, turn), v = getVisualization(d.visual)!, device = getDevice(d.device)!
  return (
    <section className={`${s.part} ${s.discover}`} data-tone={domain(d.domain).stratum}>
      <div className={s.head}><h2>Something interesting</h2><Button variant="quiet" onClick={() => setTurn(turn + 1)}><Shuffle size={15} strokeWidth={1.9} aria-hidden />Another question</Button></div>
      <div className={s.drawing}><div aria-hidden><Glimpse key={v.id} of={v} domain={d.domain} /></div><Go to={`/visualizations/${v.id}`} aria-label={`Open the drawing: ${v.title}`} /></div>
      <div aria-live="polite"><p className={`voice ${s.question}`}>{d.question}</p><p>{d.hint}</p></div>
      <p className={s.ways}><Go to={`/visualizations/${v.id}`}>Play with it</Go><Go to={`/learn/${d.lesson}`}>Read: {getLesson(d.lesson)!.title}</Go><Go to={`/how-things-work/${device.id}`}>Inside a {device.name.toLowerCase().replace('wi-fi', 'Wi-Fi').replace(' pc', ' PC')}</Go></p>
    </section>
  )
}

export function Lab({ r }: { r: Records }) {
  const b = useMemo(() => bench(r), [r]), place = room(b.lab)
  return (
    <section className={`${s.part} ${s.lab}`} data-glass="contextual" data-tone={domain(place.domain).stratum}>
      <h2 className="data"><FlaskConical size={16} strokeWidth={1.8} aria-hidden />Into the lab</h2>
      <div className={s.art} aria-hidden><RoomArt room={place} /></div>
      <h3>{b.title}</h3><p>{b.question}</p><p className={s.basis}><i aria-hidden />{b.why} {b.minutes} min.</p>
      <div className={s.go}><ButtonLink to={b.href}>Open the bench</ButtonLink><ButtonLink variant="quiet" to="/lab/experiments">All experiments</ButtonLink></div>
    </section>
  )
}

export function Activity({ r, visits }: { r: Records; visits: Visits }) {
  const list = moments(r, visits)
  return (
    <section className={s.part}>
      <div className={s.head}><h2>Recent activity</h2>{list.length > 0 && <Go to="/learning/history" className={s.more}>All of it<ArrowRight size={15} strokeWidth={2} aria-hidden /></Go>}</div>
      {list.length ? <ol className={s.log}>{list.map((m) => <li key={m.key} data-tone={m.domain && domain(m.domain).stratum} data-did={!m.key.startsWith('visit:')}><Go to={m.to}><span>{m.what}</span><strong>{m.title}</strong><time dateTime={dayOf(m.at)}>{timeAgo(m.at)}</time></Go></li>)}</ol> : <p className={s.nothing}>What you read, try and write is listed here, the newest first.</p>}
    </section>
  )
}

export function Plans({ r, today }: { r: Records; today: string }) {
  const goals = current(r).slice(0, 3), soon = entries(r, today, 21).filter((e) => e.kind !== 'done' && !e.done && !(e.kind === 'revision' && !e.session)).slice(0, 3)
  return (
    <section className={s.part}>
      <div className={s.head}><h2>Goals and dates</h2><Go to="/learning/goals" className={s.more}>{goals.length ? 'All goals' : 'Set a goal'}<ArrowRight size={15} strokeWidth={2} aria-hidden /></Go></div>
      {!goals.length && !soon.length && <p className={s.nothing}>A small goal is enough, such as two lessons a week. It is counted from what you do.</p>}
      {goals.length > 0 && <ul className={s.goals}>{goals.map((g) => { const n = goalNow(g, r); return <li key={g.id}><Go to="/learning/goals"><strong>{g.title}</strong><span className={s.bar} aria-hidden><i style={{ scale: `${Math.min(1, n.now / n.target)} 1` }} /></span><small className="data">{n.reached ? 'reached' : `${n.now} of ${n.target} ${kindWords[g.kind][n.target === 1 ? 0 : 1]}`}</small></Go></li> })}</ul>}
      {soon.length > 0 && <ul className={s.soon}>{soon.map((e) => <li key={e.key}><Go to={e.href ?? '/learning/calendar'}><time dateTime={e.day}>{nameOf(e.day, { day: 'numeric', month: 'short' })}</time><strong>{e.title}</strong><small className="data">{inDays(e.day, today)}</small></Go></li>)}</ul>}
    </section>
  )
}
