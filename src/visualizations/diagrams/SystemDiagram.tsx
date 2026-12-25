import { useMemo } from 'react'
import { useStage } from '../engine/context'
import { Box, Part, Tag, Traveller, Wire } from '../shared/kit'
import type { DataFlow, DiagramConnection, SystemPlan } from '../types'
import s from './system.module.css'

const SIZE: [number, number] = [132, 58]

/** The path of a connection, always drawn from its first box to its second. */
export function route(plan: SystemPlan, c: DiagramConnection): { d: string; mid: readonly [number, number]; flat: boolean } {
  if (c.path) { const n = c.path.match(/-?\d+(\.\d+)?/g)!.map(Number); return { d: c.path, mid: c.mark ?? [(n[0] + n.at(-2)!) / 2, (n[1] + n.at(-1)!) / 2], flat: true } }
  const a = plan.nodes.find((n) => n.id === c.from)!, b = plan.nodes.find((n) => n.id === c.to)!
  const [ax, ay] = a.at, [bx, by] = b.at, [aw, ah] = a.size ?? SIZE, [bw, bh] = b.size ?? SIZE
  const flat = Math.abs(ay - by) < (ah + bh) / 2 - 8, upright = Math.abs(ax - bx) < (aw + bw) / 2 - 8
  if (flat) { const way = Math.sign(bx - ax), top = Math.max(ay - ah / 2, by - bh / 2), low = Math.min(ay + ah / 2, by + bh / 2), y = ay === by ? ay : (top + low) / 2, x1 = ax + (way * aw) / 2, x2 = bx - (way * bw) / 2; return { d: `M${x1} ${y}L${x2} ${y}`, mid: [(x1 + x2) / 2, y] as const, flat: true } }
  if (upright) { const way = Math.sign(by - ay), left = Math.max(ax - aw / 2, bx - bw / 2), right = Math.min(ax + aw / 2, bx + bw / 2), x = ax === bx ? ax : (left + right) / 2, y1 = ay + (way * ah) / 2, y2 = by - (way * bh) / 2; return { d: `M${x} ${y1}L${x} ${y2}`, mid: [x, (y1 + y2) / 2] as const, flat: false } }
  // An elbow: out of one side, round one corner, and into the other box.
  if (c.turn === 'v') { const y1 = ay + (Math.sign(by - ay) * ah) / 2, x2 = bx - (Math.sign(bx - ax) * bw) / 2; return { d: `M${ax} ${y1}L${ax} ${by}L${x2} ${by}`, mid: [(ax + x2) / 2, by] as const, flat: true } }
  const x1 = ax + (Math.sign(bx - ax) * aw) / 2, y2 = by - (Math.sign(by - ay) * bh) / 2
  return { d: `M${x1} ${ay}L${bx} ${ay}L${bx} ${y2}`, mid: [(x1 + bx) / 2, ay] as const, flat: true }
}
/** The same path from its other end. Paths are written with M and L only. */
const backwards = (d: string) => `M${d.slice(1).split('L').reverse().join('L')}`

/** Boxes, the connections between them, and what travels at this moment. Only connections that exist are drawn. */
export function SystemDiagram({ plan, flows = [], run, values = {}, off = [] }: { plan: SystemPlan; flows?: DataFlow[]; /** Changes with every new moment. */ run: string | number; /** A line inside a box. */ values?: Record<string, string | undefined>; /** Parts that do not work now. */ off?: string[] }) {
  const { lit } = useStage()
  const paths = useMemo(() => plan.connections.map((c) => ({ c, ...route(plan, c) })), [plan])
  const moving = flows.flatMap((f) => { const path = paths.find(({ c }) => c.from === f.from && c.to === f.to) ?? paths.find(({ c }) => c.from === f.to && c.to === f.from); return path ? [{ f, d: path.c.from === f.from ? path.d : backwards(path.d) }] : [] })
  // A label beside a short way goes between two rows: below its own, or above it in the last one.
  const lowest = Math.max(...plan.nodes.map((n) => n.at[1])), aside = (d: string) => (Number(d.match(/-?\d+(\.\d+)?/g)![1]) < lowest - 40 ? 50 : -50)
  return (
    <>
      {plan.groups?.map((g) => <g key={g.box.join()} className={s.group}><rect x={g.box[0]} y={g.box[1]} width={g.box[2]} height={g.box[3]} rx="14" /><Tag x={g.box[0] + 12} y={g.box[1] + 19} anchor="start" size={13.5}>{g.name}</Tag></g>)}
      {paths.map(({ c, d, mid, flat }) => {
        const on = moving.some((m) => m.f && ((m.f.from === c.from && m.f.to === c.to) || (m.f.from === c.to && m.f.to === c.from)))
        return <g key={`${c.from}-${c.to}`}><Wire d={d} on={on || (lit.includes(c.from) && lit.includes(c.to))} tone={c.tone ?? 'cyan'} />{c.label && <Tag note x={flat ? mid[0] : mid[0] + 9} y={flat ? mid[1] - 9 : mid[1] + 4} anchor={flat ? 'middle' : 'start'} size={12.5}>{c.label}</Tag>}</g>
      })}
      {plan.nodes.map((n) => <Part key={n.id} id={n.id}><g className={off.includes(n.id) ? s.off : undefined}><Box x={n.at[0]} y={n.at[1]} w={(n.size ?? SIZE)[0]} h={(n.size ?? SIZE)[1]} name={n.name} note={off.includes(n.id) ? 'off' : values[n.id] ?? n.note} tone={n.tone ?? 'plain'} on={lit.includes(n.id)} /></g></Part>)}
      {moving.map(({ f, d }, i) => <Traveller key={`${run}-${i}`} run={`${run}-${i}`} d={d} tone={f.tone} label={f.label} lost={f.lost} aside={aside(d)} />)}
    </>
  )
}
