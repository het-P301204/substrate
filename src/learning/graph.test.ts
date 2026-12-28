import { expect, it } from 'vitest'
import { domains, topics, topicsIn } from '@/content'
import { around, BOX, chain, layout } from './graph'

it.each([['all', topics.map((t) => t.id)], ...domains.map((d) => [d.id, topicsIn(d.id).map((t) => t.id)] as const), ['one topic', around('bgp-routing')]] as [string, string[]][])('%s: lines run from left to right, and no two boxes touch', (_, ids) => {
  const g = layout(ids), at = new Map(g.nodes.map((n) => [n.topic.id, n])); expect(g.nodes).toHaveLength(new Set(ids).size)
  for (const e of g.edges) expect(at.get(e.from)!.x, `${e.from} > ${e.to}`).toBeLessThan(at.get(e.to)!.x)
  const seen = new Map<number, number[]>(); for (const n of g.nodes) { for (const y of seen.get(n.x) ?? []) expect(Math.abs(y - n.y)).toBeGreaterThanOrEqual(BOX.h); seen.set(n.x, [...(seen.get(n.x) ?? []), n.y]) }
})
it('follows a chain back to the beginning', () => { const c = chain('subnetting'); expect(c.has('ip-addressing')).toBe(true); expect(c.has('subnetting')).toBe(true); expect(layout(['nothing']).nodes).toEqual([]) })
