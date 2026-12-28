import '@xyflow/react/dist/base.css'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Background, BackgroundVariant, ConnectionLineType, ConnectionMode, Controls, getSmoothStepPath, Handle, Position, ReactFlow, ReactFlowProvider, useNodesInitialized, useReactFlow, useUpdateNodeInternals, type Connection, type Edge, type EdgeProps, type Node, type NodeProps } from '@xyflow/react'
import { Copy, Redo2, RotateCw, Trash2, Undo2 } from 'lucide-react'
import { useStore as useZustand } from 'zustand'
import { createStore, type StoreApi } from 'zustand/vanilla'
import { useReducedMotion } from '@/lib/hooks'
import { toast } from '@/components/ui/blocks'
import { IconButton } from '@/components/ui/controls'
import { add, change, connect, MOST, nextId, placePin, remove, settings, setValue, sizeOf, wireId } from './board'
import type { Board, End, Item, Kind, Kinds, Settings, Value } from './types'
import s from './board.module.css'

/** How a wire looks right now. `flow` is a speed from −1 to 1; its sign is the direction. */
export interface WireLook { tone?: 'amber' | 'mint' | 'cyan' | 'rose'; flow?: number; title?: string; on?: boolean }
/** Something travelling along one wire, from one of its parts. */
export interface Traveller { wire: string; from: string; tone: string; key: string | number }
export interface Live { items: Record<string, unknown>; wires: Record<string, WireLook>; traveller?: Traveller; marks?: Record<End, 'red' | 'black' | 'one' | 'two'> }
/** Everything that changes many times a second goes through here, so that only the affected parts are drawn again. */
export type LiveStore = StoreApi<Live>
export const createLive = (): LiveStore => createStore<Live>(() => ({ items: {}, wires: {} }))

export interface Drawing<L = unknown> { item: Item; set: Settings; live: L | undefined; /** Changes a setting, as pressing a switch does. */ act: (key: string, value: Value) => void }
export type Draw = (d: Drawing<never>) => ReactNode

interface Bench { kinds: Kinds; draw: Record<string, Draw>; live: LiveStore; act: (id: string, key: string, value: Value) => void; caption?: (item: Item, set: Settings) => string | undefined; onPin?: (end: End) => void }
const Context = createContext<Bench | null>(null)
const useBench = () => useContext(Context)!
const full = () => toast('This bench is full. Remove something to make room.')
type PartNode = Node<{ item: Item }, 'part'>

const sides = { l: Position.Left, r: Position.Right, t: Position.Top, b: Position.Bottom }
/** Turns a drawing the same way `placePin` turns its terminals. */
const turned = (k: Kind, turn: number) => ['', `translate(${k.h} 0) rotate(90)`, `translate(${k.w} ${k.h}) rotate(180)`, `translate(0 ${k.w}) rotate(-90)`][turn % 4]

function Part({ data: { item }, selected }: NodeProps<PartNode>) {
  const { kinds, draw, live, act, caption, onPin } = useBench()
  const kind = kinds[item.kind], turn = item.turn ?? 0
  const now = useZustand(live, (state) => state.items[item.id])
  const marks = useZustand(live, (state) => state.marks)
  const update = useUpdateNodeInternals()
  useEffect(() => update(item.id), [turn, item.id, update])
  const { w, h } = sizeOf(kind, turn)
  const set = settings(item, kind)
  const note = caption?.(item, set)
  // The label goes to a side without terminals.
  const taken = new Set(kind.pins.map((p) => placePin(kind, p, turn).side))
  const free = (['b', 't', 'r', 'l'] as const).find((x) => !taken.has(x)) ?? 'corner'
  return (
    <div className={s.part} data-selected={selected} style={{ width: w, height: h }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="art" aria-hidden>
        <g transform={turned(kind, turn)}>{draw[item.kind]({ item, set, live: now as never, act: (key, value) => act(item.id, key, value) })}</g>
      </svg>
      <span className={s.label} data-side={free}><b>{item.id}</b>{note && ` ${note}`}</span>
      {kind.pins.map((pin) => {
        const at = placePin(kind, pin, turn), end = `${item.id}.${pin.id}`
        return <Handle key={pin.id} id={pin.id} type="source" position={sides[at.side]} className={s.pin} data-mark={marks?.[end]} role="img" title={`${item.id}, ${pin.name}`} aria-label={`${item.id}, ${pin.name}`}
          style={{ left: at.x, top: at.y, right: 'auto', bottom: 'auto', transform: 'translate(-50%, -50%)' }} onClickCapture={onPin && ((e) => { e.stopPropagation(); onPin(end) })} />
      })}
    </div>
  )
}

function Cable({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, selected, source, data }: EdgeProps<Edge<{ lane: number }>>) {
  const { live } = useBench()
  const look = useZustand(live, (state) => state.wires[id])
  const traveller = useZustand(live, (state) => (state.traveller?.wire === id ? state.traveller : undefined))
  const still = useReducedMotion()
  const [d, x, y] = getSmoothStepPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, borderRadius: 7, offset: 12 + (data?.lane ?? 0) * 7 })
  const flow = look?.flow ?? 0, speed = Math.abs(flow)
  const back = traveller && traveller.from !== source
  return (
    <g className={s.cable} data-tone-name={look?.tone} data-on={look?.on || speed > 0} data-selected={selected}>
      <path d={d} className={s.hit} />
      <path d={d} className={s.wire}>{look?.title && <title>{look.title}</title>}</path>
      {speed > 0 && !still && <path d={d} className={s.current} style={{ animationDuration: `${(1.9 - 1.6 * Math.min(1, speed)).toFixed(2)}s`, animationDirection: flow < 0 ? 'reverse' : 'normal' }} />}
      {traveller && (still
        ? <circle cx={x} cy={y} r="8" className={s.traveller} style={{ fill: traveller.tone }} />
        : <circle key={traveller.key} r="8" className={s.traveller} style={{ fill: traveller.tone }}><animateMotion path={d} dur="0.6s" fill="freeze" calcMode="linear" keyPoints={back ? '1;0' : '0;1'} keyTimes="0;1" /></circle>)}
    </g>
  )
}
const nodeTypes = { part: Part }
const edgeTypes = { cable: Cable }
const parse = (c: Pick<Connection, 'source' | 'sourceHandle' | 'target' | 'targetHandle'>): [End, End] => [`${c.source}.${c.sourceHandle}`, `${c.target}.${c.targetHandle}`]

export interface BoardProps {
  board: Board
  /** `key` names what is being changed, so that quick changes to one thing are undone together. */
  onChange: (board: Board, key?: string) => void
  kinds: Kinds
  draw: Record<string, Draw>
  live: LiveStore
  label: string
  palette?: string[]
  caption?: Bench['caption']
  selected?: string
  onSelect: (id: string | undefined) => void
  /** While set, choosing a terminal calls this instead of starting a wire. */
  onPin?: (end: End) => void
  undo?: () => void
  redo?: () => void
  /** Controls placed above the canvas. */
  children?: ReactNode
  tall?: boolean
  /** Each terminal holds one wire only, as a network socket does. */
  single?: boolean
}

function Canvas({ board, onChange, kinds, draw, live, label, palette, caption, selected, onSelect, onPin, undo, redo, children, tall, single }: BoardProps) {
  const flow = useReactFlow<PartNode>()
  const box = useRef<HTMLDivElement>(null)
  const latest = useRef(board)
  latest.current = board
  const dragging = useRef(false)
  const asNodes = (old: PartNode[]): PartNode[] => board.items.map((item) => { const { w, h } = sizeOf(kinds[item.kind], item.turn); return { ...old.find((n) => n.id === item.id), id: item.id, type: 'part' as const, position: { x: item.x, y: item.y }, data: { item }, selected: item.id === selected, initialWidth: w, initialHeight: h, ariaLabel: `${kinds[item.kind].name} ${item.id}` } })
  /** Wires from neighbouring terminals leave at different distances, so that they do not lie on top of each other. */
  const lane = (id: string, pin: string) => { const kind = kinds[board.items.find((i) => i.id === id)?.kind ?? '']; const k = kind?.pins.findIndex((x) => x.id === pin) ?? 0; return kind && kind.pins.length > 2 && kind.pins.length < 8 ? Math.max(0, k) % 4 : 0 }
  const asEdges = (old: Edge[]): Edge[] => board.wires.map((w) => {
    const [[a, p], [b, q]] = w.map((end) => { const dot = end.lastIndexOf('.'); return [end.slice(0, dot), end.slice(dot + 1)] })
    const id = wireId(w)
    return { ...old.find((e) => e.id === id), id, type: 'cable', data: { lane: lane(a, p) + lane(b, q) }, source: a, sourceHandle: p, target: b, targetHandle: q, ariaLabel: `Wire from ${w[0]} to ${w[1]}` }
  })
  const [nodes, setNodes] = useState<PartNode[]>(() => asNodes([]))
  // Several changes can arrive before the next drawing, so they start from here.
  const nodesNow = useRef(nodes)
  const putNodes = (next: PartNode[]) => { nodesNow.current = next; setNodes(next) }
  const [edges, setEdges] = useState<Edge[]>(() => asEdges([]))
  useEffect(() => putNodes(asNodes(nodesNow.current)), [board.items, selected, kinds])
  useEffect(() => setEdges(asEdges), [board.wires])
  // Everything is in view when the bench opens. After that, the view belongs to the learner.
  const ready = useNodesInitialized(), fitted = useRef(false)
  useEffect(() => { if (ready && !fitted.current) { fitted.current = true; void flow.fitView({ padding: '9%', maxZoom: 1.25 }) } }, [ready, flow])

  const settle = (list: PartNode[]) => {
    let next = latest.current
    for (const n of list) { const item = next.items.find((i) => i.id === n.id); if (item && (item.x !== n.position.x || item.y !== n.position.y)) next = change(next, n.id, { x: Math.round(n.position.x), y: Math.round(n.position.y) }) }
    if (next !== latest.current) onChange(next, 'move')
  }
  const place = useCallback((kindId: string, at?: { x: number; y: number }) => {
    const kind = kinds[kindId], frame = box.current!.getBoundingClientRect(), now = latest.current
    const spot = flow.screenToFlowPosition(at ?? { x: frame.left + frame.width / 2, y: frame.top + frame.height / 2 })
    let x = Math.round((spot.x - kind.w / 2) / 10) * 10, y = Math.round((spot.y - kind.h / 2) / 10) * 10
    // Do not hide a new part behind one that is already there.
    while (!at && now.items.some((i) => Math.abs(i.x - x) < 40 && Math.abs(i.y - y) < 40)) { x += 40; y += 40 }
    if (now.items.length >= MOST.items) { full(); return }
    const id = nextId(now, kind)
    onChange(add(now, { id, kind: kindId, x, y }))
    onSelect(id)
  }, [flow, kinds, onChange, onSelect])

  const item = board.items.find((i) => i.id === selected)
  const wire = edges.find((e) => e.selected)
  const erase = () => { box.current!.focus({ preventScroll: true }); if (item) { onChange(remove(board, [item.id])); onSelect(undefined) } else if (wire) onChange(remove(board, [], [wire.id])) }
  const rotate = () => item && kinds[item.kind].turns !== false && onChange(change(board, item.id, { turn: ((item.turn ?? 0) + 1) % 4 }))
  const copy = () => { if (!item) return; if (board.items.length >= MOST.items) { full(); return } const id = nextId(board, kinds[item.kind]); onChange(add(board, { ...item, id, x: item.x + 40, y: item.y + 40, set: { ...item.set } })); onSelect(id) }
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, select, textarea')) return
    const key = e.key.toLowerCase(), command = e.ctrlKey || e.metaKey
    if (command && key === 'z') { e.preventDefault(); (e.shiftKey ? redo : undo)?.() }
    else if (command && key === 'y') { e.preventDefault(); redo?.() }
    else if (key === 'r' && !command) rotate()
    else if (key === 'escape') onSelect(undefined)
  }
  const bench = useMemo<Bench>(() => ({ kinds, draw, live, caption, onPin, act: (id, key, value) => onChange(setValue(latest.current, id, key, value), `${id}.${key}`) }), [kinds, draw, live, caption, onPin, onChange])
  const offered = palette ?? Object.keys(kinds)
  const groups = [...new Set(offered.map((id) => kinds[id].group))]
  const [group, setGroup] = useState(groups[0])
  const shown = offered.length > 9 ? offered.filter((id) => kinds[id].group === group) : offered

  return (
    <div className={s.editor} onKeyDown={onKey}>
      <div className={s.bar}>
        {children}
        <span className={s.tools}>
          <IconButton label="Undo" disabled={!undo} onClick={undo}><Undo2 size={17} strokeWidth={1.75} /></IconButton>
          <IconButton label="Redo" disabled={!redo} onClick={redo}><Redo2 size={17} strokeWidth={1.75} /></IconButton>
          <IconButton label="Turn the selected part (R)" disabled={!item || kinds[item.kind].turns === false} onClick={rotate}><RotateCw size={17} strokeWidth={1.75} /></IconButton>
          <IconButton label="Copy the selected part" disabled={!item} onClick={copy}><Copy size={16} strokeWidth={1.75} /></IconButton>
          <IconButton label={wire && !item ? 'Remove the selected wire (Delete)' : 'Remove the selected part (Delete)'} disabled={!item && !wire} onClick={erase}><Trash2 size={17} strokeWidth={1.75} /></IconButton>
        </span>
      </div>
      {offered.length > 0 && (
        <div className={s.palette}>
          {offered.length > 9 && <div className={s.groups} role="group" aria-label="Kinds of parts">{groups.map((g) => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}</div>}
          <ul aria-label="Parts to add">
            {shown.map((id) => {
              const k = kinds[id], scale = Math.min(44 / k.w, 30 / k.h, 0.62)
              return <li key={id}><button type="button" title={k.about} draggable onDragStart={(e) => { e.dataTransfer.setData('text/x-part', id); e.dataTransfer.effectAllowed = 'copy' }} onClick={() => place(id)}>
                {/* Some drawings hold a switch of their own. In the list of parts they are pictures only. */}
                <span inert style={{ display: 'contents' }}><svg width={k.w * scale} height={k.h * scale} viewBox={`0 0 ${k.w} ${k.h}`} className="art">{draw[id]({ item: { id: '', kind: id, x: 0, y: 0 }, set: settings({ id: '', kind: id, x: 0, y: 0 }, k), live: undefined, act: () => {} })}</svg></span>{k.name}
              </button></li>
            })}
          </ul>
        </div>
      )}
      <div ref={box} tabIndex={-1} className={s.canvas} data-tall={tall} data-picking={!!onPin}
        onDragOver={(e) => { if (e.dataTransfer.types.includes('text/x-part')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' } }}
        onDrop={(e) => { const id = e.dataTransfer.getData('text/x-part'); if (id && offered.includes(id)) { e.preventDefault(); place(id, { x: e.clientX, y: e.clientY }) } }}>
        <Context value={bench}>
          <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes} aria-label={label}
            onNodesChange={(changes) => {
              const before = new Map(nodesNow.current.map((n) => [n.id, !!n.selected])), next = changes.applyTo(nodesNow.current)
              putNodes(next)
              // The keyboard can choose a part too, and that arrives only here.
              if (next.some((n) => !!n.selected !== before.get(n.id))) onSelect(next.find((n) => n.selected)?.id)
              if (!dragging.current) settle(next)
            }}
            onEdgesChange={(changes) => setEdges(changes.applyTo(edges))}
            onNodeDragStart={(_, node) => { dragging.current = true; onSelect(node.id) }}
            onNodeDragStop={() => { dragging.current = false; settle(nodesNow.current) }}
            onNodeClick={(_, node) => onSelect(node.id)} onEdgeClick={() => onSelect(undefined)} onPaneClick={() => onSelect(undefined)}
            onConnect={(c) => { const [a, b] = parse(c); if (board.wires.length >= MOST.wires) full(); else onChange(connect(latest.current, a, b, single)) }}
            isValidConnection={(c) => parse(c as Connection)[0] !== parse(c as Connection)[1]}
            onDelete={(gone) => { onChange(remove(latest.current, gone.nodes.map((n) => n.id), gone.edges.map((e) => e.id))); onSelect(undefined); box.current!.focus({ preventScroll: true }) }}
            connectionMode={ConnectionMode.Loose} connectionLineType={ConnectionLineType.SmoothStep} connectionRadius={26} deleteKeyCode={['Delete', 'Backspace']} selectionKeyCode={null} multiSelectionKeyCode={null}
            snapToGrid snapGrid={[10, 10]} fitView fitViewOptions={{ padding: '9%', maxZoom: 1.25 }} minZoom={0.25} maxZoom={2.2} zoomOnScroll={false} preventScrolling={false} zoomOnDoubleClick={false} nodesConnectable={!onPin}>
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="var(--line-strong)" />
            <Controls showInteractive={false} />
          </ReactFlow>
        </Context>
        {!board.items.length && <p className={s.empty}>An empty bench. Choose a part above, or drag one here.</p>}
      </div>
    </div>
  )
}

/** A bench for placing parts and joining them with wires. Every laboratory with a board uses this one. */
export const BoardEditor = (props: BoardProps) => <ReactFlowProvider><Canvas {...props} /></ReactFlowProvider>
