import { useMemo, useState } from 'react'
import { ArrowRight, RotateCcw, Search } from 'lucide-react'
import { domains, getLesson, sectionTitles, type SectionId } from '@/content'
import { DomainArt } from '@/illustrations/DomainArt'
import { addDays, dayOf, hours, nameOf } from '@/learning/days'
import { byDay } from '@/learning/history'
import { progress, read } from '@/learning/paths'
import type { Records } from '@/learning/progress'
import type { Recommendation } from '@/learning/types'
import { isDue } from '@/learning/revision'
import { timeAgo } from '@/lib/hooks'
import { hasWebGL, Stage3D } from '@/components/diagrams/Stage3D'
import { usePalette } from '@/components/shell/Search'
import { Stage } from '@/components/stage/kit'
import { ButtonLink, Slider } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import CountUp from '@/reactbits/CountUp/CountUp'
import Magnet from '@/reactbits/Magnet/Magnet'
import RotatingText from '@/reactbits/RotatingText/RotatingText'
import s from './command.module.css'

const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Still awake' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }
/** The question of every domain, one after the other. The one on show leads to its domain. */
function Questions() {
  const [i, setI] = useState(0), d = domains[i]
  return (
    <Go to={`/explore/${d.id}`} className={`voice ${s.question}`} data-tone={d.stratum} aria-label={`${d.question} ${d.name}`}>
      <RotatingText texts={domains.map((x) => x.question)} splitBy="words" effect="blur" rotationInterval={5200} staggerDuration={0.035} onNext={setI} aria-hidden />
    </Go>
  )
}

/** What waits, in the order in which it is worth doing. One wide field, three narrow ones. */
function Console({ r, next }: { r: Records; next?: Recommendation }) {
  const today = dayOf(), latest = Object.entries(r.lessons).filter(([id, x]) => !x.done && getLesson(id)).sort((a, b) => b[1].updated - a[1].updated)[0]
  const lesson = latest && getLesson(latest[0]), at = lesson && sectionTitles[latest[1].at as SectionId] ? (latest[1].at as SectionId) : undefined
  const path = r.paths.find((p) => p.id === r.current), state = useMemo(() => path && progress(path, r), [path, r]), step = useMemo(() => path && read(path, r).find((x) => x.item && !x.done), [path, r])
  const due = r.cards.filter((c) => isDue(c)).length, days = byDay(r, addDays(today, -6), 7), most = Math.max(30, ...days.map((x) => x.minutes)), sum = days.reduce((n, x) => n + x.minutes, 0)
  const go = lesson ? { to: `/learn/${lesson.id}${at ? `#${at}` : ''}`, name: lesson.title, about: `${at ? `Stopped at “${sectionTitles[at]}”` : 'Begun'}, ${timeAgo(latest[1].updated)}`, verb: 'Continue reading', share: latest[1].seen.length / lesson.sections.length }
    : { to: next?.href ?? '/learning/portfolio', name: next?.title ?? 'Everything that is written is finished', about: next?.why ?? 'A project of your own is a good next step.', verb: next?.kind === 'lesson' ? 'Start the lesson' : 'Open it', share: 0 }
  return (
    <div className={s.console}>
      <section className={s.go} aria-label={lesson ? 'Continue learning' : 'Where to begin'}>
        <p className="data">{lesson ? 'Continue' : 'Next for you'}</p>
        <h2><Go to={go.to}>{go.name}</Go></h2>
        <p>{go.about}</p>
        <Magnet padding={36} magnetStrength={7} maxOffset={6} wrapperClassName={s.pull}><ButtonLink variant="primary" to={go.to}>{go.verb}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink></Magnet>
        <i className={s.share} style={{ scale: `${go.share} 1` }} aria-hidden />
      </section>
      <section aria-label="Your path">
        <p className="data">Your path</p>
        {path && state ? <><h3><Go to={`/learning/paths/${path.id}`}>{path.name}</Go></h3><p>{step?.item ? `Then: ${step.item.title}` : 'All steps are done.'}</p><b className={s.bar} role="img" aria-label={`${state.all.done} of ${state.all.total} steps done`}><i style={{ scale: `${state.all.total ? state.all.done / state.all.total : 0} 1` }} /></b></>
          : <><h3><Go to="/paths">Eighteen ways through</Go></h3><p>Follow one question across the domains, in an order that works.</p></>}
      </section>
      <section aria-label="Revision">
        <p className="data">Revision</p>
        <Go to="/learning/revision" className={s.due} data-some={due > 0}><CountUp to={due} duration={0.9} /><RotateCcw size={17} strokeWidth={1.8} aria-hidden /></Go>
        <p>{due ? `${due === 1 ? 'card' : 'cards'} due today` : r.cards.length ? 'Nothing is due today' : 'Cards appear when you finish a lesson'}</p>
      </section>
      <section aria-label="The last seven days">
        <p className="data">Seven days</p>
        <ol className={s.week}>{days.map((x) => <li key={x.day}><span className="sr-only">{nameOf(x.day, { weekday: 'long' })}: {Math.round(x.minutes)} minutes</span><i aria-hidden data-none={x.minutes < 1} style={{ height: `${Math.max(7, (x.minutes / most) * 100)}%` }} /></li>)}</ol>
        <p><Go to="/learning/analytics">{sum >= 1 ? `${hours(sum)} recorded` : 'Nothing recorded yet'}</Go></p>
      </section>
    </div>
  )
}

export function Command({ r, next }: { r: Records; next?: Recommendation }) {
  const [explode, setExplode] = useState(1), showSearch = usePalette((p) => p.show), name = r.profile.name.trim()
  return (
    <Stage ground="ripple" large a="violet" b="cyan" size="tall" className={s.command}>
      <div className={s.words}>
        <p className={s.hello}>{greeting()}{name && `, ${name}`}</p>
        <RisingText className={s.title}>Understand the technology around you.</RisingText>
        <Questions />
        <button type="button" className={s.ask} onClick={showSearch}><Search size={19} strokeWidth={1.8} aria-hidden /><span>What are you curious about?</span><kbd aria-hidden data-keys="Ctrl K" /></button>
      </div>
      <div className={s.object}>
        <Stage3D scene="processor" explode={explode} label="A processor, separated into its layers. Drag to turn it." fallback={<DomainArt id="computer-architecture" />} />
        {hasWebGL() && <div className={s.slider}><Slider label="Take it apart" value={explode} min={0} max={1} step={0.01} show={(v) => (v < 0.05 ? 'assembled' : v > 0.95 ? 'in layers' : `${Math.round(v * 100)}%`)} onChange={setExplode} /></div>}
      </div>
      <Console r={r} next={next} />
    </Stage>
  )
}
