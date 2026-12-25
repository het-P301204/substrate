import '@xyflow/react/dist/base.css'
import { createContext, useContext, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { Background, BackgroundVariant, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { useSearchParams } from 'react-router'
import { allBefore, domain, domains, domainsIn, getTopic, inSentence, relations, strata, threads, topic, topicHref, topics, topicsIn, unlocks, type DomainId, type Relation, type Thread, type Topic } from '@/content'
import { connect, relationsOf } from '@/lib/atlas'
import { usePage } from '@/lib/hooks'
import { Button, ButtonLink, IconButton, Segmented } from '@/components/ui/controls'
import s from './atlas.module.css'

/** Column order chosen by hand so that few relations cross. */
const order: Record<string, DomainId[]> = {
  matter: ['electronics'],
  logic: ['computer-architecture', 'digital-logic'],
  code: ['operating-systems', 'embedded'],
  connection: ['infrastructure', 'security', 'networking', 'wireless'],
  machines: ['emerging', 'robotics', 'iot'],
}
const WIDTH = 1060
const ROW = 218
const Pick = createContext<{ selected?: string; lit: Set<string>; pick: (id: string) => void }>({ lit: new Set(), pick: () => {} })

/** A domain, or a topic when the atlas is zoomed in. Ids never overlap. */
function IdeaNode({ id }: NodeProps) {
  const { selected, lit, pick } = useContext(Pick)
  const t = getTopic(id)
  const d = t ? domain(t.domain) : domain(id as DomainId)
  const dim = lit.size > 0 && !lit.has(id)
  return (
    <button type="button" className={s.node} data-tone={d.stratum} data-selected={selected === id} data-dim={dim} aria-pressed={selected === id} onClick={() => pick(id)}>
      {/* Links climb from bottom to top. Domains in the same layer connect sideways. */}
      <Handle id="in" type="target" position={Position.Bottom} isConnectable={false} />
      <Handle id="in-l" type="target" position={Position.Left} isConnectable={false} />
      <Handle id="in-r" type="target" position={Position.Right} isConnectable={false} />
      <i aria-hidden />{(t ?? d).name}
      <Handle id="out" type="source" position={Position.Top} isConnectable={false} />
      <Handle id="out-l" type="source" position={Position.Left} isConnectable={false} />
      <Handle id="out-r" type="source" position={Position.Right} isConnectable={false} />
    </button>
  )
}
function LayerNode({ data }: NodeProps<Node<{ name: string }>>) {
  return <span className={s.layer}>{data.name}</span>
}
const nodeTypes = { idea: IdeaNode, layer: LayerNode }

const domainNodes: Node[] = strata.flatMap((layer, level) => {
  const row = order[layer.id]
  const y = (strata.length - 1 - level) * ROW
  return [
    { id: `layer-${layer.id}`, type: 'layer', position: { x: 0, y: y - 52 }, data: { name: layer.name }, initialWidth: 130, initialHeight: 36, draggable: false, selectable: false, focusable: false, domAttributes: { 'data-tone': layer.id } as never },
    ...row.map((id, i) => ({ id, type: 'idea', position: { x: ((i + 0.5) / row.length) * WIDTH - 108 + (level % 2 ? 14 : -8), y }, data: {}, focusable: false, initialWidth: 216, initialHeight: 66 })),
  ]
})

function sides({ from, to }: Relation) {
  const layer = domain(from).stratum
  if (domain(to).stratum !== layer) return { sourceHandle: 'out', targetHandle: 'in' }
  const rightwards = order[layer].indexOf(from) < order[layer].indexOf(to)
  return rightwards ? { sourceHandle: 'out-r', targetHandle: 'in-l' } : { sourceHandle: 'out-l', targetHandle: 'in-r' }
}

const sentence = (r: Relation) => <><strong>{domain(r.from).name}</strong> {r.verb} <strong>{inSentence(domain(r.to).name)}</strong>.</>

const COLUMN = 250
const TIER = 150
const node = (id: string, x: number, y: number): Node => ({ id, type: 'idea', position: { x, y }, data: {}, focusable: false, initialWidth: 216, initialHeight: 66 })
const link = (from: string, to: string, on: boolean): Edge => ({ id: `${from}-${to}`, source: from, target: to, sourceHandle: 'out', targetHandle: 'in', focusable: false, animated: on, className: on ? s.edgeOn : s.edge })
/** Lays topics out in centred rows of four, starting at `y` and moving away from the middle. */
const tiers = (list: string[], y: number, direction: 1 | -1) => list.map((id, i) => {
  const row = Math.floor(i / 4)
  const width = Math.min(4, list.length - row * 4)
  return node(id, ((i % 4) - (width - 1) / 2) * COLUMN, y + direction * row * TIER)
})

/** One topic: what it needs below, what it opens up above. */
function around(t: Topic) {
  const needs = t.prerequisites.map((p) => p.topic)
  const next = unlocks(t.id).map((x) => x.id)
  return {
    nodes: [node(t.id, 0, 0), ...tiers(needs, TIER * 1.2, 1), ...tiers(next, -TIER * 1.2, -1)],
    edges: [...needs.map((id) => link(id, t.id, true)), ...next.map((id) => link(t.id, id, false))],
  }
}
/** A thread climbs from left to right. */
const along = (thread: Thread) => ({
  nodes: thread.topics.map((id, i) => node(id, i * COLUMN * 0.8, -i * TIER)),
  edges: thread.topics.slice(1).map((id, i) => link(thread.topics[i], id, true)),
})

function TopicView() {
  const [params, setParams] = useSearchParams()
  const thread = threads.find((x) => x.id === params.get('thread'))
  const t = getTopic(params.get('topic') ?? '') ?? (thread ? undefined : topic('logic-gates'))
  usePage('Technology atlas', [{ label: 'Technology atlas' }], undefined, t && domain(t.domain).stratum)
  const graph = useMemo(() => (t ? around(t) : along(thread!)), [t, thread])
  const show = (id: string) => setParams({ topic: id }, { replace: false })
  const later = t ? topics.filter((x) => allBefore(x.id).has(t.id)).length : 0
  return (
    <>
      <div className={s.canvas}>
        <Pick value={{ selected: t?.id, lit: new Set(), pick: show }}>
          <ReactFlow key={t?.id ?? thread!.id} nodes={graph.nodes} edges={graph.edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: { x: '4%', y: '5%' }, maxZoom: 1.1 }} minZoom={0.2} maxZoom={1.8} nodesConnectable={false} nodesDraggable={false} aria-label={t ? `${t.name}, what it needs and what it opens up` : thread!.name}>
            <Background variant={BackgroundVariant.Dots} gap={28} size={1} color="var(--line-strong)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </Pick>
      </div>
      <aside className={s.panel} data-tone={t ? domain(t.domain).stratum : undefined}>
        <ViewSwitch />
        {t ? (
          <>
            <h2>{t.name}</h2>
            <p className="muted">{t.summary}</p>
            {t.prerequisites.length > 0
              ? <ul className={s.links}>{t.prerequisites.map((p) => <li key={p.topic}><button type="button" onClick={() => show(p.topic)}>Needs <strong>{inSentence(topic(p.topic).name)}</strong>, because {p.why}.</button></li>)}</ul>
              : <p>It needs nothing first.</p>}
            <p className="muted">{later ? `${later} later ${later === 1 ? 'topic builds' : 'topics build'} on it, directly or further along.` : 'Nothing here builds on it yet.'}</p>
            <ButtonLink variant="primary" to={topicHref(t)}>Open this topic</ButtonLink>
          </>
        ) : (
          <>
            <h2>{thread!.name}</h2>
            <p className="muted">{thread!.summary}</p>
            <ol className={s.chain}>{thread!.topics.map((id) => <li key={id} data-tone={domain(topic(id).domain).stratum}><button type="button" onClick={() => show(id)}>{topic(id).name}</button><p>{topic(id).summary}</p></li>)}</ol>
          </>
        )}
        <div className={s.finder}>
          <label>Topic
            <select value={t?.id ?? ''} onChange={(e) => show(e.target.value)}>
              <option value="" disabled>Choose a topic</option>
              {domains.map((d) => <optgroup key={d.id} label={d.name}>{topicsIn(d.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
            </select>
          </label>
          <h3>Follow one idea upwards</h3>
          <ul className={s.threads}>{threads.map((x) => <li key={x.id}><button type="button" aria-pressed={x === thread && !t} onClick={() => setParams({ thread: x.id })}>{x.name}</button></li>)}</ul>
        </div>
      </aside>
    </>
  )
}

function ViewSwitch() {
  const [params, setParams] = useSearchParams()
  const near = params.has('topic') || params.has('thread')
  return <Segmented label="Show" value={near ? 'topics' : 'domains'} onChange={(v) => setParams(v === 'topics' ? { topic: 'logic-gates' } : {})} options={[{ value: 'domains', label: 'Domains' }, { value: 'topics', label: 'Topics' }]} />
}

function DomainView() {
  const [selected, setSelected] = useState<DomainId>()
  const [ends, setEnds] = useState<{ from: DomainId; to: DomainId }>()
  usePage('Technology atlas', [{ label: 'Technology atlas' }], undefined, selected && domain(selected).stratum)

  const route = ends && connect(ends.from, ends.to)
  const links = route ? route.links : selected ? relationsOf(selected) : []
  const lit = new Set<string>(route ? route.stops : selected ? [selected, ...links.flatMap((r) => [r.from, r.to])] : [])
  const pick = (id: string) => { setEnds(undefined); setSelected(id === selected && !ends ? undefined : id as DomainId) }

  const edges = useMemo<Edge[]>(() => relations.map((r) => {
    const on = links.includes(r)
    return { id: `${r.from}-${r.to}`, source: r.from, target: r.to, ...sides(r), focusable: false, animated: on, className: on ? s.edgeOn : lit.size ? s.edgeDim : s.edge, zIndex: on ? 1 : 0 }
  }), [selected, ends])

  const d = selected && domain(selected)
  const select = (label: string, key: 'from' | 'to') => (
    <label>{label}
      <select value={ends?.[key] ?? ''} onChange={(e) => setEnds({ from: 'electronics', to: 'robotics', ...ends, [key]: e.target.value as DomainId })}>
        <option value="" disabled>Choose a domain</option>
        {strata.map((layer) => <optgroup key={layer.id} label={layer.name}>{domainsIn(layer.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
      </select>
    </label>
  )

  return (
    <>
      <div className={s.canvas}>
        <Pick value={{ selected: ends ? undefined : selected, lit, pick }}>
          <ReactFlow nodes={domainNodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: { x: '4%', y: '5%' } }} minZoom={0.3} maxZoom={1.8} nodesConnectable={false} nodesDraggable={false} onPaneClick={() => { setSelected(undefined); setEnds(undefined) }} aria-label={`${domains.length} domains and how they connect`}>
            <Background variant={BackgroundVariant.Dots} gap={28} size={1} color="var(--line-strong)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </Pick>
      </div>
      <aside className={s.panel} data-tone={d?.stratum}>
        <ViewSwitch />
        {route ? (
          <>
            <div className={s.panelHead}><h2>{route.links.length ? `${route.links.length} ${route.links.length === 1 ? 'step' : 'steps'} apart` : 'The same domain'}</h2><IconButton label="Close" onClick={() => setEnds(undefined)}><X size={18} /></IconButton></div>
            <ol className={s.chain}>{route.stops.map((id, i) => <li key={id} data-tone={domain(id).stratum}><button type="button" onClick={() => pick(id)}>{domain(id).name}</button>{route.links[i] && <p>{sentence(route.links[i])}</p>}</li>)}</ol>
          </>
        ) : d ? (
          <>
            <div className={s.panelHead}><h2>{d.name}</h2><IconButton label="Close" onClick={() => setSelected(undefined)}><X size={18} /></IconButton></div>
            <p className="muted">{d.summary}</p>
            <ul className={s.links}>{links.map((r) => { const other = r.from === d.id ? r.to : r.from; return <li key={other}><button type="button" onClick={() => pick(other)}>{sentence(r)}</button></li> })}</ul>
            <ButtonLink variant="primary" to={`/explore/${d.id}`}>Open this domain</ButtonLink>
          </>
        ) : (
          <>
            <h2>Every domain is part of another</h2>
            <p className="muted">Knowledge flows upwards here, from matter to machines. Choose a domain to see what it depends on and what depends on it.</p>
          </>
        )}
        <div className={s.finder}>
          <h3>How are two domains connected?</h3>
          {select('From', 'from')}{select('To', 'to')}
          {!ends && <Button onClick={() => { setSelected(undefined); setEnds({ from: 'electronics', to: 'infrastructure' }) }}>Try electronics to servers</Button>}
        </div>
      </aside>
    </>
  )
}

export function Component() {
  const [params] = useSearchParams()
  return (
    <div className={s.page}>
      <h1 className="sr-only">Technology atlas</h1>
      {params.has('topic') || params.has('thread') ? <TopicView /> : <DomainView />}
    </div>
  )
}
