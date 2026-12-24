import { useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useParams, useSearchParams } from 'react-router'
import { devicesUsing, domain, getDomain, glossary, labs, lessons, modules, pathsWith, stratum, type Domain, type Relation } from '@/content'
import { relationsOf } from '@/lib/atlas'
import { usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { TermLink } from '@/components/ui/Prose'
import { RisingText } from '@/components/ui/TextMotion'
import { DeviceArt } from '@/illustrations/DeviceArt'
import { DomainArt } from '@/illustrations/DomainArt'
import { NotFound } from './Fallback'
import c from './common.module.css'
import s from './subject.module.css'

function Concepts({ d }: { d: Domain }) {
  const [params, setParams] = useSearchParams()
  const open = params.get('concept')
  const { visit, history } = useStore()
  const list = useRef<HTMLUListElement>(null)
  const linked = useRef(open)
  useEffect(() => {
    const concept = d.concepts.find((x) => x.id === open)
    if (concept) visit({ href: `/explore/${d.id}?concept=${concept.id}`, title: concept.name, type: 'concept' })
  }, [open, d, visit])
  useEffect(() => { if (linked.current) list.current?.scrollIntoView({ block: 'center' }) }, [])
  return (
    <ul ref={list} className={s.concepts}>
      {d.concepts.map((concept) => {
        const isOpen = concept.id === open
        const seen = history.some((h) => h.href === `/explore/${d.id}?concept=${concept.id}`)
        return (
          <li key={concept.id} data-open={isOpen}>
            <button type="button" aria-expanded={isOpen} onClick={() => setParams(isOpen ? {} : { concept: concept.id }, { replace: true, preventScrollReset: true })}>
              <span>{concept.name}</span>{seen && !isOpen && <small>opened</small>}<Plus size={20} strokeWidth={1.5} aria-hidden />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}><p>{concept.summary}</p></motion.div>}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}

/** The subject between what it rests on and what it makes possible. */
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

function Page({ d }: { d: Domain }) {
  usePage(d.name, [{ label: 'Explore', to: '/explore' }, { label: stratum(d.stratum).name, to: `/explore#${d.stratum}` }, { label: d.name }], { href: `/explore/${d.id}`, title: d.name, type: 'domain' }, d.stratum)
  const lesson = lessons.find((l) => l.domain === d.id)
  const lab = labs.filter((l) => l.domain === d.id)
  const paths = [...new Set(modules.filter((m) => m.domain === d.id).flatMap((m) => pathsWith(m.id)))]
  const inside = devicesUsing(d.id)
  const terms = glossary.filter((t) => t.domain === d.id)
  return (
    <div data-tone={d.stratum}>
      <header className={`wrap ${c.split} ${s.head}`}>
        <div>
          <RisingText>{d.name}</RisingText>
          <p className={s.question}>{d.question}</p>
          <p className="lead">{d.intro}</p>
          {(lesson || lab.length > 0) && (
            <div className={c.buttons}>
              {lesson && <ButtonLink variant="primary" to={`/learn/${lesson.id}`}>Read: {lesson.title}</ButtonLink>}
              {lab.map((l, i) => <ButtonLink key={l.id} variant={!lesson && i === 0 ? 'primary' : 'secondary'} to={`/lab/${l.id}`}>Try: {l.name}</ButtonLink>)}
            </div>
          )}
        </div>
        <DomainArt id={d.id} />
      </header>
      <section className={`wrap ${s.main}`}>
        <h2>The ideas that matter most</h2>
        <Concepts d={d} />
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
      {(terms.length > 0 || paths.length > 0) && (
        <section className={`wrap ${c.section} ${s.foot}`}>
          {terms.length > 0 && <div><h3>Words you will meet</h3><p className={s.terms}>{terms.map((t) => <TermLink key={t.id} id={t.id}>{t.name}</TermLink>)}</p></div>}
          {paths.length > 0 && <div><h3>Paths that pass through</h3><ul>{paths.map((p) => <li key={p.id}><Go className="link" to={`/paths?path=${p.id}`}>{p.name}</Go><p className="muted small">{p.promise}</p></li>)}</ul></div>}
        </section>
      )}
      <div className={c.end} />
    </div>
  )
}

export function Component() {
  const d = getDomain(useParams().id!)
  return d ? <Page key={d.id} d={d} /> : <NotFound />
}
