import { glossary, lessonsIn, topicHref, type Topic } from '@/content'
import { termCard } from '@/learning/cards'
import { add, has } from '@/learning/paths'
import { blocking } from '@/learning/progress'
import { useRecords } from '@/learning/records'
import { useLearning } from '@/learning/store'
import { toast } from '@/components/ui/blocks'
import { Button } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './record.module.css'

/** The learner's side of a topic: path, skipping, questions and the graph. */
export function TopicTools({ topic: t }: { topic: Topic }) {
  const r = useRecords(), { put, skip, learn } = useLearning(), path = r.paths.find((p) => p.id === r.current && p.status === 'active'), l = lessonsIn(t.id)[0], kind = l ? 'lesson' : 'topic', ref = l?.id ?? t.id, skipped = r.skipped.includes(t.id), open = blocking(t, r).length, words = glossary.filter((x) => x.topic === t.id && !r.cards.some((c) => c.id === `term:${x.id}`)).map((x) => termCard(x.id)!)
  return (
    <section className={s.topic}>
      <h2>In your learning</h2>
      {open > 0 && r.topics[t.id] !== 'done' && <p>{open === 1 ? 'One prerequisite is' : `${open} prerequisites are`} still open. Suggestions lead you there first.</p>}
      {skipped && <p>You skipped this topic, so suggestions do not wait for it. <button type="button" className="link" onClick={() => skip(t.id, false)}>Take that back</button></p>}
      {path && <Button disabled={has(path, kind, ref)} onClick={() => { put('paths', add(path, kind, ref)); toast(`Added to “${path.name}”`, { label: 'Undo', run: () => put('paths', path) }) }}>{has(path, kind, ref) ? 'On your path' : 'Add to my path'}</Button>}
      <Go className="link small" to={`/learning/map?topic=${t.id}`}>What it depends on, as a graph</Go>
      {words.length > 0 && <button type="button" className="link small" onClick={() => { const n = learn(words); toast(n === 1 ? 'One word added to your revision' : `${n} words added to your revision`) }}>Keep its {words.length === 1 ? 'word' : `${words.length} words`} for revision</button>}
      {l && <Go className="link small" to={`/learning/assessments?kind=topic&ref=${t.id}`}>Questions about it</Go>}
      <Go className="link small" to={`/learning/tutor?about=${topicHref(t)}`}>Ask the tutor</Go>
    </section>
  )
}
