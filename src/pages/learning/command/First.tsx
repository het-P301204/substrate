import { Suspense, useState } from 'react'
import { ArrowRight, ChevronDown, RefreshCw, SlidersHorizontal } from 'lucide-react'
import { domain, getTopic } from '@/content'
import { basis, brief, FIRST, resume, suggestions } from '@/learning/command'
import { itemOf } from '@/learning/catalogue'
import { hours, nameOf } from '@/learning/days'
import type { Records } from '@/learning/progress'
import { isDue } from '@/learning/revision'
import { useLearning } from '@/learning/store'
import type { Recommendation } from '@/learning/types'
import { timeAgo } from '@/lib/hooks'
import { DomainArt } from '@/illustrations/DomainArt'
import { optional } from '@/components/stage/optional'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './command.module.css'

const Words = ({ text }: { text: string }) => <>{text}</>
const BlurText = optional(() => import('@/reactbits/BlurText/BlurText'), Words as never)
const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Still awake' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }

/** The first lines: who, when, where one stands, and what today holds. The details open only when asked for. */
export function Brief({ r, today, onArrange }: { r: Records; today: string; onArrange: () => void }) {
  const b = brief(r, today), [open, setOpen] = useState(false), name = r.profile.name.trim(), hello = `${greeting()}${name ? `, ${name}` : ''}.`
  return (
    <header className={s.brief}>
      <div className={s.top}><h1>My Learning</h1><time className="data" dateTime={today}>{nameOf(today, { weekday: 'long', day: 'numeric', month: 'long' })}</time><Button variant="quiet" onClick={onArrange}><SlidersHorizontal size={16} strokeWidth={1.8} aria-hidden />Arrange</Button></div>
      <div className={s.words}><span className={s.hello}><span className="sr-only">{hello}</span><span aria-hidden><Suspense fallback={hello}><BlurText text={hello} delay={60} animateBy="words" direction="bottom" /></Suspense></span></span> {b.now} {b.next}</div>
      {b.today.length > 0 && (
        <div className={s.today}>
          <button type="button" aria-expanded={open} aria-controls="today-list" onClick={() => setOpen(!open)}>{b.today.length === 1 ? 'One thing' : `${b.today.length} things`} for today<ChevronDown size={16} strokeWidth={2} aria-hidden /></button>
          {open && <ul id="today-list">{b.today.map((x) => <li key={x.text}><Go to={x.to}>{x.text}<ArrowRight size={15} strokeWidth={2} aria-hidden /></Go></li>)}</ul>}
        </div>
      )}
    </header>
  )
}

/** The lesson one is in. Each part of it is a mark one can press, so “Continue” is not the only way back in. */
export function Continue({ r, first }: { r: Records; first?: Recommendation }) {
  const on = resume(r), [near, setNear] = useState<string>()
  if (!on) {
    const begun = Object.keys(r.lessons).length > 0
    return (
      <section className={s.continue} data-glass="contextual" data-tone="matter" aria-label={begun ? 'Continue' : 'Begin'}>
        <DomainArt id="electronics" />
        <div className={s.about}><p className="data">{begun ? 'No lesson is open' : 'Begin here'}</p><h2>{begun ? 'Pick your next lesson' : 'Your first lesson takes 20 minutes'}</h2><p>{begun ? 'Everything you began is finished. The suggestion beside this fits what you know.' : 'Read it, answer a few questions, and this page begins to know where you are. Nothing leaves this browser.'}</p></div>
        <div className={s.go}><ButtonLink variant="primary" to={begun ? first?.href ?? '/learn' : `/learn/${FIRST}`}>{begun ? first ? 'Open the suggestion' : 'Choose a lesson' : 'Start with electricity'}<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink><ButtonLink variant="quiet" to="/paths">Choose a learning path</ButtonLink></div>
      </section>
    )
  }
  const { lesson, parts, seen } = on, to = `/learn/${lesson.id}${on.at ? `#${on.at}` : ''}`, shown = parts.find((p) => p.id === near) ?? parts.find((p) => p.id === on.at)
  return (
    <section className={s.continue} data-glass="contextual" data-tone={domain(on.domain).stratum} aria-label="Continue learning">
      <DomainArt id={on.domain} />
      <div className={s.about}><p className="data"><Go to={`/learn/${on.domain}`}>{domain(on.domain).name}</Go> / {on.chapter}</p><h2><Go to={to}>{lesson.title}</Go></h2><p>{seen} of {parts.length} parts read, about {hours(on.left)} left. Last read {timeAgo(on.updated)}.</p></div>
      <div className={s.parts}>
        <ol aria-label={`Parts of “${lesson.title}”`} onPointerLeave={() => setNear(undefined)}>{parts.map((p) => <li key={p.id} data-seen={p.seen} data-at={p.id === on.at}><Go to={`/learn/${lesson.id}#${p.id}`} onPointerEnter={() => setNear(p.id)} onFocus={() => setNear(p.id)} onBlur={() => setNear(undefined)} aria-label={`${p.name}${p.seen ? ', read' : ''}`} /></li>)}</ol>
        <p aria-hidden>{shown ? near ? shown.name : `You stopped at “${shown.name}”` : 'Choose a part'}</p>
      </div>
      <div className={s.go}><ButtonLink variant="primary" to={to}>Continue<ArrowRight size={17} strokeWidth={2} aria-hidden /></ButtonLink></div>
    </section>
  )
}

const verb: Record<Recommendation['kind'], string> = { lesson: 'Open the lesson', topic: 'Look at the topic', revision: 'Begin the revision', experiment: 'Open the experiment', project: 'Open the project' }
const names = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
/** One suggestion with its reason. The others wait behind a button, one at a time. */
export function NextStep({ r }: { r: Records }) {
  const list = suggestions(r), [turn, setTurn] = useState(0), skip = useLearning((x) => x.skip), x = list[turn % Math.max(1, list.length)]
  if (!x) return <section className={s.next} aria-label="Recommended next"><p className="data">Recommended next</p><h2>Everything that is written is finished</h2><p>A project of your own is a good next step.</p><div className={s.go}><ButtonLink to="/learning/portfolio">Open My projects</ButtonLink></div></section>
  const about = x.kind === 'revision' ? r.cards.find((c) => isDue(c))?.topic : itemOf(x.kind, x.id)?.topics[0], place = about ? getTopic(about)?.domain : undefined
  const leave = () => { x.skip!.forEach((t) => skip(t, true)); setTurn(0); toast(`Skipped ${names(x.skip!.map((t) => `“${getTopic(t)?.name}”`))}.`, { label: 'Undo', run: () => x.skip!.forEach((t) => skip(t, false)) }) }
  return (
    <section className={s.next} data-tone={place && domain(place).stratum} aria-label="Recommended next">
      <p className="data">Recommended next</p>
      <div aria-live="polite"><h2><Go to={x.href}>{x.title}</Go></h2><p>{x.why}</p><p className={s.basis}><i aria-hidden />{basis[x.from]}, about {hours(x.minutes)}</p></div>
      <div className={s.go}><ButtonLink to={x.href}>{verb[x.kind]}</ButtonLink>{list.length > 1 && <Button variant="quiet" onClick={() => setTurn(turn + 1)}><RefreshCw size={15} strokeWidth={1.9} aria-hidden />Another</Button>}{x.skip && <Button variant="quiet" onClick={leave}>I know this</Button>}</div>
    </section>
  )
}
