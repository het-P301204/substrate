/** Calculations behind the drawings of envelopes, cables, streams and films. No React here. */
import type { Frame } from '../types'

/* ---- Envelopes ---- */
export type Layer = 'data' | 'tcp' | 'ip' | 'eth'
export type Place = 'sender' | 'wire' | 'router' | 'wire2' | 'server'
export interface Packed { place: Place; layers: Layer[]; bits: boolean; /** Which frame it is in: the first one, or the new one behind the router. */ frame: 1 | 2; ttl: number; size: number }
export const HEAD: Record<Exclude<Layer, 'data'>, number> = { tcp: 20, ip: 20, eth: 18 }
/** Eight bytes to get in step before each frame, and a pause as long as twelve bytes after it. */
export const AROUND = 20
/** A frame has at least 64 bytes. Shorter ones are filled up. */
export const sizeOf = (layers: Layer[], data: number) => { const sum = layers.reduce((n, l) => n + (l === 'data' ? data : HEAD[l]), 0); return layers.includes('eth') ? Math.max(64, sum) : sum }
export const share = (data: number) => data / (sizeOf(['data', 'tcp', 'ip', 'eth'], data) + AROUND)
export function envelopes(data: number): Frame<Packed>[] {
  const step = (text: string, lit: string[], place: Place, layers: Layer[], more: Partial<Packed> = {}): Frame<Packed> => ({ text, lit, state: { place, layers, bits: false, frame: 1, ttl: 64, size: sizeOf(layers, data), ...more } })
  return [
    step('The browser has something to say. For the program, this is all there is.', ['data'], 'sender', ['data']),
    step('TCP puts its header in front: from which program, to which program, and the number of the first byte. The result is called a segment.', ['tcp'], 'sender', ['tcp', 'data']),
    step('IP adds the addresses of both computers. The result is a packet. It does not look at what is inside.', ['ip'], 'sender', ['ip', 'tcp', 'data']),
    step('Ethernet adds the hardware addresses for the first stretch, from the computer to the router, and a check at the end. The result is a frame.', ['eth'], 'sender', ['eth', 'ip', 'tcp', 'data']),
    step('On the cable, all of it is just bits, one after the other.', ['bits', 'path'], 'wire', ['eth', 'ip', 'tcp', 'data'], { bits: true }),
    step('The router takes the frame off. It reads the IP header, and lowers the time to live by one.', ['ip', 'path'], 'router', ['ip', 'tcp', 'data'], { ttl: 63 }),
    step('It wraps the same packet into a new frame, with the hardware addresses of the next stretch.', ['eth', 'path'], 'router', ['eth', 'ip', 'tcp', 'data'], { frame: 2, ttl: 63 }),
    step('Bits again, on another cable. It could also be fibre or radio.', ['bits', 'path'], 'wire2', ['eth', 'ip', 'tcp', 'data'], { bits: true, frame: 2, ttl: 63 }),
    step('The server checks the frame, sees that it is meant for it, and takes the outer envelope off.', ['ip'], 'server', ['ip', 'tcp', 'data'], { frame: 2, ttl: 63 }),
    step('The IP address is its own. So this envelope comes off too.', ['tcp'], 'server', ['tcp', 'data'], { frame: 2, ttl: 63 }),
    step('The port says which program is meant, and the number says where these bytes belong. The web server gets exactly what the browser said.', ['data'], 'server', ['data'], { frame: 2, ttl: 63 }),
  ]
}

/* ---- Copper, glass, air ---- */
export interface Medium { id: 'copper' | 'glass' | 'air'; loss: number; budget: number; ok: boolean; /** What is left of the height of the signal, from 0 to 1. */ left: number; reach: number }
/** Typical values: 0.2 dB for each metre of twisted pair, 0.35 dB for each kilometre of single-mode fibre, and open air at 5 GHz. */
export function media(metres: number): Medium[] {
  const make = (id: Medium['id'], loss: number, budget: number, reach: number): Medium => ({ id, loss, budget, reach, ok: loss <= budget, left: Math.max(0.06, 1 - loss / (budget * 1.1)) })
  return [make('copper', metres * 0.2, 20, 100), make('glass', (metres / 1000) * 0.35 + 1, 21, ((21 - 1) / 0.35) * 1000), make('air', 47 + 20 * Math.log10(Math.max(1, metres)), 102, 10 ** ((102 - 47) / 20))]
}

/* ---- One lost packet, two protocols ---- */
export const FILES = ['A', 'B', 'C'] as const
export const EACH = 4
export type Cell = 'coming' | 'lost' | 'waits' | 'given'
export interface Streams { cells: Cell[][]; slot: number; given: number; waiting: number; done: (number | undefined)[]; now?: { file: number; part: number; again: boolean; lost: boolean } }
/** Twelve packets arrive one after the other, file by file in turn. A lost one comes again six places later. */
export const AGAIN = 6
export function streams(quic: boolean, lost: number): Frame<Streams>[] {
  const all = Array.from({ length: FILES.length * EACH }, (_, i) => ({ i, file: i % 3, part: Math.floor(i / 3), at: i + 1 === lost ? i + AGAIN + 0.5 : i }))
  const events = [...all, ...(lost ? [{ ...all[lost - 1], at: lost - 1, gone: true }] : [])].sort((a, b) => a.at - b.at) as (typeof all[number] & { gone?: boolean })[]
  const here = new Set<number>(), done: (number | undefined)[] = [undefined, undefined, undefined], out: Frame<Streams>[] = []
  const given = (i: number) => { for (let k = 0; k <= i; k++) if (!here.has(k) && (!quic || k % 3 === i % 3)) return false; return here.has(i) }
  const show = (text: string, slot: number, now?: Streams['now'], gone?: boolean) => {
    const cells = FILES.map((_, f) => Array.from({ length: EACH }, (_, p): Cell => { const i = p * 3 + f; return here.has(i) ? (given(i) ? 'given' : 'waits') : gone && i + 1 === lost ? 'lost' : 'coming' }))
    cells.forEach((row, f) => { if (row.every((c) => c === 'given')) done[f] ??= slot })
    const flat = cells.flat()
    out.push({ text, lit: now ? [`file${FILES[now.file]}`, 'line'] : ['line'], state: { cells, slot, given: flat.filter((c) => c === 'given').length, waiting: flat.filter((c) => c === 'waits').length, done: [...done], now } })
  }
  show('Three files are on their way, cut into packets, and mixed so that all of them make progress.', 0)
  let missing = false
  events.forEach((e, n) => {
    const name = `Part ${e.part + 1} of file ${FILES[e.file]}`
    if (e.gone) { missing = true; show(`${name} is lost.`, n + 1, { file: e.file, part: e.part, again: false, lost: true }, true); return }
    here.add(e.i)
    const again = e.i + 1 === lost; if (again) missing = false
    const held = out.at(-1)!.state.waiting > 0, text = again ? `${name} comes again. ${!held ? 'Nothing had to wait for it.' : quic ? `Only file ${FILES[e.file]} has waited for it.` : 'Everything that waited behind it is handed over at once.'}` : given(e.i) ? `${name} arrives, and the browser gets it.` : quic ? `${name} arrives. It belongs to the file with the gap, so it has to wait.` : `${name} arrives, and has to wait, although nothing is wrong with it. TCP hands over in order only.`
    show(text, n + 1, { file: e.file, part: e.part, again, lost: false }, missing)
  })
  return out
}

/* ---- A film ---- */
export const QUALITIES = [{ name: '360p', mbit: 1 }, { name: '720p', mbit: 3 }, { name: '1080p', mbit: 6 }, { name: '2160p', mbit: 16 }]
export type Line = 'steady' | 'dip' | 'weak'
export const LINES: Record<Line, (t: number) => number> = { steady: () => 25, dip: (t) => (t < 40 ? 25 : t < 80 ? 2.2 : 25), weak: (t) => 4.5 + 1.5 * Math.sin(t / 7) }
export const PIECE = 4, FULL = 24, FILM = 120
export interface Moment { t: number; buffer: number; quality: number; line: number; playing: boolean; stalls: number; loading: boolean; pieces: number }
/** Plays a film in steps of a tenth of a second. The player looks at the speed of the last piece, and chooses for the next one. */
export function film(line: Line, adapt: boolean): Moment[] {
  const out: Moment[] = []
  let buffer = 0, playing = false, quality = adapt ? 0 : 2, left = 0, seen = 0, began = 0, stalled = 0, started = false, pieces = 0
  for (let i = 0; i <= FILM * 10; i++) {
    const t = i / 10, speed = LINES[line](t)
    if (left <= 0 && buffer <= FULL - PIECE) {
      if (adapt && seen) { const safe = seen * (buffer < 8 ? 0.55 : 0.8); quality = Math.max(0, QUALITIES.findLastIndex((q) => q.mbit <= safe)) }
      left = QUALITIES[quality].mbit * PIECE; began = t
    }
    // A good player does not wait for a piece that would come too late. It breaks off, and fetches a smaller one.
    if (adapt && playing && quality > 0 && left > 0 && left / speed > buffer - 2) { quality = Math.max(0, QUALITIES.findLastIndex((q) => q.mbit <= speed * 0.55)); left = QUALITIES[quality].mbit * PIECE; began = t }
    const loading = left > 0
    if (loading) { left -= speed * 0.1; if (left <= 0) { buffer += PIECE; pieces++; seen = (QUALITIES[quality].mbit * PIECE) / Math.max(0.1, t + 0.1 - began) } }
    if (!playing && buffer >= PIECE) { playing = true; started = true }
    if (playing) { buffer = Math.max(0, buffer - 0.1); if (buffer <= 0.0001) playing = false }
    if (started && !playing) stalled += 0.1
    out.push({ t, buffer, quality, line: speed, playing, stalls: stalled, loading, pieces })
  }
  return out
}
