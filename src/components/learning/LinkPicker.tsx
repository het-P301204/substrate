import { useMemo, useState } from 'react'
import { lessons, topics } from '@/content'
import { builtIn, experiments, itemOf } from '@/learning/catalogue'
import { titleOf, noteHref } from '@/learning/notes'
import { useLearning } from '@/learning/store'
import { useStore, type Item, type ItemType } from '@/lib/store'
import { normalise } from '@/lib/text'
import { Button } from '@/components/ui/controls'
import { Field } from './parts'
import l from '@/pages/learning/learning.module.css'

const names: Partial<Record<ItemType, string>> = { lesson: 'Lesson', topic: 'Topic', experiment: 'Experiment', project: 'Project', note: 'Note' }
export const typeName = (t: ItemType) => names[t] ?? 'Page'
interface Row { item: Item; text: string; own?: boolean }
const curriculum: Row[] = [
  ...lessons.map((x) => ({ item: { href: `/learn/${x.id}`, title: x.title, type: 'lesson' as const }, text: normalise(`${x.title} ${x.summary}`) })),
  ...topics.map((t) => ({ item: { href: itemOf('topic', t.id)!.href, title: t.name, type: 'topic' as const }, text: normalise(`${t.name} ${t.summary} ${t.keywords.join(' ')}`) })),
  ...experiments.map((e) => ({ item: { href: itemOf('experiment', e.id)!.href, title: e.title, type: 'experiment' as const }, text: normalise(`${e.title} ${e.summary}`) })),
  ...builtIn.map((p) => ({ item: { href: p.href, title: p.title, type: 'project' as const }, text: normalise(`${p.title} ${p.summary}`) })),
]
/** The page of the curriculum behind an address. */
export const pageAt = (href: string) => curriculum.find((x) => x.item.href === href)?.item

/** Finds a lesson, topic, experiment, project or note by its words, and hands it over. `not` is left out. */
export function LinkPicker({ onPick, not = [], action = 'Connect' }: { onPick: (x: Item) => void; not?: string[]; action?: string }) {
  const [text, setText] = useState(''), notes = useStore((s) => s.notes), portfolio = useLearning((s) => s.portfolio)
  const all = useMemo<Row[]>(() => [
    ...notes.map((n) => ({ item: { href: noteHref(n.id), title: titleOf(n), type: 'note' as const }, text: normalise(`${titleOf(n)} ${n.tags.join(' ')}`), own: true })),
    ...portfolio.map((p) => ({ item: { href: `/learning/portfolio/${p.id}`, title: p.name, type: 'project' as const }, text: normalise(p.name), own: true })), ...curriculum], [notes, portfolio])
  const words = normalise(text).split(' ').filter(Boolean)
  // What the learner made comes first, then whatever begins with the first word.
  const found = words.length ? all.filter((x) => words.every((w) => x.text.includes(w)) && !not.includes(x.item.href)).map((x) => ({ x, rank: (words.every((w) => normalise(x.item.title).includes(w)) ? 2 : 0) + (x.own ? 1 : 0) })).sort((a, b) => b.rank - a.rank).slice(0, 14).map((r) => r.x) : []
  return (
    <div className={l.form}>
      <Field label="Find a lesson, topic, experiment, project or note" type="search" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      <p className="sr-only" role="status">{text && `${found.length} found`}</p>
      {found.length > 0 && <ul className={l.rows}>{found.map(({ item, own }) => <li key={item.href} className={l.row}><div><strong>{item.title}</strong><span>{typeName(item.type)}{own && item.type === 'project' ? ' in your portfolio' : ''}</span></div><Button onClick={() => onPick(item)} aria-label={`${action}: ${item.title}`}>{action}</Button></li>)}</ul>}
      {text.trim().length > 1 && !found.length && <p className="muted small">Nothing has these words. A shorter word may find more.</p>}
    </div>
  )
}
