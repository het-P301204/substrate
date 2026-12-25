import { itemOf, nets, settings } from '../engine/board'
import type { Board, End, Problem } from '../engine/types'
import { logicKinds } from './parts'

export interface LogicReading {
  /** The value at every terminal. */
  at: Record<End, boolean>
  /** What each clocked part remembers. */
  state: Record<string, number>
  ticks: number
  /** Edges so far, counting rises and falls. */
  beat: number
  problems: Problem[]
  table?: Row[]
  /** Values of the watched signals after every beat, oldest first. */
  trace: { names: string[]; rows: boolean[][] }
}
export interface Row { inputs: boolean[]; outputs: boolean[] }

/** A logic circuit that settles after every change, and remembers through its flip-flops. */
export class Logic {
  at: Record<End, boolean> = {}
  state: Record<string, number> = {}
  ticks = 0
  beat = 0
  private rows: boolean[][] = []
  private problems: Problem[] = []
  private feeds: Record<End, End | undefined> = {}

  constructor(public board: Board) { this.wire(); this.settle(); this.record() }

  edit(board: Board) {
    const names = this.watched()
    this.board = board
    this.wire()
    this.settle()
    if (this.watched().join() !== names.join()) this.rows = []
    this.record(true)
  }
  reset() { this.state = {}; this.at = {}; this.ticks = 0; this.beat = 0; this.rows = []; this.settle(); this.record() }

  /** Finds the one output that drives each input. */
  private wire() {
    const { groups } = nets(this.board, logicKinds)
    this.problems = []
    this.feeds = {}
    const kindOf = (end: End) => logicKinds[this.board.items.find((i) => i.id === itemOf(end))!.kind]
    const isOut = (end: End) => kindOf(end).outs.includes(end.slice(end.lastIndexOf('.') + 1))
    for (const ends of groups.values()) {
      const drivers = ends.filter(isOut)
      if (drivers.length > 1) this.problems.push({ level: 'error', at: itemOf(drivers[0]), text: `${drivers.map(itemOf).join(' and ')} are joined at their outputs. When they disagree, real gates fight each other and heat up. Join outputs through a gate instead.` })
      for (const end of ends) this.feeds[end] = drivers[0]
    }
    const loose = this.board.items.flatMap((i) => logicKinds[i.kind].ins.filter((p) => p !== logicKinds[i.kind].clear && !this.feeds[`${i.id}.${p}`]).map((p) => `${i.id} ${p.toUpperCase()}`))
    if (loose.length) this.problems.push({ level: 'info', text: `Not connected: ${loose.slice(0, 6).join(', ')}${loose.length > 6 ? ` and ${loose.length - 6} more` : ''}. This model reads them as 0. A real input left open can read anything.` })
  }

  private inputs(id: string, names: string[], from = this.at) {
    return Object.fromEntries(names.map((p) => { const driver = this.feeds[`${id}.${p}`]; return [p, driver ? Boolean(from[driver]) : false] }))
  }

  /** Lets signals run through the gates until nothing changes. Clock edges are taken all at once, with the values from just before the edge. */
  private settle() {
    this.problems = this.problems.filter((p) => !p.text.startsWith('This circuit never settles'))
    // Clearing holds a part for this whole moment, so that an edge caused by the clearing itself cannot set it again.
    const held = new Set<string>()
    for (let edges = 0; edges < 40; edges++) {
      const before = { ...this.at }
      if (!this.ripple()) { this.problems.unshift({ level: 'error', text: 'This circuit never settles: a signal runs in a circle and keeps changing. A real one would oscillate as fast as its gates allow.' }); break }
      let changed = false
      const next = { ...this.state }
      for (const item of this.board.items) {
        const kind = logicKinds[item.kind]
        if (!kind.next) continue
        const after = this.inputs(item.id, kind.ins)
        const was = this.inputs(item.id, kind.ins, before)
        if (kind.clear && after[kind.clear]) { held.add(item.id); if (this.state[item.id]) { next[item.id] = 0; changed = true } continue }
        if (!held.has(item.id) && !was[kind.clock!] && after[kind.clock!] && this.edged) {
          const value = kind.next(was, this.state[item.id] ?? 0)
          if (value !== (this.state[item.id] ?? 0)) { next[item.id] = value; changed = true }
        }
      }
      this.state = next
      if (!changed) break
    }
    for (const item of this.board.items) for (const p of logicKinds[item.kind].ins) this.at[`${item.id}.${p}`] = this.inputs(item.id, [p])[p]
  }
  private edged = false

  private ripple() {
    for (let round = 0; round < this.board.items.length * 2 + 20; round++) {
      let changed = false
      for (const item of this.board.items) {
        const kind = logicKinds[item.kind]
        const out = kind.now(this.inputs(item.id, kind.ins), this.state[item.id] ?? 0, settings(item, kind))
        for (const p of kind.outs) if (this.at[`${item.id}.${p}`] !== Boolean(out[p])) { this.at[`${item.id}.${p}`] = Boolean(out[p]); changed = true }
      }
      if (!changed) return true
    }
    return false
  }

  /** Moves every clock on by half a cycle. */
  step() {
    this.beat++
    const up = this.beat % 2 === 1
    if (up) this.ticks++
    for (const item of this.board.items) if (item.kind === 'clock') this.state[item.id] = Number(up)
    this.edged = true
    this.settle()
    this.edged = false
    this.record()
  }
  /** An input switch was flipped. Switches can be clocks too. */
  flip(board: Board) {
    this.board = board
    this.edged = true
    this.settle()
    this.edged = false
    this.record(true)
  }

  private watched() {
    return this.board.items.flatMap((i) => (i.kind === 'clock' || i.kind === 'in' ? [`${i.id}.y`] : i.kind === 'out' ? [`${i.id}.a`] : i.kind === 'digit' ? ['d3', 'd2', 'd1', 'd0'].map((p) => `${i.id}.${p}`) : [])).slice(0, 12)
  }
  private record(same = false) {
    const row = this.watched().map((end) => Boolean(this.at[end]))
    if (same && this.rows.length) this.rows[this.rows.length - 1] = row
    else this.rows.push(row)
    if (this.rows.length > 33) this.rows.shift()
  }

  /** Does a signal come back to where it started? Then the circuit remembers, and one row per input would not be the whole truth. */
  private loops() {
    const state = new Map<string, 'open' | 'done'>()
    const visit = (id: string): boolean => {
      if (state.has(id)) return state.get(id) === 'open'
      state.set(id, 'open')
      const kind = logicKinds[this.board.items.find((i) => i.id === id)!.kind]
      const found = kind.ins.some((p) => { const from = this.feeds[`${id}.${p}`]; return !!from && visit(itemOf(from)) })
      state.set(id, 'done')
      return found
    }
    return this.board.items.some((i) => visit(i.id))
  }
  /** Every combination of inputs, for circuits that remember nothing. */
  private table(): Row[] | undefined {
    const ins = this.board.items.filter((i) => i.kind === 'in'), outs = this.board.items.filter((i) => i.kind === 'out')
    if (!ins.length || !outs.length || ins.length > 6 || this.board.items.some((i) => logicKinds[i.kind].next || i.kind === 'clock') || this.problems.some((p) => p.level === 'error') || this.loops()) return
    return truthTable(this.board, ins.map((i) => i.id), outs.map((i) => i.id))
  }
  read(): LogicReading {
    return { at: { ...this.at }, state: { ...this.state }, ticks: this.ticks, beat: this.beat, problems: this.problems, table: this.table(), trace: { names: this.watched(), rows: [...this.rows] } }
  }
}

/** Works out every row by running the real circuit once for each. */
export function truthTable(board: Board, ins: string[], outs: string[]): Row[] {
  const circuit = new Logic({ items: board.items.map((i) => ({ ...i })), wires: board.wires })
  return Array.from({ length: 2 ** ins.length }, (_, row) => {
    const inputs = ins.map((_, k) => Boolean((row >> (ins.length - 1 - k)) & 1))
    circuit.flip({ ...board, items: board.items.map((i) => { const k = ins.indexOf(i.id); return k < 0 ? i : { ...i, set: { ...i.set, on: inputs[k] } } }) })
    return { inputs, outputs: outs.map((id) => Boolean(circuit.at[`${id}.a`])) }
  })
}
/** Reads several terminals as one number, lowest digit first. */
export const asNumber = (at: Record<End, boolean>, ends: End[]) => ends.reduce((n, e, k) => n + (at[e] ? 2 ** k : 0), 0)
