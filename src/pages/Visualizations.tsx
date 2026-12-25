import { useSearchParams } from 'react-router'
import { domain, topic } from '@/content'
import { getVisualization, visualizationHref, visualizations, visualSubjects } from '@/visualizations'
import { usePage, useTyped } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { Go } from '@/components/ui/Go'
import { RisingText } from '@/components/ui/TextMotion'
import t from '@/components/curriculum/topics.module.css'
import c from './common.module.css'
import s from './visualizations.module.css'

const words = new Map(visualizations.map((v) => [v.id, normalise([v.title, v.question, v.summary, v.kind === 'model' ? '3D model' : '', ...v.topics.map((id) => `${topic(id).name} ${topic(id).keywords.join(' ')}`)].join(' '))]))
const first = ['ohms-law', 'cpu-cycle', 'internet-journey', 'feedback-control'].map((id) => getVisualization(id)!)

export function Component() {
  usePage('Visualizations', [{ label: 'Visualizations' }])
  const [params, setParams] = useSearchParams()
  const [text, setText] = useTyped(params.get('q') ?? '', (q) => setParams((old) => { if (q) old.set('q', q); else old.delete('q'); return old }, { replace: true, preventScrollReset: true }))
  const asked = normalise(params.get('q') ?? '').split(' ').filter(Boolean)
  const found = visualizations.filter((v) => asked.every((w) => words.get(v.id)!.includes(w)))
  return (
    <>
      <header className={`wrap ${c.head}`}>
        <RisingText>See how it works</RisingText>
        <p className="lead">{visualizations.length} drawings and models that move, because a calculation behind them moves. Take the guided tour, then change something and watch what follows.</p>
      </header>
      <section className={`wrap ${s.start}`}>
        <h2>Good ones to begin with</h2>
        <ul>{first.map((v) => <li key={v.id} data-tone={domain(visualSubjects.find((x) => x.id === v.subject)!.domain as never).stratum}><Go to={visualizationHref(v)}><strong>{v.question}</strong><span>{v.title}</span></Go></li>)}</ul>
      </section>
      <section className={`wrap ${c.section}`}>
        <div className={s.find}>
          <label className={t.text}><span>Find one</span><input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Such as current, cache or antenna" /></label>
          <p role="status">{asked.length ? `${found.length} of ${visualizations.length}` : `${visualizations.length} in all`}</p>
        </div>
        {!found.length && <p className={t.none}>Nothing fits. Try another word.</p>}
        {visualSubjects.map((x) => { const list = found.filter((v) => v.subject === x.id); return list.length ? (
          <section key={x.id} id={x.id} className={s.subject} data-tone={domain(x.domain as never).stratum}>
            <div><h2>{x.name}</h2><p>{x.about}</p></div>
            <ul>{list.map((v) => <li key={v.id}><Go to={visualizationHref(v)}><strong>{v.title}</strong><span>{v.question}</span>{v.kind === 'model' && <em>3D model</em>}</Go></li>)}</ul>
          </section>
        ) : null })}
      </section>
      <div className={c.end} />
    </>
  )
}
