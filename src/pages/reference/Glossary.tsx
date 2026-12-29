import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { glossary, kindLabel, lessonsIn, topic, topicHref, type TermKind } from '@/content'
import { isStill, usePage } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { termCard } from '@/learning/cards'
import { useLearning } from '@/learning/store'
import { toast } from '@/components/ui/blocks'
import { Segmented } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { IndexHead } from '@/pages/engineering/frame'
import s from './lists.module.css'

const sorted = [...glossary].sort((a, b) => a.name.localeCompare(b.name))

export function Component() {
  usePage('Glossary', [{ label: 'Glossary' }])
  const [params] = useSearchParams()
  const target = params.get('term')
  const visit = useStore((state) => state.visit)
  const [kind, setKind] = useState<TermKind | 'all'>('all')
  const [query, setQuery] = useState(''), learn = useLearning((x) => x.learn), cards = useLearning((x) => x.cards), kept = useMemo(() => new Set(cards.map((c) => c.id)), [cards])
  useEffect(() => {
    const term = glossary.find((t) => t.id === target)
    if (!term) return
    setKind('all'); setQuery('')
    visit({ href: `/reference/glossary?term=${term.id}`, title: term.name, type: 'term' })
    // Wait for the unfiltered list, and for the router to finish restoring scroll.
    const id = setTimeout(() => document.getElementById(`term-${term.id}`)?.scrollIntoView({ block: 'center' }), 60)
    return () => clearTimeout(id)
  }, [target, visit])
  const groups = useMemo(() => {
    const shown = sorted.filter((t) => (kind === 'all' || t.kind === kind) && `${t.name} ${t.definition}`.toLowerCase().includes(query.trim().toLowerCase()))
    return Object.entries(Object.groupBy(shown, (t) => t.name[0].toUpperCase()))
  }, [kind, query])
  return (
    <div data-tone="logic">
      <IndexHead title="Glossary"><p>{glossary.length} words, each explained once in plain language, with the lesson that uses it.</p></IndexHead>
      <div className="wrap">
      <div className={s.filters}>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter words" aria-label="Filter words" />
        <Segmented label="Kind" value={kind} onChange={setKind} options={[{ value: 'all', label: 'All' }, ...(Object.keys(kindLabel) as TermKind[]).map((k) => ({ value: k, label: `${kindLabel[k]}s` }))]} />
      </div>
      <div className={s.words}>
      <nav className={s.alphabet} aria-label="Letters">{groups.map(([letter]) => <a key={letter} href={`#letter-${letter}`} onClick={(e) => { e.preventDefault(); document.getElementById(`letter-${letter}`)?.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }) }}>{letter}</a>)}</nav>
      <div>{groups.map(([letter, terms]) => (
        <section key={letter} id={`letter-${letter}`} className={s.letter}>
          <h2>{letter}</h2>
          <dl>{terms!.map((t) => <div key={t.id} id={`term-${t.id}`} data-target={t.id === target}><dt>{t.name}</dt><dd>{t.definition} <Go to={lessonsIn(t.topic)[0] ? `/learn/${lessonsIn(t.topic)[0].id}` : topicHref(topic(t.topic))} className="link">{lessonsIn(t.topic)[0]?.title ?? topic(t.topic).name}</Go> <button type="button" className={s.keepWord} disabled={kept.has(`term:${t.id}`)} onClick={() => { learn([termCard(t.id)!]); toast(`“${t.name}” comes back in your revision`) }} aria-label={`${kept.has(`term:${t.id}`) ? 'In your revision' : 'Keep for revision'}: ${t.name}`}>{kept.has(`term:${t.id}`) ? 'In your revision' : 'Keep for revision'}</button></dd></div>)}</dl>
        </section>
      ))}</div>
      </div>
      {!groups.length && <p className={s.nothing}>No word matches “{query}”.</p>}
      </div>
    </div>
  )
}
