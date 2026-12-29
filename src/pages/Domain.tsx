import { useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Navigate, useParams, useSearchParams } from 'react-router'
import { devicesUsing, domain, formatHours, formerDomains, getDomain, glossary, labs, lessons, lessonsIn, lessonsOf, paths, stages, stratum, subjectsIn, topicHref, topicsIn, topicsInPath, topicsOf, type Domain, type DomainId, type Relation, type Stage as QuestionNo, type Topic } from '@/content'
import { experimentsIn, rooms } from '@/labs/experiments'
import { relationsOf } from '@/lib/atlas'
import { visualizations, visualSubjects } from '@/visualizations'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { TopicList } from '@/components/curriculum/TopicRow'
import { Meter, Panel } from '@/components/ui/blocks'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { TermLink } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { groundOf } from '@/components/stage/Atmosphere'
import { Rise, Stage } from '@/components/stage/kit'
import { NotFound } from './Fallback'
import c from './common.module.css'
import s from './domain.module.css'

function Subjects({ d }: { d: Domain }) {
  const [params, setParams] = useSearchParams()
  const open = params.get('subject')
  const list = useRef<HTMLUListElement>(null)
  const read = useStore((state) => state.lessons)
  /** Finished lessons among the written ones. Nothing is said where none is written. */
  const of = (topics: Topic[]) => { const own = topics.flatMap((t) => lessonsIn(t.id)); return own.length ? `, ${own.filter((l) => read[l.id]?.done).length} of ${own.length} ${own.length === 1 ? 'lesson' : 'lessons'} finished` : '' }
  const linked = useRef(open)
  useEffect(() => { if (linked.current) list.current?.querySelector('[data-open="true"]')?.scrollIntoView({ block: 'start' }) }, [])
  return (
    <ul ref={list} className={s.concepts}>
      {subjectsIn(d.id).map((subject) => {
        const isOpen = subject.id === open
        const topics = topicsOf(subject)
        return (
          <li key={subject.id} data-open={isOpen}>
            <button type="button" aria-expanded={isOpen} onClick={() => setParams(isOpen ? {} : { subject: subject.id }, { replace: true, preventScrollReset: true })}>
              <span>{subject.name}</span><small>{topics.length} topics, {formatHours(topics.reduce((sum, t) => sum + t.minutes, 0))}{of(topics)}</small><Plus size={20} strokeWidth={1.5} aria-hidden />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
                  <p>{subject.summary}</p>
                  {subject.chapters.map((chapter) => <section key={chapter.id} className={s.chapter}>{(subject.chapters.length > 1 || of(chapter.topics)) && <h3>{chapter.name}<small>{of(chapter.topics)}</small></h3>}<TopicList topics={chapter.topics} /></section>)}
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}

/** The same eight questions in every domain, each with one lesson that answers it here. */
function Questions({ d }: { d: Domain }) {
  const all = topicsIn(d.id).flatMap((t) => lessonsOf(t).map((lesson) => ({ lesson, t })))
  return (
    <ol className={s.questions}>
      {(Object.keys(stages) as unknown as QuestionNo[]).map((n) => {
        const here = all.filter((x) => x.lesson.stage === Number(n))
        const { lesson, t } = here[0]
        return <Rise as="li" key={n} order={Number(n) - 1}><h3>{stages[n].question}</h3><p>{here.length} {here.length === 1 ? 'lesson' : 'lessons'}, starting with <Go className="link" to={`${topicHref(t)}#${lesson.id}`}>{lesson.title}</Go></p></Rise>
      })}
    </ol>
  )
}

/** The domain between what it rests on and what it makes possible. */
function Neighbours({ d }: { d: Domain }) {
  const all = relationsOf(d.id)
  const side = (list: Relation[], pick: 'from' | 'to', empty: string) => list.length
    ? <ul>{list.map((r) => { const other = domain(r[pick]); return <li key={other.id} data-tone={other.stratum}><Go to={`/explore/${other.id}`}><strong>{other.name}</strong><span>{pick === 'from' ? `${r.verb} this` : `This ${r.verb} it`}</span></Go></li> })}</ul>
    : <p className="muted">{empty}</p>
  return (
    <div className={s.neighbours}>
      <div><h3>It rests on</h3>{side(all.filter((r) => r.to === d.id), 'from', 'Nothing here. This is where the stack begins.')}</div>
      <div className={s.here} data-tone={d.stratum}><DomainArt id={d.id} /><span>{d.name}</span></div>
      <div><h3>It makes possible</h3>{side(all.filter((r) => r.from === d.id), 'to', 'This is the top of the stack, for now.')}</div>
    </div>
  )
}

const count = (n: number) => (n === 1 ? 'One' : String(n))
interface Door { to: string; kind: string; name: string; about: string }
/** Everything beside the lessons that belongs to this domain: laboratories, drawings, and the fields that pass through. */
const doors = (d: Domain): Door[] => [
  ...rooms.filter((r) => r.domain === d.id).map((r) => ({ to: `/lab/${r.id}`, kind: 'Laboratory', name: r.name, about: `${experimentsIn(r.id).length} experiments` })),
  ...visualSubjects.filter((x) => x.domain === d.id).map((x) => ({ to: `/visualizations#${x.id}`, kind: 'Visualizations', name: x.name, about: `${count(visualizations.filter((v) => v.subject === x.id).length)} to look at and change` })),
  ...fields.filter(([ids]) => ids.includes(d.id)).map(([, door]) => door),
]
const fields: [DomainId[], Door][] = [
  [['electronics', 'embedded'], { to: '/engineering', kind: 'Field', name: 'Hardware engineering', about: 'Design a circuit, make a board, write its firmware' }],
  [['computer-architecture', 'operating-systems', 'digital-logic', 'infrastructure'], { to: '/systems', kind: 'Field', name: 'Computers and systems', about: 'From a gate to a running application' }],
  [['networking', 'wireless', 'infrastructure', 'iot', 'security'], { to: '/networks', kind: 'Field', name: 'Networks and internet', about: 'From a voltage on a cable to a service for millions' }],
  [['security', 'iot', 'infrastructure'], { to: '/security', kind: 'Field', name: 'Security', about: 'From silicon to a whole company' }],
]
function Page({ d }: { d: Domain }) {
  usePage(d.name, [{ label: 'Explore', to: '/explore' }, { label: stratum(d.stratum).name, to: `/explore#${d.stratum}` }, { label: d.name }], { href: `/explore/${d.id}`, title: d.name, type: 'domain' }, d.stratum)
  const progress = useStore((state) => state.topics)
  const topics = topicsIn(d.id)
  const lesson = lessons.find((l) => l.domain === d.id)
  const lab = labs.filter((l) => l.domain === d.id)
  // Paths that spend real time here, busiest first.
  const through = paths.map((p) => ({ p, count: topicsInPath(p).filter((id) => topics.some((t) => t.id === id)).length })).filter((x) => x.count > 1).sort((a, b) => b.count - a.count).slice(0, 5)
  const inside = devicesUsing(d.id)
  const terms = glossary.filter((t) => t.domain === d.id)
  return (
    <div data-tone={d.stratum}>
      <Stage ground={groundOf[d.id]} tone={d.stratum} b={d.stratum === 'connection' ? 'violet' : d.stratum === 'matter' ? 'rose' : 'cyan'} size="tall" className={s.top}>
        <div>
          <Go to={`/explore#${d.stratum}`} className={s.layer}><i aria-hidden />{stratum(d.stratum).name}</Go>
          <RisingText>{d.name}</RisingText>
          <p className={`voice ${s.question}`}>{d.question}</p>
          <p className={s.about}>{d.intro}</p>
          {(lesson || lab.length > 0) && (
            <div className={c.buttons}>
              {lesson && <ButtonLink variant="primary" to={`/learn/${lesson.id}`}>Read: {lesson.title}</ButtonLink>}
              {lab.map((l, i) => <ButtonLink key={l.id} variant={!lesson && i === 0 ? 'primary' : 'secondary'} to={`/lab/${l.id}`}>Try: {l.name}</ButtonLink>)}
            </div>
          )}
        </div>
        <DomainArt id={d.id} />
        <ul className={s.doors} aria-label="Ways into this domain">{doors(d).map((x) => <li key={x.to}><Go to={x.to}><small className="data">{x.kind}</small><strong>{x.name}</strong><span>{x.about}</span></Go></li>)}</ul>
      </Stage>
      {d.note && <div className="wrap"><Panel title={d.note.title}><p>{d.note.text}</p></Panel></div>}
      <section className={`wrap ${s.main}`}>
        <div className={s.intro}>
          <h2>What there is to learn</h2>
          <p className="muted">{topics.length} topics, about {formatHours(topics.reduce((sum, t) => sum + t.minutes, 0))} in all. Take them in this order, or open the one you came for. Each says what it needs first.</p>
          <Meter label={`${d.name} topics understood`} steps={topics.map((t) => progress[t.id] ?? 'todo')} />
        </div>
        <Subjects d={d} />
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Eight questions, always in this order</h2>
        <Questions d={d} />
      </section>
      <section className={`wrap ${c.section}`}>
        <h2 className={c.sectionTitle}>Where it fits</h2>
        <Neighbours d={d} />
      </section>
      {inside.length > 0 && (
        <section className={`wrap ${c.section}`}>
          <h2 className={c.sectionTitle}>Find it in things you own</h2>
          <ul className={s.devices}>{inside.slice(0, 6).map((device) => <li key={device.id}><Go to={`/how-things-work/${device.id}?part=${device.parts.find((p) => p.domain === d.id)!.id}`} data-xray><DeviceArt device={device} xray="hover" active={device.parts.filter((p) => p.domain === d.id).map((p) => p.id)} /><span>{device.name}</span></Go></li>)}</ul>
        </section>
      )}
      {(terms.length > 0 || through.length > 0) && (
        <section className={`wrap ${c.section} ${s.foot}`}>
          {terms.length > 0 && <div><h3>Words you will meet</h3><p className={s.terms}>{terms.map((t) => <TermLink key={t.id} id={t.id}>{t.name}</TermLink>)}</p></div>}
          {through.length > 0 && <div><h3>Paths that pass through</h3><ul>{through.map(({ p }) => <li key={p.id}><Go className="link" to={`/paths?path=${p.id}`}>{p.name}</Go><p className="muted small">{p.promise}</p></li>)}</ul></div>}
        </section>
      )}
      <div className={c.end} />
    </div>
  )
}

export function Component() {
  const id = useParams().id!
  const d = getDomain(id)
  if (d) return <Page key={d.id} d={d} />
  return formerDomains[id] ? <Navigate replace to={`/explore/${formerDomains[id]}`} /> : <NotFound />
}
