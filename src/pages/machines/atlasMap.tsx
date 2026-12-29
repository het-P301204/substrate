import { createContext, useContext } from 'react'
import { Handle, Position, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { domain, getTopic, strata, unlocks, type DomainId, type Relation, type Thread, type Topic } from '@/content'
import s from '../atlas.module.css'

/* What the atlas is drawn from: its boxes, and where each of them stands. */

/** Column order chosen by hand so that few relations cross. */
const order: Record<string, DomainId[]> = {
  matter: ['electronics'],
  logic: ['computer-architecture', 'digital-logic'],
  code: ['operating-systems', 'embedded'],
  connection: ['infrastructure', 'security', 'networking', 'wireless'],
  machines: ['emerging', 'robotics', 'iot'],
}
const WIDTH = 1060
/** Room for the names of the layers, left of their domains. */
const MARGIN = 156
const ROW = 176
export const Pick = createContext<{ selected?: string; lit: Set<string>; pick: (id: string) => void }>({ lit: new Set(), pick: () => {} })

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
/** A layer is a band across the whole picture. Its domains lie on it. */
function LayerNode({ data }: NodeProps<Node<{ name: string }>>) {
  return <span className={s.layer}><i aria-hidden />{data.name}</span>
}
export const nodeTypes = { idea: IdeaNode, layer: LayerNode }
const band = (id: string, name: string, x: number, y: number, width: number, height: number): Node => ({ id: `layer-${id}`, type: 'layer', position: { x, y }, zIndex: -1, data: { name }, style: { width, height }, initialWidth: width, initialHeight: height, draggable: false, selectable: false, focusable: false, domAttributes: { 'data-tone': id } as never })
const node = (id: string, x: number, y: number): Node => ({ id, type: 'idea', position: { x, y }, data: {}, focusable: false, initialWidth: 216, initialHeight: 66 })

export const domainNodes: Node[] = strata.flatMap((layer, level) => {
  const row = order[layer.id]
  const y = (strata.length - 1 - level) * ROW
  return [
    band(layer.id, layer.name, -MARGIN, y - 35, WIDTH + MARGIN + 40, 136),
    ...row.map((id, i) => node(id, ((i + 0.5) / row.length) * WIDTH - 108 + (level % 2 ? 14 : -8), y)),
  ]
})
/** On a phone, two domains stand side by side at most, so that their names stay readable. */
export const narrowNodes: Node[] = [...strata].reverse().reduce<{ list: Node[]; y: number }>(({ list, y }, layer) => {
  const row = order[layer.id], height = 58 + Math.ceil(row.length / 2) * 96
  return { list: [...list, band(layer.id, layer.name, 0, y, 492, height), ...row.map((id, i) => node(id, 20 + (i % 2) * 236, y + 50 + Math.floor(i / 2) * 96))], y: y + height + 26 }
}, { list: [], y: 0 }).list

export function sides({ from, to }: Relation) {
  const layer = domain(from).stratum
  if (domain(to).stratum !== layer) return { sourceHandle: 'out', targetHandle: 'in' }
  const rightwards = order[layer].indexOf(from) < order[layer].indexOf(to)
  return rightwards ? { sourceHandle: 'out-r', targetHandle: 'in-l' } : { sourceHandle: 'out-l', targetHandle: 'in-r' }
}

const COLUMN = 250
const TIER = 150
/** The picture reaches behind the header, so it keeps clear of it. */
export const room = () => (innerWidth > 1240 ? { top: '68px', bottom: '20px', x: '20px' } as const : { x: '3%', y: '4%' } as const)
const link = (from: string, to: string, on: boolean): Edge => ({ id: `${from}-${to}`, source: from, target: to, sourceHandle: 'out', targetHandle: 'in', focusable: false, animated: on, className: on ? s.edgeOn : s.edge })
/** Lays topics out in centred rows of four, starting at `y` and moving away from the middle. */
const tiers = (list: string[], y: number, direction: 1 | -1) => list.map((id, i) => {
  const row = Math.floor(i / 4)
  const width = Math.min(4, list.length - row * 4)
  return node(id, ((i % 4) - (width - 1) / 2) * COLUMN, y + direction * row * TIER)
})

/** One topic: what it needs below, what it opens up above. */
export function around(t: Topic) {
  const needs = t.prerequisites.map((p) => p.topic)
  const next = unlocks(t.id).map((x) => x.id)
  return {
    nodes: [node(t.id, 0, 0), ...tiers(needs, TIER * 1.2, 1), ...tiers(next, -TIER * 1.2, -1)],
    edges: [...needs.map((id) => link(id, t.id, true)), ...next.map((id) => link(t.id, id, false))],
  }
}
/** A thread climbs from left to right. */
export const along = (thread: Thread) => ({
  nodes: thread.topics.map((id, i) => node(id, i * COLUMN * 0.8, -i * TIER)),
  edges: thread.topics.slice(1).map((id, i) => link(thread.topics[i], id, true)),
})
