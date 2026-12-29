import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { getLesson, sectionTitles, type SectionId } from '@/content'
import { addDays, dayOf, hours, nameOf } from '@/learning/days'
import { byDay } from '@/learning/history'
import { progress, read } from '@/learning/paths'
import { recommend } from '@/learning/recommend'
import type { Records } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { isDue } from '@/learning/revision'
import type { Recommendation } from '@/learning/types'
import { timeAgo, usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { place, type PlaceId } from '@/components/shell/nav'
import { Stage } from '@/components/stage/kit'
import { ButtonLink, Slider } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { DomainArt } from '@/illustrations/DomainArt'
import Magnet from '@/reactbits/Magnet/Magnet'
import s from './home/home.module.css'

const kindName: Record<Recommendation['kind'], string> = { lesson: 'Lesson', topic: 'Topic', revision: 'Revision', experiment: 'Experiment', project: 'Project' }
const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Still awake' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }

/** The one thing to do next: the lesson that was begun last, or a good first one. */
function useNext(r: Records, first?: Recommendation) {
  const latest = Object.entries(r.lessons).filter(([id, x]) => !x.done && getLesson(id)).sort((a, b) => b[1].updated - a[1].updated)[0]
  const lesson = latest && getLesson(latest[0]), at = lesson && sectionTitles[latest[1].at as SectionId] ? (latest[1].at as SectionId) : undefined
  return lesson
    ? { label: 'Continue learning', to: `/learn/${lesson.id}${at ? `#${at}` : ''}`, name: lesson.title, about: `${at ? `You stopped at “${sectionTitles[at]}”` : 'Begun'}, ${timeAgo(latest[1].updated)}`, verb: 'Continue', share: latest[1].seen.length / lesson.sections.length }
    : { label: r.cards.length || Object.keys(r.lessons).length ? 'Next for you' : 'Start here', to: first?.href ?? '/projects', name: first?.title ?? 'Everything that is written is finished', about: first?.why ?? 'A project of your own is a good next step.', verb: first?.kind === 'lesson' ? 'Start the lesson' : 'Open it', share: 0 }
}

const doors: [PlaceId, string][] = [['learn', 'Lessons that build on each other, from the first electron to robots.'], ['explore', 'Take phones, routers and cars apart, and see what happens inside.'], ['labs', 'Build circuits, write programs and break networks. Nothing can be damaged.']]
function Doors() {
  return <ul className={s.doors}>{doors.map(([id, about]) => { const p = place(id), { icon: Icon } = p; return <li key={id} data-place={id}><Go to={p.to}><Icon size={26} strokeWidth={1.5} aria-hidden /><strong>{p.label}</strong><em>{p.verb}</em><span>{about}</span></Go></li> })}</ul>
}

/** How it is going: only what has a record. Somebody new sees none of it. */
function Going({ r }: { r: Records }) {
  const path = r.paths.find((p) => p.id === r.current), state = useMemo(() => path && progress(path, r), [path, r]), step = useMemo(() => path && read(path, r).find((x) => x.item && !x.done), [path, r])
  const due = r.cards.filter((c) => isDue(c)).length, days = byDay(r, addDays(dayOf(), -6), 7), most = Math.max(30, ...days.map((x) => x.minutes)), sum = days.reduce((n, x) => n + x.minutes, 0), read_ = Object.values(r.lessons).filter((x) => x.done).length
  return (
    <section className={s.going} aria-labelledby="going"><h2 id="going">How it is going</h2>
      <ul>
        <li><h3>{path ? <Go to={`/learning/paths/${path.id}`}>{path.name}</Go> : <Go to="/paths">Choose a learning path</Go>}</h3>{path && state ? <><b className={s.bar} role="img" aria-label={`${state.all.done} of ${state.all.total} steps done`}><i style={{ scale: `${state.all.total ? state.all.done / state.all.total : 0} 1` }} /></b><p>{step?.item ? `Then: ${step.item.title}` : 'All steps are done.'}</p></> : <p>It puts lessons and experiments in an order that works.</p>}</li>
        <li><h3><Go to="/learning/revision">{due ? `${due} ${due === 1 ? 'card' : 'cards'} to revise` : 'Nothing to revise today'}</Go></h3><p>{r.cards.length ? `${r.cards.length} cards in all` : 'Cards appear when you finish a lesson.'}</p></li>
        <li><h3><Go to="/learning/analytics">{read_} {read_ === 1 ? 'lesson' : 'lessons'} finished</Go></h3><ol className={s.week}>{days.map((x) => <li key={x.day}><span className="sr-only">{nameOf(x.day, { weekday: 'long' })}: {Math.round(x.minutes)} minutes</span><i aria-hidden data-none={x.minutes < 1} style={{ height: `${Math.max(9, (x.minutes / most) * 100)}%` }} /></li>)}</ol><p>{sum >= 1 ? `${hours(sum)} in the last seven days` : 'No time recorded this week'}</p></li>
      </ul>
    </section>
  )
}

/** Where one is, what comes next, and three doors. Everything else has its own place. */
export function Component() {
  usePage('Substrate', [])
  const r = useRecords(), list = useMemo(() => recommend(r, 4), [r]), next = useNext(r, list[0]), history = useStore((x) => x.history), [explode, setExplode] = useState(1)
  const known = history.length > 0 || Object.keys(r.lessons).length > 0, name = r.profile.name.trim(), more = list.filter((x) => x.href !== next.to.split('#')[0]).slice(0, 3), recent = history.filter((h) => h.href !== next.to.split('#')[0]).slice(0, 5)
  return (
    <>
      <Stage ground="ripple" large a="violet" b="cyan" className={s.top}>
        <div className={s.words}>
          {known && <p className={s.hello}>{greeting()}{name && `, ${name}`}</p>}
          <RisingText className={s.title}>Understand the technology around you.</RisingText>
          {!known && <p className={s.lead}>Learn how electronics, computers, networks and machines work, one step at a time. Read it, see it, and try it.</p>}
          <section className={s.next} data-glass="contextual" aria-label={next.label}>
            <div><p className="data">{next.label}</p><h2><Go to={next.to}>{next.name}</Go></h2><p>{next.about}</p></div>
            <Magnet padding={36} magnetStrength={7} maxOffset={6}><ButtonLink variant="primary" to={next.to}>{next.verb}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink></Magnet>
            <i className={s.share} style={{ scale: `${next.share} 1` }} aria-hidden />
          </section>
        </div>
        <div className={s.object}>
          <Stage3D scene="processor" explode={explode} label="A processor, separated into its layers. Drag to turn it." fallback={<DomainArt id="computer-architecture" />} />
          {hasWebGL() && <div className={s.slider}><Slider label="Take it apart" value={explode} min={0} max={1} step={0.01} show={(v) => (v < 0.05 ? 'assembled' : v > 0.95 ? 'in layers' : `${Math.round(v * 100)}%`)} onChange={setExplode} /></div>}
        </div>
        <Doors />
      </Stage>
      <div className={`wrap ${s.below}`}>
        {known && <Going r={r} />}
        <section className={s.more} aria-labelledby="more"><h2 id="more">{known ? 'Recommended next' : 'Other good places to start'}</h2>
          <ul>{more.map((x) => <li key={`${x.kind}:${x.id}`}><Go to={x.href}><strong>{x.title}</strong><span>{x.why}</span><small className="data">{kindName[x.kind]}, {hours(x.minutes)}</small></Go></li>)}</ul>
        </section>
        {recent.length > 0 && <section className={s.recent} aria-labelledby="recent"><h2 id="recent">Recently visited</h2><ol>{recent.map((h) => <li key={h.href}><Go to={h.href}><span>{h.title}</span><time>{timeAgo(h.at)}</time></Go></li>)}</ol><Go to="/learning/history" className={s.all}>All of it</Go></section>}
      </div>
    </>
  )
}
