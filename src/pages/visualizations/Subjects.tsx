import { useEffect, useState } from 'react'
import { domain, type DomainId } from '@/content'
import { visualizationHref, visualSubjects, type VisualizationSummary } from '@/visualizations'
import { Glimpse } from '@/visualizations/engine/Glimpse'
import { Go } from '@/components/ui/Go'
import s from './subjects.module.css'

type Subject = (typeof visualSubjects)[number]

/** All drawings of one subject, and a window that shows the one that is pointed at. */
export function SubjectSection({ x, list, window: open }: { x: Subject; list: VisualizationSummary[]; /** Without it, the list stands alone: for results of a search. */ window: boolean }) {
  const [at, setAt] = useState(() => list.find((v) => v.kind === 'drawing') ?? list[0]), now = list.includes(at) ? at : list[0]
  return (
    <section id={x.id} className={s.subject} data-window={open} data-tone={domain(x.domain as DomainId).stratum}>
      <div className={s.about}>
        <h2>{x.name}</h2><p>{x.about}</p>
        {open && <div className={s.window}><Glimpse of={now} domain={x.domain as DomainId} /><small aria-hidden>{now.title}{now.kind === 'model' && ', 3D model'}</small></div>}
      </div>
      <ul>{list.map((v) => (
        <li key={v.id} data-at={open && v === now}><Go to={visualizationHref(v)} onPointerEnter={() => setAt(v)} onFocus={() => setAt(v)}><strong>{v.title}</strong><span>{v.question}</span>{v.kind === 'model' && <em>3D model</em>}</Go></li>
      ))}</ul>
    </section>
  )
}

/** The subjects in one line that stays in sight, with the one that is being read. */
export function SubjectBar({ counts }: { counts: Record<string, number> }) {
  const [here, setHere] = useState<string>()
  useEffect(() => {
    const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) setHere(e.target.id) }, { rootMargin: '-30% 0px -60% 0px' })
    for (const x of visualSubjects) { const el = document.getElementById(x.id); if (el) seen.observe(el) }
    return () => seen.disconnect()
  }, [])
  return (
    <nav className={s.bar} aria-label="Subjects">
      <ul className="wrap" tabIndex={0} aria-label="Subjects">{visualSubjects.map((x) => <li key={x.id} data-tone={domain(x.domain as DomainId).stratum}><Go to={`#${x.id}`} aria-current={here === x.id ? 'location' : undefined}>{x.name}<small className="data">{counts[x.id]}</small></Go></li>)}</ul>
    </nav>
  )
}
