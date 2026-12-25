/** Places for the robot to drive in. Lengths are in centimetres, y points up, and angles count anticlockwise from the right. */
export interface Rect { x: number; y: number; w: number; h: number }
export interface World { id: string; name: string; about: string; w: number; h: number; walls: Rect[]; /** Dark line on the floor, as corner points. */ line?: [number, number][]; start: { x: number; y: number; a: number }; goal?: Rect }

const oval = Array.from({ length: 73 }, (_, n): [number, number] => { const a = (n / 72) * 2 * Math.PI - Math.PI / 2; return [120 + 85 * Math.cos(a), 80 + 50 * Math.sin(a) + 12 * Math.sin(2 * a)] })
export const worlds: World[] = [
  { id: 'open', name: 'Open floor', about: 'Nothing in the way.', w: 240, h: 160, walls: [], start: { x: 40, y: 80, a: 0 } },
  { id: 'wall', name: 'One wall', about: 'A wall straight ahead.', w: 240, h: 160, walls: [{ x: 200, y: 20, w: 10, h: 120 }], start: { x: 30, y: 80, a: 0 } },
  { id: 'boxes', name: 'Room with boxes', about: 'Boxes to drive around, and a target area.', w: 240, h: 160, walls: [{ x: 70, y: 0, w: 14, h: 90 }, { x: 130, y: 70, w: 14, h: 90 }, { x: 180, y: 30, w: 26, h: 26 }], start: { x: 25, y: 35, a: 90 }, goal: { x: 205, y: 115, w: 30, h: 40 } },
  { id: 'line', name: 'Line on the floor', about: 'A closed dark line, two centimetres wide.', w: 240, h: 160, walls: [], line: oval, start: { x: 120, y: 30, a: -15.8 } },
]
export const getWorld = (id: string) => worlds.find((w) => w.id === id) ?? worlds[0]

/** Distance along a ray to the nearest wall or edge of the floor. */
export function ray(world: World, x: number, y: number, angle: number) {
  const dx = Math.cos(angle), dy = Math.sin(angle)
  let best = Infinity
  const hit = (t: number) => { if (t > 1e-9 && t < best) best = t }
  if (dx) { hit((dx > 0 ? world.w - x : -x) / dx) }
  if (dy) { hit((dy > 0 ? world.h - y : -y) / dy) }
  for (const r of world.walls) {
    const tx = dx ? [(r.x - x) / dx, (r.x + r.w - x) / dx].sort((a, b) => a - b) : x > r.x && x < r.x + r.w ? [-Infinity, Infinity] : [Infinity, -Infinity]
    const ty = dy ? [(r.y - y) / dy, (r.y + r.h - y) / dy].sort((a, b) => a - b) : y > r.y && y < r.y + r.h ? [-Infinity, Infinity] : [Infinity, -Infinity]
    const enter = Math.max(tx[0], ty[0]), leave = Math.min(tx[1], ty[1])
    if (enter <= leave) hit(enter)
  }
  return best
}
/** Does a circle touch a wall or the edge? */
export function touches(world: World, x: number, y: number, radius: number) {
  if (x < radius || y < radius || x > world.w - radius || y > world.h - radius) return true
  return world.walls.some((r) => Math.hypot(x - Math.max(r.x, Math.min(r.x + r.w, x)), y - Math.max(r.y, Math.min(r.y + r.h, y))) < radius)
}
export function toLine(world: World, x: number, y: number) {
  let best = Infinity
  const line = world.line ?? []
  for (let n = 1; n < line.length; n++) {
    const [ax, ay] = line[n - 1], [bx, by] = line[n], length = (bx - ax) ** 2 + (by - ay) ** 2
    const t = length ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length)) : 0
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
  }
  return best
}
