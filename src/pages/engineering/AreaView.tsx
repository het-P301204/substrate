import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { domain, formatHours, getLesson, lessonsIn, topic, topicHref, type StratumId } from '@/content'
import type { Area } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { DomainArt } from '@/illustrations/DomainArt'
import { Plate } from './frame'
import s from './area.module.css'

type Shown = Omit<Area, 'id'> & { id: string }
/** One area of a field, as a short course: what to read and in which order, where every word of it is explained, and what to do with one's hands. All four fields use it. */
export function AreaView({ a, areas, home, tone, facts = [] }: { a: Shown; areas: Shown[]; home: { label: string; to: string }; tone: StratumId; /** More to say in the head, such as the level. */ facts?: [name: string, value: ReactNode][] }) {
  const areaHref = (x: { id: string }) => `${home.to}/areas/${x.id}`
  usePage(a.name, [home, { label: a.name }], { href: areaHref(a), title: a.name, type: 'engineering' }, tone)
  const read = useStore((state) => state.lessons), at = areas.indexOf(a), before = areas[at - 1], next = areas[(at + 1) % areas.length]
  const lessons = a.lessons.map((id) => getLesson(id)!), open = lessons.find((l) => !read[l.id]?.done) ?? lessons[0]
  const all: [string, ReactNode][] = [...(lessons.length ? [['Reading', `${lessons.length} ${lessons.length === 1 ? 'lesson' : 'lessons'}, ${formatHours(lessons.reduce((n, l) => n + l.minutes, 0))}`] as [string, string]] : []), ...facts]
  return (
    <div data-tone={tone}>
      <Plate title={a.name} beside={<DomainArt id={domain(topic(a.topics[0] ?? lessons[0].topic).domain).id} className={s.art} />}>
        <p className={`voice ${s.question}`}>{a.question}</p>
        <p className={s.about}>{a.about}</p>
        <div className={s.buttons}>{open && <ButtonLink variant="primary" to={`/learn/${open.id}`}>Read: {open.title}</ButtonLink>}{a.practice.slice(0, open ? 1 : 2).map((p, i) => <ButtonLink key={p.to} variant={!open && !i ? 'primary' : 'secondary'} to={p.to}>{p.label}</ButtonLink>)}</div>
        {all.length > 0 && <dl className={s.facts}>{all.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
      </Plate>
      <div className={`wrap ${s.body}`}>
        <nav className={s.others} aria-label={`Areas of ${home.label}`}><Go to={home.to}>{home.label}</Go><ul>{areas.map((x) => <li key={x.id}><Go to={areaHref(x)} aria-current={x === a ? 'page' : undefined}>{x.name}</Go></li>)}</ul></nav>
        <div className={s.main}>
          {lessons.length > 0 && (
            <section>
              <h2>Read in this order</h2>
              <ol className={s.course}>{lessons.map((l, i) => { const state = read[l.id]; return <li key={l.id} data-state={state?.done ? 'done' : state ? 'started' : undefined}><Go to={`/learn/${l.id}`}><i aria-hidden>{state?.done ? <Check size={17} strokeWidth={2.4} /> : i + 1}</i><strong>{l.title}</strong><small className="data">{state?.done ? 'Finished' : state ? 'Started' : `${l.minutes} min`}</small><span>{l.summary}</span></Go></li> })}</ol>
            </section>
          )}
          <section>
            <h2>What belongs to it, and where it is explained</h2>
            <dl className={s.syllabus}>{a.syllabus.map((part) => <div key={part.name}><dt>{part.name}</dt><dd><ul>{part.items.map(([name, href]) => <li key={name}><Go to={href}>{name}</Go></li>)}</ul></dd></div>)}</dl>
          </section>
          <aside className={s.security}><h2>Security</h2><p>{a.security}</p></aside>
        </div>
        <div className={s.hands}>
          <section><h2>With your hands</h2><ul>{a.practice.map((p) => <li key={p.to}><Go to={p.to}><strong>{p.label}</strong><span>{p.why}</span></Go></li>)}</ul></section>
          {a.topics.length > 0 && <section><h2>Going further</h2><ul>{a.topics.map(topic).map((t) => <li key={t.id} data-tone={domain(t.domain).stratum}><Go to={topicHref(t)}><strong>{t.name}</strong><span>{t.summary}{!lessonsIn(t.id).length && ' (Planned, with an outline to read)'}</span></Go></li>)}</ul></section>}
        </div>
      </div>
      <nav className={`wrap ${s.turn}`} aria-label="Previous and next area">
        {before ? <Go to={areaHref(before)}><span><ArrowLeft size={16} strokeWidth={1.75} aria-hidden />Previous area</span><strong>{before.name}</strong></Go> : <span />}
        <Go to={areaHref(next)}><span>Next area<ArrowRight size={16} strokeWidth={1.75} aria-hidden /></span><strong>{next.name}</strong><em className="voice">{next.question}</em></Go>
      </nav>
    </div>
  )
}
