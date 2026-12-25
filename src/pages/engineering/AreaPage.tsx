import { useParams } from 'react-router'
import { domain, getLesson, lessonsIn, topic, topicHref } from '@/content'
import { areaHref, areas, getArea, type Area } from '@/engineering'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { Panel } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { NotFound } from '../Fallback'
import c from '../common.module.css'
import s from './engineering.module.css'

function Page({ a }: { a: Area }) {
  usePage(a.name, [{ label: 'Hardware engineering', to: '/engineering' }, { label: a.name }], { href: areaHref(a), title: a.name, type: 'engineering' }, 'matter')
  const read = useStore((state) => state.lessons)
  const lessons = a.lessons.map((id) => getLesson(id)!), next = areas[(areas.indexOf(a) + 1) % areas.length]
  const open = lessons.find((l) => !read[l.id]?.done) ?? lessons[0]
  return (
    <div data-tone="matter">
      <header className={`wrap ${c.head}`}>
        <RisingText>{a.name}</RisingText>
        <p className="lead">{a.question} {a.about}</p>
        <div className={c.buttons}>{open && <ButtonLink variant="primary" to={`/learn/${open.id}`}>Read: {open.title}</ButtonLink>}{a.practice.slice(0, open ? 1 : 2).map((p, i) => <ButtonLink key={p.to} variant={!open && !i ? 'primary' : 'secondary'} to={p.to}>{p.label}</ButtonLink>)}</div>
      </header>
      {lessons.length > 0 && (
        <section className={`wrap ${c.section}`}>
          <h2 className={c.sectionTitle}>Read in this order</h2>
          <ul className={s.lessons}>{lessons.map((l) => <li key={l.id}><Go to={`/learn/${l.id}`}><strong>{l.title}</strong><em>{read[l.id]?.done ? 'Finished' : read[l.id] ? 'Started' : `${l.minutes} min`}</em><span>{l.summary}</span></Go></li>)}</ul>
        </section>
      )}
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>What belongs to it, and where it is explained</h2>
        <div className={s.topicsGrid}>{a.syllabus.map((part) => <div key={part.name}><h3>{part.name}</h3><ul>{part.items.map(([name, href]) => <li key={name}><Go className="link" to={href}>{name}</Go></li>)}</ul></div>)}</div>
      </section>
      <section className={`wrap ${c.section}`}>
        <div className={s.pair}>
          <div><h2>With your hands</h2><ul className={`${s.rows} ${s.single}`}>{a.practice.map((p) => <li key={p.to}><Go to={p.to}><strong>{p.label}</strong><span>{p.why}</span></Go></li>)}</ul></div>
          <div><h2>Going further</h2><ul className={`${s.rows} ${s.single}`}>{a.topics.map(topic).map((t) => <li key={t.id} data-tone={domain(t.domain).stratum}><Go to={topicHref(t)}><strong>{t.name}</strong><span>{t.summary}{!lessonsIn(t.id).length && ' (Planned, with an outline to read)'}</span></Go></li>)}</ul></div>
        </div>
      </section>
      <div className="wrap"><Panel title="Security"><p>{a.security}</p></Panel></div>
      <section className={`wrap ${c.section}`}><p className="muted">Next area</p><Go to={areaHref(next)} className={s.areas}><h2>{next.name}</h2></Go></section>
      <div className={c.end} />
    </div>
  )
}
export function Component() { const a = getArea(useParams().id!); return a ? <Page key={a.id} a={a} /> : <NotFound /> }
