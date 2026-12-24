import '@xyflow/react/dist/base.css'
import { createContext, useContext, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { Background, BackgroundVariant, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { domain, domains, domainsIn, inSentence, relations, strata, type DomainId, type Relation } from '@/content'
import { connect, relationsOf } from '@/lib/atlas'
import { usePage } from '@/lib/hooks'
import { Button, ButtonLink, IconButton } from '@/components/ui/controls'
import s from './atlas.module.css'

/** Column order chosen by hand so that few relations cross. */
const order: Record<string, DomainId[]> = {
  matter: ['physics', 'electricity', 'semiconductors'],
  logic: ['digital-logic', 'computer-architecture'],
  code: ['embedded', 'programming', 'operating-systems'],
  connection: ['wireless', 'networking', 'security', 'data-centres'],
  machines: ['robotics', 'smart-devices', 'iot', 'ai-systems'],
}
const WIDTH = 1060
const ROW = 218
const Pick = createContext<{ selected?: DomainId; lit: Set<string>; pick: (id: DomainId) => void }>({ lit: new Set(), pick: () => {} })

function SubjectNode({ id }: NodeProps) {
  const { selected, lit, pick } = useContext(Pick)
  const d = domain(id as DomainId)
  const dim = lit.size > 0 && !lit.has(id)
  return (
    <button type="button" className={s.node} data-tone={d.stratum} data-selected={selected === id} data-dim={dim} aria-pressed={selected === id} onClick={() => pick(d.id)}>
      {/* Links climb from bottom to top. Subjects in the same layer connect sideways. */}
      <Handle id="in" type="target" position={Position.Bottom} isConnectable={false} />
      <Handle id="in-l" type="target" position={Position.Left} isConnectable={false} />
      <Handle id="in-r" type="target" position={Position.Right} isConnectable={false} />
      <i aria-hidden />{d.name}
      <Handle id="out" type="source" position={Position.Top} isConnectable={false} />
      <Handle id="out-l" type="source" position={Position.Left} isConnectable={false} />
      <Handle id="out-r" type="source" position={Position.Right} isConnectable={false} />
    </button>
  )
}
function LayerNode({ data }: NodeProps<Node<{ name: string }>>) {
  return <span className={s.layer}>{data.name}</span>
}
const nodeTypes = { subject: SubjectNode, layer: LayerNode }

const nodes: Node[] = strata.flatMap((layer, level) => {
  const row = order[layer.id]
  const y = (strata.length - 1 - level) * ROW
  return [
    { id: `layer-${layer.id}`, type: 'layer', position: { x: 0, y: y - 52 }, data: { name: layer.name }, initialWidth: 130, initialHeight: 36, draggable: false, selectable: false, focusable: false, domAttributes: { 'data-tone': layer.id } as never },
    ...row.map((id, i) => ({ id, type: 'subject', position: { x: ((i + 0.5) / row.length) * WIDTH - 108 + (level % 2 ? 14 : -8), y }, data: {}, focusable: false, initialWidth: 216, initialHeight: 66 })),
  ]
})

function sides({ from, to }: Relation) {
  const layer = domain(from).stratum
  if (domain(to).stratum !== layer) return { sourceHandle: 'out', targetHandle: 'in' }
  const rightwards = order[layer].indexOf(from) < order[layer].indexOf(to)
  return rightwards ? { sourceHandle: 'out-r', targetHandle: 'in-l' } : { sourceHandle: 'out-l', targetHandle: 'in-r' }
}

const sentence = (r: Relation) => <><strong>{domain(r.from).name}</strong> {r.verb} <strong>{inSentence(domain(r.to).name)}</strong>.</>

export function Component() {
  const [selected, setSelected] = useState<DomainId>()
  const [ends, setEnds] = useState<{ from: DomainId; to: DomainId }>()
  usePage('Technology atlas', [{ label: 'Technology atlas' }], undefined, selected && domain(selected).stratum)

  const route = ends && connect(ends.from, ends.to)
  const links = route ? route.links : selected ? relationsOf(selected) : []
  const lit = new Set<string>(route ? route.stops : selected ? [selected, ...links.flatMap((r) => [r.from, r.to])] : [])
  const pick = (id: DomainId) => { setEnds(undefined); setSelected(id === selected && !ends ? undefined : id) }

  const edges = useMemo<Edge[]>(() => relations.map((r) => {
    const on = links.includes(r)
    return { id: `${r.from}-${r.to}`, source: r.from, target: r.to, ...sides(r), focusable: false, animated: on, className: on ? s.edgeOn : lit.size ? s.edgeDim : s.edge, zIndex: on ? 1 : 0 }
  }), [selected, ends])

  const d = selected && domain(selected)
  const select = (label: string, key: 'from' | 'to') => (
    <label>{label}
      <select value={ends?.[key] ?? ''} onChange={(e) => setEnds({ from: 'physics', to: 'robotics', ...ends, [key]: e.target.value as DomainId })}>
        <option value="" disabled>Choose a subject</option>
        {strata.map((layer) => <optgroup key={layer.id} label={layer.name}>{domainsIn(layer.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
      </select>
    </label>
  )

  return (
    <div className={s.page}>
      <h1 className="sr-only">Technology atlas</h1>
      <div className={s.canvas}>
        <Pick value={{ selected: ends ? undefined : selected, lit, pick }}>
          <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: { x: '4%', y: '5%' } }} minZoom={0.3} maxZoom={1.8} nodesConnectable={false} nodesDraggable={false} onPaneClick={() => { setSelected(undefined); setEnds(undefined) }} aria-label={`${domains.length} subjects and how they connect`}>
            <Background variant={BackgroundVariant.Dots} gap={28} size={1} color="var(--line-strong)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </Pick>
      </div>
      <aside className={s.panel} data-tone={d?.stratum}>
        {route ? (
          <>
            <div className={s.panelHead}><h2>{route.links.length ? `${route.links.length} ${route.links.length === 1 ? 'step' : 'steps'} apart` : 'The same subject'}</h2><IconButton label="Close" onClick={() => setEnds(undefined)}><X size={18} /></IconButton></div>
            <ol className={s.chain}>{route.stops.map((id, i) => <li key={id} data-tone={domain(id).stratum}><button type="button" onClick={() => pick(id)}>{domain(id).name}</button>{route.links[i] && <p>{sentence(route.links[i])}</p>}</li>)}</ol>
          </>
        ) : d ? (
          <>
            <div className={s.panelHead}><h2>{d.name}</h2><IconButton label="Close" onClick={() => setSelected(undefined)}><X size={18} /></IconButton></div>
            <p className="muted">{d.summary}</p>
            <ul className={s.links}>{links.map((r) => { const other = r.from === d.id ? r.to : r.from; return <li key={other}><button type="button" onClick={() => pick(other)}>{sentence(r)}</button></li> })}</ul>
            <ButtonLink variant="primary" to={`/explore/${d.id}`}>Open this subject</ButtonLink>
          </>
        ) : (
          <>
            <h2>Every subject is part of another</h2>
            <p className="muted">Knowledge flows upwards here, from matter to machines. Choose a subject to see what it depends on and what depends on it.</p>
          </>
        )}
        <div className={s.finder}>
          <h3>How are two subjects connected?</h3>
          {select('From', 'from')}{select('To', 'to')}
          {!ends && <Button onClick={() => { setSelected(undefined); setEnds({ from: 'physics', to: 'ai-systems' }) }}>Try physics to AI</Button>}
        </div>
      </aside>
    </div>
  )
}
