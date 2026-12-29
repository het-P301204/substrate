import { useMemo } from 'react'
import { ArrowRight } from 'lucide-react'
import { domain, getTopic } from '@/content'
import { timeAgo } from '@/lib/hooks'
import { kindNames, type Entry } from '@/learning/calendar'
import { itemOf } from '@/learning/catalogue'
import { addDays, dayOf, hours, inDays, nameOf } from '@/learning/days'
import { goalNow, kindWords, spanWords } from '@/learning/goals'
import { byDay } from '@/learning/history'
import { progress } from '@/learning/paths'
import type { Records } from '@/learning/progress'
import { isDue, queue, streak } from '@/learning/revision'
import { useLearning } from '@/learning/store'
import type { LearningEvent, LearningGoal, Recommendation } from '@/learning/types'
import { DomainArt } from '@/illustrations/DomainArt'
import { Picture } from '@/components/learning/Picture'
import { Ring } from '@/components/learning/Ring'
import { Stations } from '@/components/learning/Stations'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import Magnet from '@/reactbits/Magnet/Magnet'
import s from './learning.module.css'
import d from './dashboard.module.css'

const names = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
const verb: Record<Recommendation['kind'], string> = { lesson: 'Open the lesson', topic: 'Look at the topic', revision: 'Begin the revision', experiment: 'Open the experiment', project: 'Open the project' }
const kindName: Record<Recommendation['kind'], string> = { lesson: 'Lesson', topic: 'Topic', revision: 'Revision', experiment: 'Experiment', project: 'Project' }

/** The one thing that has weight here: what comes next, why, and three other ways to go on. */
export function Next({ list, r }: { list: Recommendation[]; r: Records }) {
  const skip = useLearning((x) => x.skip), [first, ...rest] = list
  if (!first) return <section className={d.next} aria-label="Recommended next"><div><h2>Everything that is written is finished</h2><p>A project of your own, or a look at the weak spots in Analytics, is a good next step.</p><div className={s.actions}><ButtonLink variant="primary" to="/learning/portfolio">Open the portfolio</ButtonLink><ButtonLink variant="quiet" to="/learning/analytics">Analytics</ButtonLink></div></div></section>
  const leaveOut = (x: Recommendation) => { x.skip!.forEach((t) => skip(t, true)); toast(`Skipped ${names(x.skip!.map((t) => `“${getTopic(t)?.name}”`))}. The page of each topic can take it back.`, { label: 'Undo', run: () => x.skip!.forEach((t) => skip(t, false)) }) }
  const topic = first.kind === 'revision' ? r.cards.find((c) => isDue(c))?.topic : itemOf(first.kind, first.id)?.topics[0], place = getTopic(topic ?? '')?.domain
  return (
    <section className={d.next} aria-label="Recommended next" data-tone={place && domain(place).stratum}>
      {place && <div className={d.art}><DomainArt id={place} /></div>}
      <div>
        <p className="data">{kindName[first.kind]}, about {hours(first.minutes)}</p>
        <h2><Go to={first.href}>{first.title}</Go></h2>
        <p>{first.why}</p>
        <div className={s.actions}><Magnet padding={30} magnetStrength={7} maxOffset={6}><ButtonLink variant="primary" to={first.href}>{verb[first.kind]}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink></Magnet>{first.skip && <Button variant="quiet" onClick={() => leaveOut(first)}>Go on without {first.skip.length === 1 ? 'it' : 'them'}</Button>}</div>
        {first.skip && <p className="small muted">That skips {names(first.skip.map((t) => `“${getTopic(t)?.name}”`))}. Suggestions no longer wait for {first.skip.length === 1 ? 'it' : 'them'}.</p>}
      </div>
      {rest.length > 0 && <div className={d.or}><h3>Or one of these</h3><ul>{rest.map((x) => <li key={`${x.kind}:${x.id}`}><Go to={x.href}><small className="data">{kindName[x.kind]}, {hours(x.minutes)}</small><strong>{x.title}</strong><span>{x.why}</span></Go></li>)}</ul></div>}
    </section>
  )
}

export function Due({ r }: { r: Records }) {
  const due = queue(r.cards, r.preferences.revision.most).length, waiting = r.cards.filter((c) => isDue(c)).length, row = streak(r.cards)
  return (
    <section className={d.due} data-some={due > 0}>
      <h2>Revision</h2>
      {due ? <><p className={d.count}><b>{due}</b>{due === 1 ? 'card is due today' : 'cards are due today'}</p><ButtonLink to="/learning/revision">Revise</ButtonLink></> : <p className="muted">{waiting ? `Today’s limit is reached. ${waiting === 1 ? 'One card waits' : `${waiting} cards wait`} for another day.` : r.cards.length ? 'Nothing is due today.' : 'When you finish a lesson, its questions come back here again and again, at growing distances, so that they stay.'}</p>}
      {row > 1 && <p className="small muted">Revised on {row} days in a row.</p>}
    </section>
  )
}

/** Seven days as bars. The numbers stand in the label, and the whole story is on the analytics page. */
export function Week({ r, today }: { r: Records; today: string }) {
  const days = byDay(r, addDays(today, -6), 7), most = Math.max(30, ...days.map((x) => x.minutes)), sum = days.reduce((n, x) => n + x.minutes, 0)
  return (
    <section className={d.week}>
      <h2>This week</h2>
      <ol aria-label="Recorded minutes on each of the last seven days">{days.map((x) => <li key={x.day} data-today={x.day === today}><span className="sr-only">{nameOf(x.day, { weekday: 'long' })}: {Math.round(x.minutes)} minutes</span><i aria-hidden style={{ height: `${Math.max(3, (x.minutes / most) * 100)}%` }} data-none={x.minutes < 1} /><span aria-hidden>{nameOf(x.day, { weekday: 'narrow' })}</span></li>)}</ol>
      <p>{sum >= 1 ? `${hours(sum)} recorded in the last seven days.` : 'No time recorded in the last seven days.'} <Go className="link" to="/learning/analytics">All analytics</Go></p>
    </section>
  )
}

export function PathLine({ r }: { r: Records }) {
  const path = r.paths.find((p) => p.id === r.current), g = useMemo(() => path && progress(path, r), [path, r])
  if (!path || !g) return <section className={d.path} data-empty><div><h2>Your path</h2><p>A path puts lessons, experiments and projects in an order that respects what builds on what.</p></div><ButtonLink to="/learning/paths">Choose a path</ButtonLink></section>
  const m = g.milestones.find((x) => !x.done), share = g.must.total ? g.must : g.all
  return (
    <section className={d.path}>
      <div><h2><Go to={`/learning/paths/${path.id}`}>{path.name}</Go></h2><p>{path.status === 'paused' ? 'Paused. ' : ''}{g.finished ? 'All steps are done.' : m ? `Next milestone: ${m.m.title}, ${m.share.total - m.share.done} to go. About ${hours(g.left)} left on the path, an estimate.` : `About ${hours(g.left)} left, an estimate.`}</p></div>
      <p className={d.steps}><b>{share.done}</b> of {share.total} steps</p>
      <Stations path={path} r={r} />
    </section>
  )
}

export function Goals({ goals, r }: { goals: LearningGoal[]; r: Records }) {
  return (
    <section>
      <div className={s.bar}><h2>Goals</h2>{goals.length > 0 && <Go className="link small" to="/learning/goals">All goals</Go>}</div>
      {goals.length ? <ul className={d.goals}>{goals.map((g) => { const n = goalNow(g, r); return (
        <li key={g.id}><Ring size={92} share={n.now / n.target} reached={n.reached}><b>{Math.min(n.now, n.target)}</b><small>of {n.target}</small></Ring><div><strong>{g.title}</strong><span>{kindWords[g.kind][n.target === 1 ? 0 : 1]}</span><span>{n.reached ? 'Reached' : g.span === 'long' ? (g.until ? `Until ${nameOf(g.until)}` : 'No date') : spanWords[g.span]}</span></div></li>) })}</ul>
        : <p className="muted">None yet. A small one is enough, for example two lessons a week. <Go className="link" to="/learning/goals">Set a goal</Go></p>}
    </section>
  )
}

export function Ahead({ soon, today }: { soon: Entry[]; today: string }) {
  return (
    <section>
      <div className={s.bar}><h2>Coming up</h2>{soon.length > 0 && <Go className="link small" to="/learning/calendar">Calendar</Go>}</div>
      {soon.length ? <ul className={d.ahead}>{soon.map((e) => <li key={e.key}><Go to={e.href ?? '/learning/calendar'}><time dateTime={e.day}><b>{Number(e.day.slice(8))}</b>{nameOf(e.day, { month: 'short' })}</time><span><strong>{e.title}</strong><span>{kindNames[e.kind]}{e.at ? `, ${e.at}` : ''}, {inDays(e.day, today)}</span></span></Go></li>)}</ul> : <p className="muted">Nothing is planned for the next three weeks. <Go className="link" to="/learning/calendar">Open the calendar</Go></p>}
    </section>
  )
}

export function Activity({ log }: { log: LearningEvent[] }) {
  return <section><div className={s.bar}><h2>Recent activity</h2>{log.length > 0 && <Go className="link small" to="/learning/achievements">Timeline</Go>}</div>{log.length ? <ol className={d.log}>{log.map((e) => <li key={`${e.kind}:${e.ref}`} data-tone={e.domain && domain(e.domain).stratum}><time dateTime={dayOf(e.at)}>{timeAgo(e.at)}</time><Go to={e.href}><strong>{e.title}</strong>{(e.domain || e.detail) && <span>{[e.domain && domain(e.domain).name, e.detail].filter(Boolean).join(', ')}</span>}</Go></li>)}</ol> : <p className="muted">What you finish will be listed here.</p>}</section>
}

export function Projects({ list }: { list: { id: string; name: string; href: string; note: string; image?: string }[] }) {
  return <section><div className={s.bar}><h2>{list.length === 1 ? 'Project in progress' : 'Projects in progress'}</h2></div><ul className={d.projects}>{list.map((p) => <li key={p.id}><Go to={p.href} data-picture={!!p.image}>{p.image && <Picture id={p.image} alt="" />}<span><strong>{p.name}</strong><span>{p.note.slice(0, 110)}</span></span></Go></li>)}</ul></section>
}
