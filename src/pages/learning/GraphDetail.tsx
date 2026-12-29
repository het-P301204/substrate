import { X } from 'lucide-react'
import { domain, getTopic, lessonsIn, levels, topicHref, unlocks, type Topic } from '@/content'
import { useStore } from '@/lib/store'
import { itemOf } from '@/learning/catalogue'
import { add, has } from '@/learning/paths'
import { blocking, covered, type Records } from '@/learning/progress'
import { useLearning } from '@/learning/store'
import type { LessonState } from '@/learning/types'
import { State } from '@/components/learning/parts'
import { toast } from '@/components/ui/blocks'
import { Button, ButtonLink, IconButton } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import { topicState } from './GraphCanvas'
import s from './learning.module.css'
import g from './graph.module.css'

/** The chosen topic, over the right side of the graph: what it is, what it needs, and what it opens. */
export function Detail({ t, r, states, onClose }: { t: Topic; r: Records; states: Map<string, LessonState>; onClose: () => void }) {
  const setTopic = useStore((x) => x.setTopic), { skip, put } = useLearning(), open = blocking(t, r), after = unlocks(t.id), ls = lessonsIn(t.id), path = r.paths.find((p) => p.id === r.current), skipped = r.skipped.includes(t.id), kind = ls.length ? 'lesson' : 'topic', ref = ls[0]?.id ?? t.id
  const link = (x: Topic, why?: string) => <li key={x.id}><Go to={`?topic=${x.id}`} replace preventScrollReset><strong>{x.name}</strong>{why && <span>because {why}</span>}</Go><State state={topicState(x, r, states)} /></li>
  return (
    <section className={g.detail} data-glass="floating" data-tone={domain(t.domain).stratum} aria-label={t.name} tabIndex={0}>
      <div className={g.from}><p className="data">{domain(t.domain).name}, {levels[t.level].name.toLowerCase()}</p><IconButton label="Close" onClick={onClose}><X size={18} strokeWidth={1.75} /></IconButton></div>
      <h2>{t.name}</h2>
      <State state={topicState(t, r, states)} />
      <p>{t.summary}</p>
      {open.length > 0 && !covered(t, r) && <p className={g.open}>{open.length === 1 ? 'One prerequisite is' : `${open.length} prerequisites are`} still open.</p>}
      <div className={s.actions}>
        {ls.map((l) => <ButtonLink key={l.id} variant={open.length ? 'secondary' : 'primary'} to={`/learn/${l.id}`}>{ls.length > 1 ? l.title : 'Open the lesson'}</ButtonLink>)}
        {!ls.length && <ButtonLink to={topicHref(t)}>See its outline</ButtonLink>}
        {!covered(t, r) ? <Button variant="quiet" onClick={() => { setTopic(t.id, 'done'); toast('Marked as understood', { label: 'Undo', run: () => setTopic(t.id) }) }}>I know this</Button> : r.topics[t.id] === 'done' && <Button variant="quiet" onClick={() => setTopic(t.id)}>I do not know this after all</Button>}
        {skipped ? <Button variant="quiet" onClick={() => skip(t.id, false)}>No longer skip it</Button> : !covered(t, r) && <Button variant="quiet" onClick={() => { skip(t.id, true); toast('Skipped: suggestions no longer wait for it', { label: 'Undo', run: () => skip(t.id, false) }) }}>Skip it</Button>}
        {path && itemOf(kind, ref) && <Button variant="quiet" disabled={has(path, kind, ref)} onClick={() => { put('paths', add(path, kind, ref)); toast(`Added to “${path.name}”`) }}>{has(path, kind, ref) ? 'On your path' : 'Add to my path'}</Button>}
      </div>
      <h3>Needs {t.prerequisites.length ? '' : 'nothing before it'}</h3>
      {t.prerequisites.length > 0 && <ul className={g.links}>{t.prerequisites.map((p) => link(getTopic(p.topic)!, p.why))}</ul>}
      {after.length > 0 && <><h3>Opens up</h3><ul className={g.links}>{after.map((x) => link(x))}</ul></>}
      <Go className="link small" to={`?around=${t.id}&topic=${t.id}`} preventScrollReset>Show only this topic and what leads to it</Go>
    </section>
  )
}
