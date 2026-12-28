import '@xyflow/react/dist/base.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Background, BackgroundVariant, Controls, Handle, Position, ReactFlow, ReactFlowProvider, useReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { useSearchParams } from 'react-router'
import { dependencies, domain, domains, getTopic, lessonsIn, levels, paths as crossings, topicHref, topics, topicsIn, topicsInPath, unlocks, type DomainId, type Level, type Topic } from '@/content'
import { usePage, useReducedMotion } from '@/lib/hooks'
import { useStore } from '@/lib/store'
import { normalise } from '@/lib/text'
import { itemOf } from '@/learning/catalogue'
import { around, BOX, chain, layout } from '@/learning/graph'
import { add, has } from '@/learning/paths'
import { blocking, covered, finished, lessonStates, type Records } from '@/learning/progress'
import { knowledgeGaps, recommend } from '@/learning/recommend'
import { useRecords } from '@/learning/records'
import { useLearning } from '@/learning/store'
import { getTrack, topicsOf, tracks } from '@/learning/tracks'
import type { LessonState } from '@/learning/types'
import { Choice, Field, Head, Section, State, stateNames } from '@/components/learning/parts'
import { Expand, toast } from '@/components/ui/blocks'
import { Button, ButtonLink } from '@/components/ui/controls'
import { Go } from '@/components/ui/Go'
import s from './learning.module.css'
import g from './graph.module.css'

/** One state for a whole topic, from its lessons and from what the learner said about it. */
export function topicState(t: Topic, r: Records, states: Map<string, LessonState>): LessonState {
  const own = lessonsIn(t.id).map((l) => states.get(l.id)!)
  if (own.some((x) => x === 'revise')) return 'revise'
  if (own.length && own.every((x) => x === 'mastered')) return 'mastered'
  if (covered(t, r)) return 'done'
  return r.topics[t.id] === 'started' || own.some((x) => finished(x) || x === 'started') ? 'started' : 'none'
}
type Box = Node<{ topic: Topic; state: LessonState; next: boolean; dim: boolean; picked: boolean }, 'topic'>
function TopicBox({ data: { topic, state, next, dim, picked } }: NodeProps<Box>) {
  return (
    <div className={g.box} data-tone={domain(topic.domain).stratum} data-state={state} data-next={next} data-dim={dim} data-picked={picked} style={{ width: BOX.w, height: BOX.h }}>
      <Handle type="target" position={Position.Left} isConnectable={false} /><i aria-hidden /><span>{topic.name}</span><Handle type="source" position={Position.Right} isConnectable={false} />
    </div>
  )
}
const nodeTypes = { topic: TopicBox }

function Canvas({ ids, picked, onPick, states, r, next, only }: { ids: string[]; picked?: string; onPick: (id?: string) => void; states: Map<string, LessonState>; r: Records; next: Set<string>; only?: LessonState | 'next' | 'gap' }) {
  const flow = useReactFlow(), still = useReducedMotion(), graph = useMemo(() => layout(ids), [ids]), way = useMemo(() => (picked ? chain(picked) : undefined), [picked]), gaps = useMemo(() => new Set(knowledgeGaps(r).map((x) => x.topic.id)), [r])
  const after = useMemo(() => new Set(picked ? unlocks(picked).map((t) => t.id) : []), [picked])
  const nodes = useMemo(() => graph.nodes.map(({ topic, x, y }): Box => {
    const state = topicState(topic, r, states), fits = !only || (only === 'next' ? next.has(topic.id) : only === 'gap' ? gaps.has(topic.id) : only === state)
    return { id: topic.id, type: 'topic', position: { x, y }, initialWidth: BOX.w, initialHeight: BOX.h, draggable: false, connectable: false, selectable: true, ariaLabel: `${topic.name}, ${domain(topic.domain).name}, ${stateNames[state].toLowerCase()}${next.has(topic.id) ? ', recommended' : ''}`, data: { topic, state, next: next.has(topic.id), picked: topic.id === picked, dim: !fits || (!!way && !way.has(topic.id) && !after.has(topic.id)) } }
  }), [graph, r, states, next, picked, way, after, only, gaps])
  const edges = useMemo(() => graph.edges.map((e): Edge => { const on = !!way && (way.has(e.to) || e.from === picked); return { id: `${e.from}>${e.to}`, source: e.from, target: e.to, className: on ? g.on : way ? g.off : g.line, focusable: false, zIndex: on ? 1 : 0 } }), [graph, way, picked])
  // Everything is shown when it stays readable. A larger graph opens at what matters now: the chosen topic, a recommended one, or the beginning. The button below fits it all.
  const box = useRef<HTMLDivElement>(null), first = useRef(true)
  useEffect(() => { first.current = true }, [ids])
  useEffect(() => {
    const id = setTimeout(() => {
      if (!box.current || !graph.nodes.length) return
      const xs = graph.nodes.map((n) => n.x), ys = graph.nodes.map((n) => n.y), w = Math.max(...xs) - Math.min(...xs) + BOX.w, h = Math.max(...ys) - Math.min(...ys) + BOX.h, { clientWidth: W, clientHeight: H } = box.current, duration = still || first.current ? 0 : 350
      const fits = Math.min((W - 40) / w, (H - 40) / h), at = graph.nodes.find((n) => n.topic.id === picked) ?? (first.current ? graph.nodes.find((n) => next.has(n.topic.id)) ?? graph.nodes[0] : undefined)
      if (first.current && fits >= 0.7) void flow.fitView({ padding: 0.06, maxZoom: 1.15, duration })
      else if (at) void flow.setCenter(at.x + BOX.w / 2, at.y + BOX.h / 2, { zoom: first.current ? 0.85 : Math.max(0.7, flow.getZoom()), duration })
      first.current = false
    }, 60)
    return () => clearTimeout(id)
  }, [graph, picked, flow, still])
  return (
    <div ref={box} className={g.canvas}>
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} minZoom={0.12} maxZoom={1.8} nodesDraggable={false} nodesConnectable={false} onlyRenderVisibleElements onNodeClick={(_, n) => onPick(n.id)} onPaneClick={() => onPick()} preventScrolling={false} zoomOnScroll={false} zoomActivationKeyCode="Control" zoomOnPinch panOnDrag aria-label="Topics and what they build on"
        /* The keyboard chooses a box too, and that arrives only here. */
        onNodesChange={(changes) => { const n = changes.applyTo(nodes).find((x) => x.selected && x.id !== picked); if (n) onPick(n.id) }} deleteKeyCode={null} selectionKeyCode={null} multiSelectionKeyCode={null}>
        <Background variant={BackgroundVariant.Dots} gap={26} size={1} color="var(--line)" /><Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}

function Detail({ t, r, states }: { t: Topic; r: Records; states: Map<string, LessonState> }) {
  const setTopic = useStore((x) => x.setTopic), { skip, put } = useLearning(), open = blocking(t, r), after = unlocks(t.id), ls = lessonsIn(t.id), path = r.paths.find((p) => p.id === r.current), skipped = r.skipped.includes(t.id), kind = ls.length ? 'lesson' : 'topic', ref = ls[0]?.id ?? t.id
  const link = (x: Topic, why?: string) => <li key={x.id}><Go to={`?topic=${x.id}`} replace preventScrollReset><strong>{x.name}</strong>{why && <span>because {why}</span>}</Go><State state={topicState(x, r, states)} /></li>
  return (
    <section className={g.detail} data-tone={domain(t.domain).stratum} aria-label={t.name}>
      <p className="small muted">{domain(t.domain).name}, {levels[t.level].name.toLowerCase()}</p>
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
      <Head title="Knowledge graph">Every box is a topic, every line says “this is needed for that”, and it reads from left to right. The lines come from the curriculum itself.</Head>
      <div className={s.fields}>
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
      <p className="small muted" role="status" style={{ margin: 'var(--s4) 0 var(--s3)' }}>{ids.length} topics.{outside > 0 && level === 0 ? ` ${outside} more lines come from topics that are not shown here.` : ''} Drag to move, use the buttons or Ctrl and the wheel to zoom.</p>
      <div className={g.stage}>
        <ReactFlowProvider><Canvas key={scope} ids={ids} picked={picked?.id} onPick={pick} states={states} r={r} next={nextTopics} only={(only || undefined) as never} /></ReactFlowProvider>
        {picked && <Detail t={picked} r={r} states={states} />}
      </div>
      <ul className={g.legend}>{(['none', 'started', 'done', 'revise', 'mastered'] as LessonState[]).map((x) => <li key={x}><State state={x} /></li>)}<li className={g.legendNext}><i aria-hidden />Recommended now</li></ul>
      {gaps.length > 0 && <Section title="Knowledge gaps"><p className="muted small" style={{ marginBottom: 'var(--s3)', maxWidth: '62ch' }}>Topics that something you already began builds on, and that are open. Not every gap has to be closed.</p><ul className={s.rows}>{gaps.map((x) => <li key={x.topic.id}><Go to={`?around=${x.topic.id}&topic=${x.topic.id}`} className={s.row}><span><strong>{x.topic.name}</strong><span>Needed for {x.for.slice(0, 3).map((t) => t.name).join(', ')}{x.for.length > 3 ? ` and ${x.for.length - 3} more` : ''}</span></span></Go></li>)}</ul></Section>}
      <Expand title="The same as a list"><ul className={g.list}>{layout(ids).nodes.map(({ topic: t }) => <li key={t.id}><Go className="link" to={topicHref(t)}>{t.name}</Go><State state={topicState(t, r, states)} /><span className="small muted">{t.prerequisites.length ? `Needs ${t.prerequisites.map((p) => getTopic(p.topic)!.name).join(', ')}` : 'Needs nothing before it'}</span></li>)}</ul></Expand>
    </>
  )
}
const scopeParams = (scope: string) => { const i = scope.indexOf(':'), kind = scope.slice(0, i), id = scope.slice(i + 1); return { path: undefined, around: undefined, domain: undefined, [kind]: id } }
