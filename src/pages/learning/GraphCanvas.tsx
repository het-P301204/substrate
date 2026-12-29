import '@xyflow/react/dist/base.css'
import { useEffect, useMemo, useRef } from 'react'
import { Background, BackgroundVariant, Controls, Handle, Position, ReactFlow, useReactFlow, type Edge, type Node, type NodeProps } from '@xyflow/react'
import { domain, lessonsIn, unlocks, type Topic } from '@/content'
import { useReducedMotion } from '@/lib/hooks'
import { BOX, chain, layout } from '@/learning/graph'
import { covered, finished, type Records } from '@/learning/progress'
import { knowledgeGaps } from '@/learning/recommend'
import type { LessonState } from '@/learning/types'
import { stateNames } from '@/components/learning/parts'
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

export function Canvas({ ids, picked, onPick, states, r, next, only }: { ids: string[]; picked?: string; onPick: (id?: string) => void; states: Map<string, LessonState>; r: Records; next: Set<string>; only?: LessonState | 'next' | 'gap' }) {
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
      else if (at) { const zoom = first.current ? 0.85 : Math.max(0.7, flow.getZoom()); /* The panel lies over the right side, so the topic stands left of it. */ const x = at.x + BOX.w / 2 + (picked && W > 900 ? 180 / zoom : 0), y = at.y + BOX.h / 2, tall = h * zoom > H - 60; /* At first no room is wasted beside the beginning, and a graph that fits in height stands in the middle. */ void flow.setCenter(first.current && !picked ? Math.max(x, Math.min(...xs) + (W / 2 - 70) / zoom) : x, first.current && !picked && !tall ? Math.min(...ys) + h / 2 : y, { zoom, duration }) }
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
