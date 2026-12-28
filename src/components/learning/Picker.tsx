import { useMemo, useState } from 'react'
import { lessons, topics } from '@/content'
import { builtIn, experiments, itemOf } from '@/learning/catalogue'
import { hours } from '@/learning/days'
import type { ItemKind } from '@/learning/types'
import { normalise } from '@/lib/text'
import { Button } from '@/components/ui/controls'
import { Field } from './parts'
import s from '@/pages/learning/learning.module.css'

export const kindNames: Record<ItemKind, string> = { lesson: 'Lesson', topic: 'Topic', experiment: 'Experiment', project: 'Project' }
interface Row { kind: ItemKind; ref: string; title: string; text: string }
const all: Row[] = [
  ...lessons.map((l) => ({ kind: 'lesson' as const, ref: l.id, title: l.title, text: normalise(`${l.title} ${l.summary}`) })),
  ...experiments.map((e) => ({ kind: 'experiment' as const, ref: e.id, title: e.title, text: normalise(`${e.title} ${e.summary}`) })),
  ...builtIn.map((p) => ({ kind: 'project' as const, ref: p.id, title: p.title, text: normalise(`${p.title} ${p.summary}`) })),
  ...topics.map((t) => ({ kind: 'topic' as const, ref: t.id, title: t.name, text: normalise(`${t.name} ${t.summary} ${t.keywords.join(' ')}`) })),
]
/** Finds something of the curriculum by its words and hands it over. */
export function Picker({ label, kinds, taken, onPick, action = 'Add' }: { label: string; kinds?: ItemKind[]; taken?: (kind: ItemKind, ref: string) => boolean; onPick: (kind: ItemKind, ref: string) => void; action?: string }) {
  const [text, setText] = useState('')
  const found = useMemo(() => { const words = normalise(text).split(' ').filter(Boolean); if (!words.length) return []; return all.filter((x) => (!kinds || kinds.includes(x.kind)) && words.every((w) => x.text.includes(w))).sort((a, b) => Number(normalise(b.title).startsWith(words[0])) - Number(normalise(a.title).startsWith(words[0]))).slice(0, 12) }, [text, kinds])
  return (
    <div className={s.form}>
      <Field label={label} type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="A word from its title" />
      <p className="sr-only" role="status">{text && `${found.length} found`}</p>
      {found.length > 0 && <ul className={s.rows}>{found.map((x) => { const i = itemOf(x.kind, x.ref)!, there = taken?.(x.kind, x.ref); return <li key={`${x.kind}:${x.ref}`} className={s.row}><span><strong>{x.title}</strong><span>{kindNames[x.kind]}{i.minutes ? `, about ${hours(i.minutes)}` : ''}</span></span><Button disabled={there} onClick={() => onPick(x.kind, x.ref)} aria-label={`${action}: ${x.title}`}>{there ? 'Already there' : action}</Button></li> })}</ul>}
      {text.trim().length > 1 && !found.length && <p className="muted small">Nothing has these words. A shorter word may find more.</p>}
    </div>
  )
}
