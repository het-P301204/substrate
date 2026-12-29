import { useMemo } from 'react'
import { usePage } from '@/lib/hooks'
import { entries } from '@/learning/calendar'
import { builtIn, getBuiltIn } from '@/learning/catalogue'
import { dayOf, hours, nameOf } from '@/learning/days'
import { current } from '@/learning/goals'
import { events, retention, weeks } from '@/learning/history'
import { overview, projectBegun, projectDone } from '@/learning/progress'
import { recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { Head, Section, Stats } from '@/components/learning/parts'
import { Doors } from '@/components/shell/Doors'
import { Go } from '@/components/ui/Go'
import { Activity, Ahead, Due, Goals, Next, PathLine, Projects, Week } from './TodayParts'
import d from './dashboard.module.css'

/** The desk in the morning. One thing is large, and everything around it can be switched off in the preferences. */
export function Component() {
  usePage('My Learning', [], { href: '/learning', title: 'My Learning', type: 'learning' })
  const r = useRecords(), today = dayOf(), show = (id: string) => !r.preferences.hidden.includes(id)
  const next = useMemo(() => recommend(r, 4), [r]), o = useMemo(() => overview(r), [r]), /* Revision happens on many days. One line about it is enough here. */ log = useMemo(() => { let seen = false; return events(r).filter((e) => { if (e.kind !== 'review') return true; const first = !seen; seen = true; return first }).slice(0, 6) }, [r])
  const soon = useMemo(() => entries(r, today, 21).filter((e) => e.kind !== 'done' && !e.done && !(e.kind === 'revision' && !e.session)).slice(0, 5), [r, today]), goals = current(r).slice(0, 4)
  const own = r.portfolio.filter((p) => p.status === 'building'), begun = builtIn.filter((p) => projectBegun(p.id, r) && !projectDone(p.id, r) && !r.portfolio.some((x) => x.project === p.id)), projects = [...own.map((p) => ({ id: p.id, name: p.name, href: `/learning/portfolio/${p.id}`, note: p.project ? getBuiltIn(p.project)?.summary ?? '' : p.about, image: p.images[0] })), ...begun.map((p) => ({ id: p.id, name: p.title, href: p.href, note: `${r.ticks[p.id]?.length ?? 0} points ticked`, image: undefined }))].slice(0, 3)
  const known = retention(r), week = weeks(r, 1)[0], fresh = o.lessons.done + o.started === 0 && !r.paths.length
  return (
    <>
      <Head title="My Learning">{fresh ? 'This is your own place on Substrate. It remembers what you read, try and build, in this browser only, and suggests what to do next.' : `${nameOf(today, { weekday: 'long', day: 'numeric', month: 'long' })}. This week so far: ${week.minutes >= 1 ? `${hours(week.minutes)} recorded, ` : ''}${week.lessons} ${week.lessons === 1 ? 'lesson' : 'lessons'}, ${week.experiments} ${week.experiments === 1 ? 'experiment' : 'experiments'}, ${week.reviews} ${week.reviews === 1 ? 'card' : 'cards'} revised.`}</Head>
      <div className={d.doors}><Doors of="mine" /></div>
      {(show('next') || show('revision') || show('charts')) && <div className={d.desk}>
        {show('next') && <Next list={next} r={r} />}
        {(show('revision') || show('charts')) && <div className={d.beside}>{show('revision') && <Due r={r} />}{show('charts') && <Week r={r} today={today} />}</div>}
      </div>}
      {show('path') && <PathLine r={r} />}
      {(show('goals') || show('milestones')) && <div className={d.plans}>{show('goals') && <Goals goals={goals} r={r} />}{show('milestones') && <Ahead soon={soon} today={today} />}</div>}
      {(show('activity') || (show('project') && projects.length > 0)) && <div className={d.behind}>{show('activity') && <Activity log={log} />}{show('project') && projects.length > 0 && <Projects list={projects} />}</div>}
      {show('overview') && !fresh && <div className={d.sofar}><Section title="Everything so far" actions={<Go className="link small" to="/learning/analytics">Progress by domain</Go>}>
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
      </Section></div>}
    </>
  )
}
