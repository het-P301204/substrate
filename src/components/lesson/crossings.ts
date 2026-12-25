import type { Diagram } from '@/content/types'
import { readLink } from './links'

/** Same measures as `DiagramView`. */
const CELL = { w: 168, h: 126 }, BOX = { w: 138, h: 62 }
/** Links that would run behind a box they have nothing to do with. For tests: such a drawing says something untrue. */
export function crossings({ nodes, links }: Diagram): string[] {
  const centre = (id: string) => ({ x: (nodes[id][1] + 0.5) * CELL.w, y: (nodes[id][2] + 0.5) * CELL.h })
  return links.flatMap((text) => {
    const { from, to } = readLink(text), a = centre(from), b = centre(to), level = a.y === b.y, way = Math.sign(level ? b.x - a.x : b.y - a.y)
    const s = level ? { x: a.x + (way * BOX.w) / 2, y: a.y } : { x: a.x, y: a.y + (way * BOX.h) / 2 }, e = level ? { x: b.x - (way * BOX.w) / 2, y: b.y } : { x: b.x, y: b.y - (way * BOX.h) / 2 }
    const others = Object.keys(nodes).filter((id) => id !== from && id !== to), half = (e.y - s.y) / 2
    for (let i = 1; i < 60; i++) {
      const t = i / 60, u = 1 - t, straight = level || a.x === b.x, bent = u ** 3 + 3 * u * u * t
      const x = straight ? s.x + (e.x - s.x) * t : bent * s.x + (1 - bent) * e.x, y = straight ? s.y + (e.y - s.y) * t : bent * s.y + (1 - bent) * e.y + 3 * u * t * half * (u - t)
      const under = others.find((id) => Math.abs(x - centre(id).x) < BOX.w / 2 - 2 && Math.abs(y - centre(id).y) < BOX.h / 2 - 2)
      if (under) return [`“${text}” runs behind ${under}`]
    }
    return []
  })
}
