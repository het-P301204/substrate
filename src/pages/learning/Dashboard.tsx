import { useMemo } from 'react'
import { domain, getTopic } from '@/content'
import { usePage, timeAgo } from '@/lib/hooks'
import { entries, kindNames } from '@/learning/calendar'
import { builtIn, getBuiltIn } from '@/learning/catalogue'
import { addDays, dayOf, hours, inDays, nameOf } from '@/learning/days'
import { current, goalNow, kindWords, spanWords } from '@/learning/goals'
import { byDay, events, retention, weeks } from '@/learning/history'
import { progress } from '@/learning/paths'
import { overview, projectBegun, projectDone, type Records } from '@/learning/progress'
import { recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { isDue, queue, streak } from '@/learning/revision'
import { useLearning } from '@/learning/store'
import type { Recommendation } from '@/learning/types'
import { Head, Section, Share, Stats } from '@/components/learning/parts'
import { ButtonLink, Button } from '@/components/ui/controls'
import { toast } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'
import d from './dashboard.module.css'

const names = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
const verb: Record<Recommendation['kind'], string> = { lesson: 'Open the lesson', topic: 'Look at the topic', revision: 'Begin the revision', experiment: 'Open the experiment', project: 'Open the project' }
const kindName: Record<Recommendation['kind'], string> = { lesson: 'Lesson', topic: 'Topic', revision: 'Revision', experiment: 'Experiment', project: 'Project' }

function Next({ list }: { list: Recommendation[] }) {
  const skip = useLearning((x) => x.skip), [first, ...rest] = list
  if (!first) return <p className="muted">Every lesson that exists is finished. A project of your own, or a look at the weak spots in Analytics, is a good next step.</p>
  const leaveOut = (r: Recommendation) => { r.skip!.forEach((t) => skip(t, true)); toast(`Skipped ${names(r.skip!.map((t) => `“${getTopic(t)?.name}”`))}. The page of each topic can take it back.`, { label: 'Undo', run: () => r.skip!.forEach((t) => skip(t, false)) }) }
  return (
    <>
      <div className={d.next}>
        <p className="muted small">{kindName[first.kind]}, about {hours(first.minutes)}</p>
        <h2><Go to={first.href}>{first.title}</Go></h2>
        <p>{first.why}</p>
        <div className={s.actions}><ButtonLink variant="primary" to={first.href}>{verb[first.kind]}</ButtonLink>{first.skip && <Button variant="quiet" onClick={() => leaveOut(first)}>Go on without {first.skip.length === 1 ? 'it' : 'them'}</Button>}</div>
        {first.skip && <p className="small muted">That skips {names(first.skip.map((t) => `“${getTopic(t)?.name}”`))}. Suggestions no longer wait for {first.skip.length === 1 ? 'it' : 'them'}.</p>}
      </div>
      {rest.length > 0 && <><h3 className={d.or}>Or one of these</h3><ul className={s.rows}>{rest.map((r) => <li key={`${r.kind}:${r.id}`}><Go to={r.href} className={s.row}><span><strong>{r.title}</strong><span>{r.why}</span></span><span>{kindName[r.kind]}, {hours(r.minutes)}</span></Go></li>)}</ul></>}
    </>
  )
}
/** Seven days as thin bars. The numbers stand in the label, and the whole story is on the analytics page. */
function Week({ r, today }: { r: Records; today: string }) {
  const days = byDay(r, addDays(today, -6), 7), most = Math.max(30, ...days.map((x) => x.minutes)), sum = days.reduce((n, x) => n + x.minutes, 0)
  return (
    <figure className={d.week}>
      <ol aria-label="Recorded minutes on each of the last seven days">{days.map((x) => <li key={x.day}><span className="sr-only">{nameOf(x.day, { weekday: 'long' })}: {Math.round(x.minutes)} minutes</span><i aria-hidden style={{ height: `${Math.max(2, (x.minutes / most) * 100)}%` }} data-none={x.minutes < 1} /><span aria-hidden>{nameOf(x.day, { weekday: 'narrow' })}</span></li>)}</ol>
      <figcaption>{sum >= 1 ? `${hours(sum)} recorded in the last seven days.` : 'No time recorded in the last seven days.'} <Go className="link" to="/learning/analytics">All analytics</Go></figcaption>
    </figure>
  )
}

export function Component() {
  usePage('My learning', [{ label: 'My learning' }], { href: '/learning', title: 'My learning', type: 'learning' })
  const r = useRecords(), today = dayOf(), show = (id: string) => !r.preferences.hidden.includes(id)
  const next = useMemo(() => recommend(r, 4), [r]), o = useMemo(() => overview(r), [r]), /* Revision happens on many days. One line about it is enough here. */ log = useMemo(() => { let seen = false; return events(r).filter((e) => { if (e.kind !== 'review') return true; const first = !seen; seen = true; return first }).slice(0, 6) }, [r])
  const path = r.paths.find((p) => p.id === r.current), state = useMemo(() => path && progress(path, r), [path, r]), due = queue(r.cards, r.preferences.revision.most).length, waiting = r.cards.filter((c) => isDue(c)).length, row = streak(r.cards)
  const goals = current(r).slice(0, 4), soon = useMemo(() => entries(r, today, 21).filter((e) => e.kind !== 'done' && !e.done && !(e.kind === 'revision' && !e.session)).slice(0, 5), [r, today])
  const own = r.portfolio.filter((p) => p.status === 'building'), begun = builtIn.filter((p) => projectBegun(p.id, r) && !projectDone(p.id, r) && !r.portfolio.some((x) => x.project === p.id)), projects = [...own.map((p) => ({ id: p.id, name: p.name, href: `/learning/portfolio/${p.id}`, note: p.project ? getBuiltIn(p.project)?.summary ?? '' : p.about })), ...begun.map((p) => ({ id: p.id, name: p.title, href: p.href, note: `${r.ticks[p.id]?.length ?? 0} points ticked` }))].slice(0, 3)
  const known = retention(r), week = weeks(r, 1)[0], fresh = o.lessons.done + o.started === 0 && !r.paths.length
  return (
    <>
      <Head title={r.profile.name ? `${r.profile.name}, here is today` : 'Today'}>{fresh ? 'This is your own place on Substrate. It remembers what you read, try and build, in this browser only, and suggests what to do next.' : `${nameOf(today, { weekday: 'long', day: 'numeric', month: 'long' })}. This week so far: ${week.minutes >= 1 ? `${hours(week.minutes)} recorded, ` : ''}${week.lessons} ${week.lessons === 1 ? 'lesson' : 'lessons'}, ${week.experiments} ${week.experiments === 1 ? 'experiment' : 'experiments'}, ${week.reviews} ${week.reviews === 1 ? 'card' : 'cards'} revised.`}</Head>
      <div className={d.columns}>
        <div>
          {show('next') && <section aria-label="Recommended next"><Next list={next} /></section>}
          {show('activity') && <Section title="Recent activity">{log.length ? <ul className={s.rows}>{log.map((e) => <li key={`${e.kind}:${e.ref}`}><Go to={e.href} className={s.row}><span><strong>{e.title}</strong>{(e.domain || e.detail) && <span>{[e.domain && domain(e.domain).name, e.detail].filter(Boolean).join(', ')}</span>}</span><span>{timeAgo(e.at)}</span></Go></li>)}</ul> : <p className="muted">What you finish will be listed here.</p>}</Section>}
        </div>
        <div className={d.side}>
          {show('path') && <section><h2>Your path</h2>{path && state ? <><Share name={<Go className="link" to={`/learning/paths/${path.id}`}>{path.name}</Go>} share={state.must.total ? state.must : state.all} unit="steps" /><p className="small muted">{path.status === 'paused' ? 'Paused. ' : ''}{state.finished ? 'All steps are done.' : (() => { const m = state.milestones.find((x) => !x.done); return m ? `Next milestone: ${m.m.title}, ${m.share.total - m.share.done} to go. About ${hours(state.left)} left on the path, an estimate.` : `About ${hours(state.left)} left, an estimate.` })()}</p></> : <><p className="muted small">A path puts lessons, experiments and projects in an order that respects what builds on what.</p><ButtonLink to="/learning/paths">Choose a path</ButtonLink></>}</section>}
          {show('revision') && <section><h2>Revision</h2>{due ? <><p>{due === 1 ? 'One card is' : `${due} cards are`} due today.</p><ButtonLink to="/learning/revision">Revise</ButtonLink></> : <p className="muted small">{waiting ? `Today’s limit is reached. ${waiting === 1 ? 'One card waits' : `${waiting} cards wait`} for another day.` : r.cards.length ? 'Nothing is due today.' : 'When you finish a lesson, its questions come back here again and again, at growing distances, so that they stay.'}</p>}{row > 1 && <p className="small muted">Revised on {row} days in a row.</p>}</section>}
          {show('goals') && <section><h2>Goals</h2>{goals.length ? <ul className={d.goals}>{goals.map((g) => { const n = goalNow(g, r); return <li key={g.id}><Share name={g.title} share={{ done: Math.min(n.now, n.target), total: n.target }} unit={kindWords[g.kind][1]} /><span className="small muted">{n.reached ? 'Reached' : g.span === 'long' ? (g.until ? `Until ${nameOf(g.until)}` : 'No date') : spanWords[g.span]}</span></li> })}</ul> : <p className="muted small">None yet. A small one is enough, for example two lessons a week. <Go className="link" to="/learning/goals">Set a goal</Go></p>}</section>}
          {show('project') && projects.length > 0 && <section><h2>{projects.length === 1 ? 'Project in progress' : 'Projects in progress'}</h2><ul className={s.rows}>{projects.map((p) => <li key={p.id}><Go to={p.href} className={s.row}><span><strong>{p.name}</strong><span>{p.note.slice(0, 110)}</span></span></Go></li>)}</ul></section>}
          {show('milestones') && <section><h2>Coming up</h2>{soon.length ? <ul className={s.rows}>{soon.map((e) => <li key={e.key}><Go to={e.href ?? '/learning/calendar'} className={s.row}><span><strong>{e.title}</strong><span>{kindNames[e.kind]}{e.at ? `, ${e.at}` : ''}</span></span><span>{inDays(e.day, today)}</span></Go></li>)}</ul> : <p className="muted small">Nothing is planned for the next three weeks. <Go className="link" to="/learning/calendar">Open the calendar</Go></p>}</section>}
          {show('charts') && <section><h2>This week</h2><Week r={r} today={today} /></section>}
        </div>
      </div>
      {show('overview') && <Section title="Everything so far" actions={<Go className="link small" to="/learning/analytics">Progress by domain</Go>}>
        <Stats items={[
          { name: 'Learning time', value: hours(o.minutes), note: r.preferences.time ? 'Recorded, not estimated' : 'Recording is switched off' },
          { name: 'Lessons completed', value: o.lessons.done, note: `of ${o.lessons.total}, ${o.mastered} mastered` },
          { name: 'In progress', value: o.started, note: o.revise ? <Go className="link" to="/learning/revision#lessons">{o.revise} need revision</Go> : undefined },
          { name: 'Topics explored', value: o.topics.explored, note: `of ${o.topics.total}` },
          { name: 'Domains completed', value: o.domains.done, note: `of ${o.domains.total} with lessons` },
          { name: 'Experiments', value: o.experiments.done, note: `of ${o.experiments.total}` },
          { name: 'Projects', value: o.projects.done + o.own, note: o.own ? `${o.own} of your own` : `of ${o.projects.total} described here` },
          { name: 'Assessments', value: o.attempts, note: o.accuracy === undefined ? 'None yet' : `${Math.round(o.accuracy * 100)}% right` },
          { name: 'Remembered', value: known ? `${Math.round(known.share * 100)}%` : 'Too early', note: known ? `of ${known.total} answers a day or more later, last 60 days` : 'From ten repeated cards on' },
          { name: 'All lessons', value: `${Math.floor((o.lessons.done / o.lessons.total) * 100)}%`, note: 'of what is written today' },
        ]} />
      </Section>}
    </>
  )
}
