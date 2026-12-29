import { useState } from 'react'
import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { domain, topic, type DomainId } from '@/content'
import { getVisualization, visualizationHref, visualizations, visualSubjects, type VisualizationSummary } from '@/visualizations'
import { Glimpse } from '@/visualizations/engine/Glimpse'
import { usePage, useTyped } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import { SubjectBar, SubjectSection } from './visualizations/Subjects'
import s from './visualizations.module.css'

const words = new Map(visualizations.map((v) => [v.id, normalise([v.title, v.question, v.summary, v.kind === 'model' ? '3D model' : '', ...v.topics.map((id) => `${topic(id).name} ${topic(id).keywords.join(' ')}`)].join(' '))]))
const first = ['ohms-law', 'cpu-cycle', 'internet-journey', 'feedback-control'].map((id) => getVisualization(id)!)
const counts = Object.fromEntries(visualSubjects.map((x) => [x.id, visualizations.filter((v) => v.subject === x.id).length]))
const domainOf = (v: VisualizationSummary) => visualSubjects.find((x) => x.id === v.subject)!.domain as DomainId

/** Four to begin with. The window shows the one that is pointed at, and it runs. */
function Beginning() {
  const [at, setAt] = useState(first[0])
  return (
    <section className={s.begin} data-tone={domain(domainOf(at)).stratum}>
      <div className={s.window}><Glimpse of={at} domain={domainOf(at)} /></div>
      <div className={s.good}>
        <h2>Good ones to begin with</h2>
        <ul>{first.map((v) => <li key={v.id} data-at={v === at} data-tone={domain(domainOf(v)).stratum}><Go to={visualizationHref(v)} onPointerEnter={() => setAt(v)} onFocus={() => setAt(v)}><strong className="voice">{v.question}</strong><span>{v.title}</span></Go></li>)}</ul>
      </div>
    </section>
  )
}

export function Component() {
  usePage('Visualizations', [{ label: 'Visualizations' }])
  const [params, setParams] = useSearchParams()
  const [text, setText] = useTyped(params.get('q') ?? '', (q) => setParams((old) => { if (q) old.set('q', q); else old.delete('q'); return old }, { replace: true, preventScrollReset: true }))
  const asked = normalise(params.get('q') ?? '').split(' ').filter(Boolean)
  const found = visualizations.filter((v) => asked.every((w) => words.get(v.id)!.includes(w)))
  return (
    <>
      <header className={s.head}><div className="wrap">
        <div>
          <RisingText>See how it works</RisingText>
          <p>{visualizations.length} drawings and models that move, because a calculation behind them moves. Take the guided tour, then change something and watch what follows.</p>
        </div>
        <div className={s.find}>
          <label><span className="sr-only">Find one</span><Search size={18} strokeWidth={1.8} aria-hidden /><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Such as current, cache or antenna" /></label>
          <p role="status">{asked.length ? `${found.length} of ${visualizations.length}` : `${visualizations.length} in all`}</p>
        </div>
        {!asked.length && <Beginning />}
      </div></header>
      {!asked.length && <SubjectBar counts={counts} />}
      <div className={`wrap ${s.index}`}>
        {!found.length && <p className={s.none}>Nothing fits. Try another word.</p>}
        {visualSubjects.map((x) => { const list = found.filter((v) => v.subject === x.id); return list.length ? <SubjectSection key={x.id} x={x} list={list} window={!asked.length} /> : null })}
      </div>
    </>
  )
}
