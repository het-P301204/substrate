import { useMemo, useState } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { useSearchParams } from 'react-router'
import { dependencies, domain, domains, getTopic, levels, paths as crossings, topicHref, topics, topicsIn, topicsInPath, type DomainId, type Level } from '@/content'
import { usePage } from '@/lib/hooks'
import { normalise } from '@/lib/text'
import { itemOf } from '@/learning/catalogue'
import { around, layout } from '@/learning/graph'
import { lessonStates } from '@/learning/progress'
import { knowledgeGaps, recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { getTrack, topicsOf, tracks } from '@/learning/tracks'
import type { LessonState } from '@/learning/types'
import { Choice, Field, Section, State } from '@/components/learning/parts'
import { Expand } from '@/components/ui/blocks'
import { Go } from '@/components/ui/Go'
import { Canvas, topicState } from './GraphCanvas'
import { Detail } from './GraphDetail'
import s from './learning.module.css'
import g from './graph.module.css'

const states_: { value: string; label: string }[] = [{ value: '', label: 'Any state' }, { value: 'next', label: 'Recommended' }, { value: 'gap', label: 'Knowledge gaps' }, { value: 'started', label: 'In progress' }, { value: 'done', label: 'Completed' }, { value: 'revise', label: 'Needs revision' }, { value: 'mastered', label: 'Mastered' }, { value: 'none', label: 'Not started' }]
export function Component() {
  usePage('Knowledge graph', [{ label: 'My learning', to: '/learning' }, { label: 'Knowledge graph' }], { href: '/learning/map', title: 'Knowledge graph', type: 'learning' })
  const r = useRecords(), [params, setParams] = useSearchParams(), states = useMemo(() => lessonStates(r), [r]), next = useMemo(() => recommend(r, 8), [r])
  const nextTopics = useMemo(() => new Set(next.flatMap((x) => (x.kind === 'lesson' ? itemOf('lesson', x.id)?.topics ?? [] : x.kind === 'topic' ? [x.id] : []))), [next])
  const picked = getTopic(params.get('topic') ?? ''), level = Number(params.get('level')) || 0, only = params.get('state') ?? '', [text, setText] = useState('')
  const own = r.paths.filter((p) => p.status !== 'archived'), current = r.paths.find((p) => p.id === r.current)
  // What is shown: a path, the way to one topic, one domain, or everything. Without a choice: the domain of the topic, the leading path, or the first domain.
  const scope = params.get('path') ? `path:${params.get('path')}` : params.get('around') ? `around:${params.get('around')}` : params.get('domain') ? `domain:${params.get('domain')}` : picked ? `around:${picked.id}` : current ? `path:${current.id}` : 'domain:electronics'
  const ids = useMemo(() => {
    const [kind, id] = [scope.slice(0, scope.indexOf(':')), scope.slice(scope.indexOf(':') + 1)]
    const list = kind === 'around' ? around(id) : kind === 'domain' ? (id === 'all' ? topics : topicsIn(id as DomainId)).map((t) => t.id) : (() => { const p = r.paths.find((x) => x.id === id); if (p) return [...new Set(p.items.filter((i) => i.kind === 'lesson' || i.kind === 'topic').flatMap((i) => itemOf(i.kind, i.ref)?.topics ?? []))]; const t = getTrack(id); if (t) return topicsOf(t); const x = crossings.find((y) => y.id === id); return x ? topicsInPath(x) : [] })()
    return level ? list.filter((x) => getTopic(x)?.level === level) : list
  }, [scope, level, r.paths])
  // A path that is not in the list below, such as one that was put away, is named all the same.
  const shownPath = scope.startsWith('path:') ? scope.slice(5) : undefined, other = shownPath && !own.some((p) => p.id === shownPath) && ![...tracks.slice(0, -1), ...crossings].some((t) => t.id === shownPath) ? r.paths.find((p) => p.id === shownPath)?.name ?? getTrack(shownPath)?.name : undefined
  const set = (change: Record<string, string | undefined>, clear = false) => { const n = new URLSearchParams(clear ? [] : params); for (const [k, v] of Object.entries(change)) if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true, preventScrollReset: true }) }
  const pick = (id?: string) => { if (id !== picked?.id) set({ topic: id, ...(params.get('path') || params.get('around') || params.get('domain') ? {} : scopeParams(scope)) }) }
  const words = normalise(text), found = words ? topics.filter((t) => normalise(`${t.name} ${t.keywords.join(' ')}`).includes(words)).sort((a, b) => Number(ids.includes(b.id)) - Number(ids.includes(a.id)) || a.name.length - b.name.length).slice(0, 8) : []
  const gaps = useMemo(() => knowledgeGaps(r).slice(0, 6), [r]), outside = dependencies.filter((e) => ids.includes(e.to) && !ids.includes(e.from)).length
  return (
    <>
      <div className={g.bar}>
        <h1>Knowledge graph</h1>
        <Choice label="Show" value={scope} onValue={(v) => set(scopeParams(v), true)} options={[
          ...(own.length ? [{ name: 'Your paths', options: own.map((p) => ({ value: `path:${p.id}`, label: p.name })) }] : []),
          ...(other ? [{ name: 'Shown now', options: [{ value: scope, label: other }] }] : []),
          ...(scope.startsWith('around:') ? [{ name: 'One topic', options: [{ value: scope, label: `The way to ${getTopic(scope.slice(7))?.name ?? 'a topic'}` }] }] : []),
          { name: 'A domain', options: [...domains.map((d) => ({ value: `domain:${d.id}`, label: d.name })), { value: 'domain:all', label: `All ${topics.length} topics` }] },
          { name: 'A predefined path', options: [...tracks.slice(0, -1), ...crossings].map((t) => ({ value: `path:${t.id}`, label: t.name })) },
        ]} />
        <Choice label="Difficulty" value={String(level || '')} onValue={(v) => set({ level: v || undefined })} options={[{ value: '', label: 'Every level' }, ...([1, 2, 3, 4] as Level[]).map((l) => ({ value: String(l), label: levels[l].name }))]} />
        <Choice label="Highlight" value={only} onValue={(v) => set({ state: v || undefined })} options={states_} />
        <div className={g.search}>
          <Field label="Find a topic" type="search" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && found[0]) { set(ids.includes(found[0].id) ? { topic: found[0].id } : { topic: found[0].id, around: found[0].id, path: undefined, domain: undefined }); setText('') } }} />
          {found.length > 0 && <ul>{found.map((t) => <li key={t.id}><button type="button" onClick={() => { set(ids.includes(t.id) ? { topic: t.id } : { topic: t.id, around: t.id, path: undefined, domain: undefined, level: undefined }); setText('') }}>{t.name}<span>{domain(t.domain).name}</span></button></li>)}</ul>}
        </div>
      </div>
      <div className={g.stage}>
        <ReactFlowProvider><Canvas key={scope} ids={ids} picked={picked?.id} onPick={pick} states={states} r={r} next={nextTopics} only={(only || undefined) as never} /></ReactFlowProvider>
        {picked && <Detail t={picked} r={r} states={states} onClose={() => pick()} />}
        <ul className={g.legend}>{(['none', 'started', 'done', 'revise', 'mastered'] as LessonState[]).map((x) => <li key={x}><State state={x} /></li>)}<li className={g.legendNext}><i aria-hidden />Recommended now</li></ul>
      </div>
      <p className={g.status} role="status">{ids.length} topics.{outside > 0 && level === 0 ? ` ${outside} more lines come from topics that are not shown here.` : ''} Drag to move, use the buttons or Ctrl and the wheel to zoom.</p>
      <div className={g.below}>
        <Section title="How to read it"><p className="muted">Every box is a topic, every line says “this is needed for that”, and it reads from left to right. The lines come from the curriculum itself.</p></Section>
      {gaps.length > 0 && <Section title="Knowledge gaps"><p className="muted small">Topics that something you already began builds on, and that are open. Not every gap has to be closed.</p><ul className={s.rows}>{gaps.map((x) => <li key={x.topic.id}><Go to={`?around=${x.topic.id}&topic=${x.topic.id}`} className={s.row}><span><strong>{x.topic.name}</strong><span>Needed for {x.for.slice(0, 3).map((t) => t.name).join(', ')}{x.for.length > 3 ? ` and ${x.for.length - 3} more` : ''}</span></span></Go></li>)}</ul></Section>}
      </div>
      <Expand title="The same as a list"><ul className={g.list}>{layout(ids).nodes.map(({ topic: t }) => <li key={t.id}><Go className="link" to={topicHref(t)}>{t.name}</Go><State state={topicState(t, r, states)} /><span className="small muted">{t.prerequisites.length ? `Needs ${t.prerequisites.map((p) => getTopic(p.topic)!.name).join(', ')}` : 'Needs nothing before it'}</span></li>)}</ul></Expand>
    </>
  )
}
const scopeParams = (scope: string) => { const i = scope.indexOf(':'), kind = scope.slice(0, i), id = scope.slice(i + 1); return { path: undefined, around: undefined, domain: undefined, [kind]: id } }
