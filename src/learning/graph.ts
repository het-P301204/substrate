/** The knowledge graph: topics as boxes, prerequisites as lines. All of it comes from the curriculum. */
import { allBefore, dependencies, getTopic, topics, type Dependency, type Topic } from '@/content'

export const BOX = { w: 196, h: 50, across: 268, down: 64 }
export interface Placed { topic: Topic; x: number; y: number; column: number }
export interface Graph { nodes: Placed[]; edges: Dependency[] }

/** Prerequisites stand to the left of what needs them. Within a column the order is chosen so that lines stay short. */
export function layout(ids: Iterable<string>): Graph {
  const shown = new Set([...ids].filter((id) => getTopic(id))), edges = dependencies.filter((e) => shown.has(e.from) && shown.has(e.to)), column = new Map<string, number>()
  const depth = (id: string): number => { let d = column.get(id); if (d === undefined) { column.set(id, 0); d = Math.max(-1, ...getTopic(id)!.prerequisites.filter((p) => shown.has(p.topic)).map((p) => depth(p.topic))) + 1; column.set(id, d) } return d }
  const columns: string[][] = []
  for (const t of topics) if (shown.has(t.id)) (columns[depth(t.id)] ??= []).push(t.id)
  // A topic without anything before it stands right in front of the first thing that needs it, not far away at the edge.
  for (const id of [...(columns[0] ?? [])]) { const after = edges.filter((e) => e.from === id).map((e) => column.get(e.to)!), to = Math.min(...after) - 1; if (after.length && to > 0) { columns[0].splice(columns[0].indexOf(id), 1); columns[to].push(id); column.set(id, to) } }
  const near = new Map<string, string[]>(); for (const e of edges) { near.set(e.from, [...(near.get(e.from) ?? []), e.to]); near.set(e.to, [...(near.get(e.to) ?? []), e.from]) }
  const y = new Map<string, number>(), place = (c: string[]) => c.forEach((id, i) => y.set(id, (i - (c.length - 1) / 2) * BOX.down)), full = columns.filter((c) => c?.length)
  full.forEach(place)
  for (let round = 0; round < 6; round++) for (const c of round % 2 ? [...full].reverse() : full) { const at = new Map(c.map((id) => { const n = near.get(id); return [id, n?.length ? n.reduce((a, b) => a + y.get(b)!, 0) / n.length : y.get(id)!] })); c.sort((a, b) => at.get(a)! - at.get(b)!); place(c) }
  return { nodes: full.flatMap((c, i) => c.map((id) => ({ topic: getTopic(id)!, x: i * BOX.across, y: y.get(id)!, column: i }))), edges }
}
/** A topic with everything before it, and what it opens directly. */
export const around = (id: string) => [...allBefore(id), id, ...dependencies.filter((e) => e.from === id).map((e) => e.to)]
/** The lines that lead to a topic, however far back. */
export const chain = (id: string) => { const before = allBefore(id); return new Set([...before, id]) }
