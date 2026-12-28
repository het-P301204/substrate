/** Wi-Fi in a home: an estimate of the signal in every spot, from distance and walls. */
/** A house on one floor, in metres. */
export const HOUSE = { w: 20, h: 12 }
/** Walls as lines from one point to another. Brick costs more than plasterboard. */
export const walls: [x1: number, y1: number, x2: number, y2: number, kind: 'brick' | 'plaster'][] = [
  [7, 0, 7, 4.8, 'plaster'], [7, 6.2, 7, 12, 'brick'], [13, 0, 13, 4.8, 'brick'], [13, 7.2, 13, 12, 'plaster'], [0, 6.6, 5.6, 6.6, 'plaster'], [13, 6.6, 18.5, 6.6, 'brick'],
]
export const rooms: { id: string; name: string; at: [number, number] }[] = [
  { id: 'living', name: 'Living room', at: [10, 9] }, { id: 'hall', name: 'Hall', at: [10, 3] }, { id: 'study', name: 'Study', at: [3.4, 3.2] }, { id: 'bedroom', name: 'Bedroom', at: [3.4, 9.6] }, { id: 'kitchen', name: 'Kitchen', at: [16.6, 3.2] }, { id: 'guests', name: 'Guest room', at: [16.6, 9.6] },
]
export type Band = '2.4' | '5' | '6'
export interface Spot { x: number; y: number; /** Which of the channels it uses. */ channel?: number }
/** Loss at one metre, and through each kind of wall, in decibels. Typical values. */
const loss: Record<Band, { first: number; brick: number; plaster: number }> = { '2.4': { first: 40, brick: 8, plaster: 3 }, '5': { first: 47, brick: 14, plaster: 4 }, '6': { first: 48, brick: 16, plaster: 5 } }
const side = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax))
const cuts = (x1: number, y1: number, x2: number, y2: number, w: (typeof walls)[number]) => side(x1, y1, x2, y2, w[0], w[1]) !== side(x1, y1, x2, y2, w[2], w[3]) && side(w[0], w[1], w[2], w[3], x1, y1) !== side(w[0], w[1], w[2], w[3], x2, y2)
/** Signal in dBm. Indoors it falls faster than in empty space, so ten times the distance costs 28 dB and not 20. */
export function signal(ap: Spot, x: number, y: number, band: Band, dbm: number) {
  const d = Math.max(1, Math.hypot(ap.x - x, ap.y - y)), l = loss[band]
  return dbm - l.first - 28 * Math.log10(d) - walls.reduce((sum, w) => sum + (cuts(ap.x, ap.y, x, y, w) ? l[w[4]] : 0), 0)
}
export type Layout = 'corner' | 'middle' | 'two' | 'three'
/** The first one stands where the line enters the house. */
export const layouts: Record<Layout, Spot[]> = { corner: [{ x: 1, y: 1 }], middle: [{ x: 10, y: 5.6 }], two: [{ x: 5.4, y: 5.6 }, { x: 15, y: 5.8 }], three: [{ x: 3.6, y: 5.4 }, { x: 10, y: 8 }, { x: 16.4, y: 5.6 }] }
/** −67 dBm is a usual goal for calls and video. */
export const GOOD = -67, WEAK = -75
export interface WifiSetup { aps: Spot[]; band: Band; width: number; dbm: number; same: boolean }
export function cover({ aps, band, width, dbm, same }: WifiSetup) {
  const best = (x: number, y: number) => { const all = aps.map((a) => signal(a, x, y, band, dbm)), top = Math.max(...all); return { dbm: top, ap: all.indexOf(top), all } }
  const grid: { x: number; y: number; dbm: number; ap: number }[] = []
  for (let y = 0.25; y < HOUSE.h; y += 0.5) for (let x = 0.25; x < HOUSE.w; x += 0.5) { const b = best(x, y); grid.push({ x, y, dbm: b.dbm, ap: b.ap }) }
  // Noise grows with the width of the channel: twice as wide, 3 dB more.
  const noise = -174 + 10 * Math.log10(width * 1e6) + 7
  const list = rooms.map((r) => {
    const b = best(...r.at)
    // Access points on one channel take turns with everyone they can hear.
    const sharing = same ? Math.max(1, b.all.filter((s) => s > -82).length) : 1
    const snr = b.dbm - noise, bits = Math.max(0, Math.min(10, Math.log2(1 + 10 ** (snr / 10)) * 0.75))
    return { ...r, dbm: b.dbm, ap: b.ap, snr, sharing, mbit: b.dbm < -88 ? 0 : (bits * width * 0.65) / sharing }
  })
  const worst = list.reduce((a, b) => (b.dbm < a.dbm ? b : a))
  return { grid, rooms: list, worst, share: grid.filter((g) => g.dbm >= GOOD).length / grid.length, noise, slowest: Math.min(...list.map((r) => r.mbit)), crossings: same && aps.length > 1 }
}
