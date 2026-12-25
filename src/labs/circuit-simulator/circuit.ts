import { itemOf, nets, settings, wireId } from '../engine/board'
import type { Board, End, Kinds, Problem } from '../engine/types'
import { circuitKinds, LED_MOST, ledVolts } from '../electronics/parts'
import { wave, type Shape } from '../instruments/waveforms'
import { gauss, remember, solve, VT, type Element, type Memory, type Solution } from './solver'

const OPEN = 1e9, CLOSED = 0.01
/** More than this through a battery means that something joins its ends. */
const SHORT = 5

export interface PartReading { /** Volts from the first terminal to the second. */ v: number; /** Amps into the first terminal. */ i: number; /** Watts taken from the circuit. Negative means that it supplies them. */ p: number; on?: boolean; level?: number }
export interface CircuitReading {
  on: boolean
  time: number
  parts: Record<string, PartReading>
  /** Volts at every terminal, measured from ground. */
  pins: Record<End, number>
  /** Amps through every wire, from its first end to its second. */
  wires: Record<string, number>
  problems: Problem[]
  meter?: { value?: number; note?: string }
}
export type MeterMode = 'volts' | 'ac' | 'amps' | 'ohms' | 'beep'
export interface Meter { mode: MeterMode; red?: End; black?: End }

/** Extra elements that another lab adds, such as a microcontroller. */
export interface Extension {
  elements: (node: (end: End) => number, board: Board) => Element[]
  /** Terminals that count as zero volts. */
  ground?: (board: Board) => End[]
  /** Called with a fresh solution. True means that a part changed, so it must be solved again. */
  react?: (circuit: Circuit) => boolean
}

/** Turns a drawn board into numbered nodes and elements, and keeps what it remembers while the board is edited. */
export class Circuit {
  time = 0
  solution?: Solution
  private memory: Memory = {}
  private fresh = 2
  /** Which relays are pulled in. */
  private relays: Record<string, boolean> = {}
  /** Which adjustable supplies are holding their current limit. */
  private limited: Record<string, boolean> = {}
  private elements: Element[] = []
  private index = new Map<End, number>()
  private count = 1
  meter: Meter = { mode: 'volts' }
  private blown = false

  constructor(public board: Board, private kinds: Kinds = circuitKinds, private extra?: Extension) { this.compile() }

  /** True when something in the circuit changes by itself, so that time matters. */
  get moving() {
    return this.board.items.some((i) => ['capacitor', 'inductor', 'ac', 'relay'].includes(i.kind))
  }
  /** Fastest generator on the board, in hertz. */
  get fastest() {
    return Math.max(0, ...this.board.items.filter((i) => i.kind === 'ac').map((i) => settings(i, this.kinds.ac).hertz as number))
  }

  edit(board: Board) {
    this.board = board
    this.fresh = 2
    this.compile()
  }
  setMeter(meter: Meter) {
    if (meter.mode !== this.meter.mode || meter.red !== this.meter.red || meter.black !== this.meter.black) this.blown = false
    this.meter = meter
    this.compile()
  }
  reset() { this.time = 0; this.memory = {}; this.relays = {}; this.limited = {}; this.solution = undefined; this.fresh = 2; this.blown = false; this.compile() }

  node = (end: End) => this.index.get(end) ?? 0

  private compile(powered = true) {
    const { items } = this.board
    const { groups } = nets(this.board, this.kinds)
    const given = this.extra?.ground?.(this.board) ?? []
    const wanted = given.length || items.some((i) => i.kind === 'ground') ? given : ground(this.board)
    const isGround = (ends: End[]) => ends.some((e) => wanted.includes(e) || (e.endsWith('.g') && items.find((i) => i.id === itemOf(e))?.kind === 'ground'))
    this.index.clear()
    this.count = 1
    for (const ends of groups.values()) { const n = isGround(ends) ? 0 : this.count++; for (const e of ends) this.index.set(e, n) }
    const out: Element[] = []
    for (const item of items) {
      const at = (pin: string) => this.node(`${item.id}.${pin}`)
      const s = settings(item, this.kinds[item.kind]) as Record<string, number & string & boolean>
      const r = (id: string, a: string, b: string, ohms: number) => out.push({ id, type: 'R', at: [at(a), at(b)], ohms })
      switch (item.kind) {
        case 'battery': if (powered) out.push({ id: item.id, type: 'V', at: [at('p'), at('n')], volts: () => s.volts, ohms: s.inside }); break
        case 'supply': if (powered) out.push(this.limited[item.id] ? { id: item.id, type: 'I', at: [at('n'), at('p')], amps: s.limit } : { id: item.id, type: 'V', at: [at('p'), at('n')], volts: () => s.volts, ohms: 0.001 }); break
        case 'ac': if (powered) out.push({ id: item.id, type: 'V', at: [at('p'), at('n')], volts: (t) => s.offset + s.amplitude * wave(s.shape as Shape, t * s.hertz), ohms: 0.01 }); break
        case 'resistor': case 'lamp': r(item.id, 'a', 'b', s.ohms); break
        case 'capacitor': out.push({ id: item.id, type: 'C', at: [at('a'), at('b')], farads: s.farads }); break
        case 'inductor': out.push({ id: item.id, type: 'L', at: [at('a'), at('b')], henries: s.henries }); break
        case 'pot': r(item.id, 'a', 'w', Math.max(1, (s.ohms * s.at) / 100)); r(`${item.id}#`, 'w', 'b', Math.max(1, s.ohms * (1 - s.at / 100))); break
        case 'switch': case 'button': r(item.id, 'a', 'b', s.on ? CLOSED : OPEN); break
        case 'relay': {
          // The coil's own resistance and inductance are in series, so it needs a node between them.
          const inner = this.count++
          out.push({ id: item.id, type: 'R', at: [at('a'), inner], ohms: s.ohms }, { id: `${item.id}#`, type: 'L', at: [inner, at('b')], henries: s.henries })
          r(`${item.id}#no`, 'no', 'com', this.relays[item.id] ? CLOSED : OPEN)
          r(`${item.id}#nc`, 'nc', 'com', this.relays[item.id] ? OPEN : CLOSED)
          break
        }
        // Constants of the common 1N4148 signal diode.
        case 'diode': out.push({ id: item.id, type: 'D', at: [at('a'), at('k')], is: 2.52e-9, n: 1.752 }); break
        case 'led': out.push({ id: item.id, type: 'D', at: [at('a'), at('k')], is: 0.02 / Math.exp(ledVolts[s.colour] / (2 * VT)), n: 2 }); break
        case 'npn': case 'pnp': out.push({ id: item.id, type: 'Q', at: [at('c'), at('b'), at('e')], is: 1e-14, bf: s.gain, br: 4, p: item.kind === 'pnp' }); break
        case 'nmos': case 'pmos': {
          const p = item.kind === 'pmos'
          out.push({ id: item.id, type: 'M', at: [at('d'), at('g'), at('s')], vth: s.vth, k: 0.5, p })
          // Every power MOSFET contains this diode, whether you want it or not.
          out.push({ id: `${item.id}#`, type: 'D', at: p ? [at('d'), at('s')] : [at('s'), at('d')], is: 1e-12, n: 1 })
          break
        }
      }
    }
    if (this.extra) out.push(...this.extra.elements(this.node, this.board))
    const { red, black, mode } = this.meter
    if (red && black && this.index.has(red) && this.index.has(black)) {
      const at: [number, number] = [this.node(red), this.node(black)]
      if (mode === 'amps' && !this.blown) out.push({ id: '#meter', type: 'R', at, ohms: 0.01 })
      else if (mode === 'volts' || mode === 'ac') out.push({ id: '#meter', type: 'R', at, ohms: 1e7 })
      else if (!powered) out.push({ id: '#meter', type: 'I', at: [at[1], at[0]], amps: 1e-4 })
    }
    this.elements = out
  }

  /** The state everything settles to. Capacitors block, inductors conduct. */
  settle(powered = true) {
    this.compile(powered)
    for (let round = 0; round < 12; round++) {
      this.solution = solve(this.elements, this.count, this.time, this.solution?.v)
      if (!this.react()) break
      this.compile(powered)
    }
    this.memory = remember(this.elements, this.solution!)
    return this.solution!
  }
  /** Moves time forward by `dt`. */
  advance(dt: number) {
    const step = { dt, memory: this.memory, theta: this.fresh > 0 ? 1 : 0.55 }
    this.fresh = Math.max(0, this.fresh - 1)
    this.time += dt
    this.solution = solve(this.elements, this.count, this.time, this.solution?.v, step)
    this.memory = remember(this.elements, this.solution)
    if (this.react()) { this.fresh = 2; this.compile() }
    return this.solution
  }

  /** Relays move and current limits act on what was just worked out. True when something changed. */
  private react() {
    const { into, v } = this.solution!
    let changed = this.extra?.react?.(this) ?? false
    for (const item of this.board.items) {
      if (item.kind === 'relay') {
        const amps = Math.abs(into[item.id]?.[0] ?? 0), pull = settings(item, this.kinds.relay).pull as number
        const on = this.relays[item.id] ? amps > pull * 0.4 : amps > pull
        if (on !== !!this.relays[item.id]) { this.relays[item.id] = on; changed = true }
      }
      if (item.kind === 'supply' && into[item.id]) {
        const s = settings(item, this.kinds.supply)
        const volts = v[this.node(`${item.id}.p`)] - v[this.node(`${item.id}.n`)]
        const now = this.limited[item.id] ? volts < (s.volts as number) : -into[item.id][0] > (s.limit as number) * 1.0001
        if (now !== !!this.limited[item.id]) { this.limited[item.id] = now; changed = true }
      }
    }
    if (this.meter.mode === 'amps' && !this.blown && Math.abs(into['#meter']?.[0] ?? 0) > 10) { this.blown = true; changed = true }
    return changed
  }

  volts(end: End) { return this.solution?.v[this.node(end)] ?? 0 }

  /** Everything the screen shows, for this moment. */
  read(on = true): CircuitReading {
    const parts: Record<string, PartReading> = {}, pins: Record<End, number> = {}, problems: Problem[] = []
    const { v, into, converged } = this.solution ?? { v: [], into: {} as Solution['into'], converged: true }
    for (const end of this.index.keys()) pins[end] = v[this.node(end)] ?? 0
    /** Amps into each terminal. */
    const enters: Record<End, number> = {}
    const say = (level: Problem['level'], text: string, at?: string) => problems.push({ level, text, at })

    for (const item of this.board.items) {
      const kind = this.kinds[item.kind], s = settings(item, kind) as Record<string, number>
      const i = into[item.id] ?? [0, 0, 0]
      const u = (pin: string) => pins[`${item.id}.${pin}`]
      const set = (pin: string, amps: number) => { enters[`${item.id}.${pin}`] = (enters[`${item.id}.${pin}`] ?? 0) + amps }
      const two = (a: string, b: string): PartReading => { set(a, i[0]); set(b, -i[0]); const volts = u(a) - u(b); return { v: volts, i: i[0], p: volts * i[0] } }
      switch (item.kind) {
        case 'battery': case 'ac': {
          const r = parts[item.id] = two('p', 'n')
          if (on && Math.abs(r.i) > SHORT) say('error', `${item.id} is short-circuited. Something joins its two ends with almost no resistance, so the current is only limited by the battery itself. A real one would become dangerously hot.`, item.id)
          break
        }
        case 'supply': {
          const amps = this.limited[item.id] ? -s.limit : i[0]
          set('p', amps); set('n', -amps)
          const volts = u('p') - u('n')
          parts[item.id] = { v: volts, i: amps, p: volts * amps, on: !this.limited[item.id] }
          if (this.limited[item.id]) say('warn', `${item.id} has reached its current limit, so it lowered its voltage to ${volts.toFixed(2)} V.`, item.id)
          break
        }
        case 'resistor': {
          const r = parts[item.id] = two('a', 'b')
          if (r.p > s.rating) say('warn', `${item.id} turns ${r.p.toFixed(2)} W into heat, more than its ${s.rating} W rating. It would overheat.`, item.id)
          break
        }
        case 'lamp': { const r = parts[item.id] = two('a', 'b'); r.level = Math.min(1, r.p / s.full); r.on = r.level > 0.002; break }
        case 'capacitor': case 'inductor': parts[item.id] = two('a', 'b'); break
        case 'switch': case 'button': parts[item.id] = { ...two('a', 'b'), on: Boolean(settings(item, kind).on) }; break
        case 'diode': case 'led': {
          const r = parts[item.id] = two('a', 'k')
          r.on = r.i > 2e-4
          r.level = Math.min(1, Math.sqrt(Math.max(0, r.i) / 0.02))
          if (item.kind === 'led' && r.i > LED_MOST) say('error', `${item.id} carries ${(r.i * 1000).toFixed(0)} mA. A small LED would burn out above about ${LED_MOST * 1000} mA. Give it a larger resistor.`, item.id)
          if (item.kind === 'led' && r.v < -5) say('warn', `${item.id} has ${(-r.v).toFixed(1)} V across it the wrong way round. Many LEDs are only rated for about 5 V in reverse.`, item.id)
          else if (item.kind === 'led' && r.v < -0.5) say('info', `${item.id} is the wrong way round. Current can only follow its arrow.`, item.id)
          break
        }
        case 'pot': {
          const j = into[`${item.id}#`] ?? [0, 0]
          set('a', i[0]); set('w', -i[0] + j[0]); set('b', -j[0])
          parts[item.id] = { v: u('a') - u('b'), i: i[0], p: (u('a') - u('w')) * i[0] + (u('w') - u('b')) * j[0] }
          break
        }
        case 'npn': case 'pnp': {
          set('c', i[0]); set('b', i[1]); set('e', i[2])
          parts[item.id] = { v: u('c') - u('e'), i: i[0], p: u('c') * i[0] + u('b') * i[1] + u('e') * i[2], on: Math.abs(i[0]) > 1e-4 }
          if (Math.abs(i[1]) > 0.05) say('warn', `The base of ${item.id} carries ${(Math.abs(i[1]) * 1000).toFixed(0)} mA. It needs a resistor in front of it.`, item.id)
          if (Math.abs(i[0]) > 0.6) say('warn', `${item.id} carries ${Math.abs(i[0]).toFixed(2)} A, more than a small transistor can take.`, item.id)
          break
        }
        case 'nmos': case 'pmos': {
          const j = into[`${item.id}#`] ?? [0, 0], amps = i[0] + (item.kind === 'nmos' ? j[1] : j[0])
          set('d', amps); set('s', -amps)
          parts[item.id] = { v: u('d') - u('s'), i: amps, p: (u('d') - u('s')) * amps, on: Math.abs(amps) > 1e-4 }
          break
        }
        case 'relay': {
          const no = into[`${item.id}#no`] ?? [0, 0], nc = into[`${item.id}#nc`] ?? [0, 0]
          set('a', i[0]); set('b', -i[0]); set('no', no[0]); set('nc', nc[0]); set('com', -no[0] - nc[0])
          parts[item.id] = { v: u('a') - u('b'), i: i[0], p: i[0] * i[0] * s.ohms, on: !!this.relays[item.id] }
          if (on && Math.abs(u('a') - u('b')) > 100) say('warn', `The coil of ${item.id} makes ${Math.abs(u('a') - u('b')).toFixed(0)} V as its current is cut off. That can destroy the transistor that switched it.`, item.id)
          break
        }
        case 'ground': case 'joint': break
        default: {
          // Parts from another lab name their elements after the terminals they join: 'UNO1.d13>gnd'.
          const mine = this.elements.filter((e) => e.id.startsWith(`${item.id}.`))
          for (const e of mine) { const [from, to] = e.id.slice(item.id.length + 1).split('>'), amps = into[e.id]?.[0] ?? 0; set(from, amps); set(to, -amps) }
          if (mine.length) { const [from, to] = mine[0].id.slice(item.id.length + 1).split('>'), amps = into[mine[0].id]?.[0] ?? 0; parts[item.id] = { v: u(from) - u(to), i: amps, p: (u(from) - u(to)) * amps } }
        }
      }
    }
    const probe = into['#meter']?.[0]
    if (probe && this.meter.red && this.meter.black) { enters[this.meter.red] = (enters[this.meter.red] ?? 0) + probe; enters[this.meter.black] = (enters[this.meter.black] ?? 0) - probe }

    const wires = this.along(enters)
    if (!converged) say('error', 'This circuit has no single answer in the model. Look for two sources joined directly to each other.')
    const sources = this.board.items.filter((i) => ['battery', 'supply', 'ac', 'uno', 'esp32'].includes(i.kind))
    if (on && !sources.length) say('info', 'Nothing pushes charge around yet. Add a battery or another source.')
    else if (on && !this.extra && !Object.values(into).some((i) => Math.abs(i[0]) > 1e-7) && !this.moving) say('info', 'No current flows. It needs one unbroken loop, from the plus side of the source back to its minus side.')
    return { on, time: this.time, parts, pins, wires, problems, meter: this.readMeter(on) }
  }

  private readMeter(on: boolean): CircuitReading['meter'] {
    const { mode, red, black } = this.meter
    if (!red || !black || !this.index.has(red) || !this.index.has(black)) return
    const volts = this.volts(red) - this.volts(black)
    if (mode === 'volts' || mode === 'ac') return on ? { value: volts } : { value: 0, note: 'The power is off.' }
    if (mode === 'amps') return this.blown ? { note: 'The meter’s fuse has blown. As an ammeter it is almost a plain wire, so it must sit inside the loop, never across a source.' } : { value: on ? this.solution?.into['#meter']?.[0] ?? 0 : 0 }
    if (on) return { note: 'Switch the power off first. A meter measures resistance with a tiny current of its own, and any other current spoils the result.' }
    const ohms = Math.abs(volts) / 1e-4
    if (ohms > 5e7) return { value: Infinity, note: 'No path between the probes.' }
    return { value: ohms, note: mode === 'beep' ? (ohms < 30 ? 'Beep. The two points are joined.' : 'Silent. There is a path, but not a direct one.') : undefined }
  }

  /** Shares the current of each net over its wires, as if all wires had the same small resistance. */
  private along(enters: Record<End, number>) {
    const flow: Record<string, number> = {}
    const { groups } = nets(this.board, this.kinds)
    /** Grounds are joined without a wire, so any difference leaves the net there. */
    const grounds = new Set(this.board.items.filter((i) => i.kind === 'ground' || i.kind === 'uno' || i.kind === 'esp32').map((i) => i.id))
    const sink = (e: End) => Number(this.node(e) === 0 && grounds.has(itemOf(e)) && /\.(g|gnd2?)$/.test(e))
    for (const group of groups.values()) {
      const ends = [...group].sort((a, b) => sink(b) - sink(a))
      const wires = this.board.wires.filter(([a]) => ends.includes(a))
      if (!wires.length) continue
      const n = ends.length - 1
      const place = (e: End) => ends.indexOf(e) - 1
      const a = Array.from({ length: n }, () => new Array<number>(n).fill(0))
      const b = ends.slice(1).map((e) => -(enters[e] ?? 0))
      for (const [p, q] of wires) {
        const x = place(p), y = place(q)
        if (x >= 0) a[x][x] += 1
        if (y >= 0) a[y][y] += 1
        if (x >= 0 && y >= 0) { a[x][y] -= 1; a[y][x] -= 1 }
      }
      const u = gauss(a, b)
      if (!u) continue
      for (const w of wires) flow[wireId(w)] = (place(w[0]) >= 0 ? u[place(w[0])] : 0) - (place(w[1]) >= 0 ? u[place(w[1])] : 0)
    }
    return flow
  }
}

/** Without a ground symbol, voltages are measured from the minus side of the first source. */
const ground = (board: Board) => {
  const source = board.items.find((i) => ['battery', 'supply', 'ac'].includes(i.kind))
  return source ? [`${source.id}.n`] : []
}

