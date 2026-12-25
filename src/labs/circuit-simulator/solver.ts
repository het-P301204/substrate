/** Circuit analysis on numbered nodes, where node 0 is ground.
    Modified nodal analysis gives one equation per node, and one per voltage source.
    Newton's method handles the curved parts (diodes and transistors), and a damped trapezoidal rule handles time. */

/** Thermal voltage at about 27 °C, in volts. */
export const VT = 0.02585
const GMIN = 1e-12

export type Element = { id: string } & (
  | { type: 'R'; at: [number, number]; ohms: number }
  /** `ohms` is its internal resistance. */
  | { type: 'V'; at: [plus: number, minus: number]; volts: (t: number) => number; ohms: number }
  /** Pushes current out of the first node, through itself, into the second. */
  | { type: 'I'; at: [number, number]; amps: number }
  | { type: 'C'; at: [number, number]; farads: number }
  | { type: 'L'; at: [number, number]; henries: number }
  | { type: 'D'; at: [anode: number, cathode: number]; is: number; n: number }
  | { type: 'Q'; at: [collector: number, base: number, emitter: number]; is: number; bf: number; br: number; p?: boolean }
  | { type: 'M'; at: [drain: number, gate: number, source: number]; vth: number; k: number; p?: boolean }
)

export interface Solution {
  /** Volts at each node. */
  v: number[]
  /** Amps into each terminal of each element, in the order of `at`. */
  into: Record<string, number[]>
  converged: boolean
}
/** What capacitors and inductors remember between two moments. */
export type Memory = Record<string, { v: number; i: number }>
export interface Step { dt: number; memory: Memory; /** 1 after a sudden change, slightly over one half otherwise. */ theta: number }

/** Solves A·x = b in place, with partial pivoting. Returns undefined when there is no single answer. */
export function gauss(a: number[][], b: number[]): number[] | undefined {
  const n = b.length
  for (let c = 0; c < n; c++) {
    let best = c
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[best][c])) best = r
    if (Math.abs(a[best][c]) < 1e-18) return
    if (best !== c) { [a[c], a[best]] = [a[best], a[c]]; [b[c], b[best]] = [b[best], b[c]] }
    for (let r = c + 1; r < n; r++) {
      const f = a[r][c] / a[c][c]
      if (!f) continue
      for (let k = c; k < n; k++) a[r][k] -= f * a[c][k]
      b[r] -= f * b[c]
    }
  }
  for (let r = n - 1; r >= 0; r--) {
    for (let k = r + 1; k < n; k++) b[r] -= a[r][k] * b[k]
    b[r] /= a[r][r]
  }
  return b
}

/** Keeps the exponential of a junction from exploding on the way to the answer. */
function limitJunction(next: number, last: number, vt: number, is: number) {
  const critical = vt * Math.log(vt / (Math.SQRT2 * is))
  if (next <= critical || Math.abs(next - last) <= 2 * vt) return next
  if (last <= 0) return vt * Math.log(next / vt)
  const grown = 1 + (next - last) / vt
  return grown > 0 ? last + vt * Math.log(grown) : critical
}
const limitStep = (next: number, last: number, most: number) => Math.max(last - most, Math.min(last + most, next))

export function solve(elements: Element[], nodes: number, t: number, guess?: number[], step?: Step): Solution {
  let start = guess?.length === nodes ? guess : new Array<number>(nodes).fill(0)
  let answer = newton(elements, nodes, t, start, step, GMIN)
  if (answer.converged) return answer
  // A hard circuit: begin with a leak at every node, then close the leak in stages.
  start = new Array<number>(nodes).fill(0)
  for (let leak = 1e-2; leak > GMIN; leak /= 10) start = newton(elements, nodes, t, start, step, leak).v
  answer = newton(elements, nodes, t, start, step, GMIN)
  return answer
}

function newton(elements: Element[], nodes: number, t: number, guess: number[], step: Step | undefined, leak: number): Solution {
  const sources = elements.filter((e) => e.type === 'V' || (e.type === 'L' && !step))
  const size = nodes - 1 + sources.length
  const curved = elements.some((e) => e.type === 'D' || e.type === 'Q' || e.type === 'M')
  /** The junction voltages the last straight-line version was drawn at. */
  const held = new Map<string, number[]>()
  let v = [...guess]
  let x: number[] = []
  let converged = false

  for (let round = 0; round < (curved ? 150 : 1); round++) {
    const a = Array.from({ length: size }, () => new Array<number>(size).fill(0))
    const b = new Array<number>(size).fill(0)
    let limited = false
    const g = (row: number, column: number, value: number) => { if (row && column) a[row - 1][column - 1] += value }
    const source = (row: number, value: number) => { if (row) b[row - 1] += value }
    const conductance = (p: number, q: number, value: number) => { g(p, p, value); g(q, q, value); g(p, q, -value); g(q, p, -value) }
    for (let n = 1; n < nodes; n++) g(n, n, leak)

    for (const e of elements) {
      const [p, q] = e.at
      switch (e.type) {
        case 'R': conductance(p, q, 1 / Math.max(e.ohms, 1e-6)); break
        case 'I': source(p, -e.amps); source(q, e.amps); break
        case 'C': {
          if (!step) break
          const was = step.memory[e.id] ?? { v: 0, i: 0 }
          const geq = e.farads / (step.theta * step.dt)
          const i0 = -geq * was.v - ((1 - step.theta) / step.theta) * was.i
          conductance(p, q, geq); source(p, -i0); source(q, i0)
          break
        }
        case 'L': {
          if (!step) break // a plain wire once everything has settled, handled as a 0 V source
          const was = step.memory[e.id] ?? { v: 0, i: 0 }
          const geq = (step.theta * step.dt) / e.henries
          const i0 = was.i + (step.dt / e.henries) * (1 - step.theta) * was.v
          conductance(p, q, geq); source(p, -i0); source(q, i0)
          break
        }
        case 'D': {
          const vt = e.n * VT
          const last = held.get(e.id)?.[0] ?? Math.min(0.6 * e.n, v[p] - v[q])
          const vd = limitJunction(v[p] - v[q], last, vt, e.is)
          if (Math.abs(vd - (v[p] - v[q])) > 1e-6) limited = true
          held.set(e.id, [vd])
          const grow = e.is * Math.exp(vd / vt)
          const geq = grow / vt + GMIN
          const i0 = grow - e.is - geq * vd + GMIN * vd
          conductance(p, q, geq); source(p, -i0); source(q, i0)
          break
        }
        case 'Q': {
          const [c, base, em] = e.at
          const s = e.p ? -1 : 1
          const wantBe = s * (v[base] - v[em]), wantBc = s * (v[base] - v[c])
          const last = held.get(e.id) ?? [Math.min(wantBe, 0.7), Math.min(wantBc, 0.7)]
          const vbe = limitJunction(wantBe, last[0], VT, e.is), vbc = limitJunction(wantBc, last[1], VT, e.is)
          if (Math.abs(vbe - wantBe) > 1e-6 || Math.abs(vbc - wantBc) > 1e-6) limited = true
          held.set(e.id, [vbe, vbc])
          const f = e.is * Math.exp(vbe / VT), r = e.is * Math.exp(vbc / VT)
          const gf = f / VT + GMIN, gr = r / VT + GMIN
          const ic = f - r - (r - e.is) / e.br, ib = (f - e.is) / e.bf + (r - e.is) / e.br
          const cBe = gf, cBc = -gr * (1 + 1 / e.br), bBe = gf / e.bf, bBc = gr / e.br
          const row = (node: number, be: number, bc: number, amps: number) => {
            g(node, base, be + bc); g(node, em, -be); g(node, c, -bc)
            source(node, -s * (amps - be * vbe - bc * vbc))
          }
          row(c, cBe, cBc, ic); row(base, bBe, bBc, ib); row(em, -cBe - bBe, -cBc - bBc, -ic - ib)
          break
        }
        case 'M': {
          const [d, gate, so] = e.at
          const s = e.p ? -1 : 1
          const flipped = s * (v[d] - v[so]) < 0
          const hi = flipped ? so : d, lo = flipped ? d : so
          const wantGs = s * (v[gate] - v[lo]), wantDs = s * (v[hi] - v[lo])
          const last = held.get(e.id) ?? [wantGs, wantDs]
          const vgs = limitStep(wantGs, last[0], 2), vds = limitStep(wantDs, last[1], 4)
          if (Math.abs(vgs - wantGs) > 1e-6 || Math.abs(vds - wantDs) > 1e-6) limited = true
          held.set(e.id, [vgs, vds])
          const { id, gm, gds } = mosfet(vgs, vds, e.vth, e.k)
          const amps = s * (id - gm * vgs - gds * vds)
          g(hi, gate, gm); g(hi, lo, -gm - gds); g(hi, hi, gds); source(hi, -amps)
          g(lo, gate, -gm); g(lo, lo, gm + gds); g(lo, hi, -gds); source(lo, amps)
          break
        }
      }
    }
    sources.forEach((e, n) => {
      const row = nodes - 1 + n
      const [p, q] = e.at
      if (p) { a[p - 1][row] += 1; a[row][p - 1] += 1 }
      if (q) { a[q - 1][row] -= 1; a[row][q - 1] -= 1 }
      a[row][row] -= e.type === 'V' ? e.ohms : 1e-6
      b[row] = e.type === 'V' ? e.volts(t) : 0
    })

    const next = gauss(a, b)
    if (!next || next.some((n) => !Number.isFinite(n))) return { v, into: {}, converged: false }
    x = next
    const now = [0, ...x.slice(0, nodes - 1)]
    converged = !curved || (!limited && round > 0 && now.every((value, n) => Math.abs(value - v[n]) < 1e-7 + 1e-6 * Math.abs(value)))
    v = now
    if (converged) break
  }

  const into: Solution['into'] = {}
  for (const e of elements) {
    const [p, q] = e.at
    const two = (i: number) => { into[e.id] = [i, -i] }
    switch (e.type) {
      case 'R': two((v[p] - v[q]) / Math.max(e.ohms, 1e-6)); break
      case 'V': two(x[nodes - 1 + sources.indexOf(e)]); break
      case 'I': two(e.amps); break
      case 'C': two(step ? capacitorCurrent(e.farads, v[p] - v[q], step.memory[e.id], step) : 0); break
      case 'L': two(step ? inductorCurrent(e.henries, v[p] - v[q], step.memory[e.id], step) : x[nodes - 1 + sources.indexOf(e)]); break
      case 'D': two(e.is * (Math.exp((v[p] - v[q]) / (e.n * VT)) - 1)); break
      case 'Q': {
        const [c, base, em] = e.at
        const s = e.p ? -1 : 1
        const f = e.is * (Math.exp((s * (v[base] - v[em])) / VT) - 1), r = e.is * (Math.exp((s * (v[base] - v[c])) / VT) - 1)
        const ic = s * (f - r - r / e.br), ib = s * (f / e.bf + r / e.br)
        into[e.id] = [ic, ib, -ic - ib]
        break
      }
      case 'M': {
        const [d, gate, so] = e.at
        const s = e.p ? -1 : 1
        const flipped = s * (v[d] - v[so]) < 0
        const lo = flipped ? d : so
        const id = mosfet(s * (v[gate] - v[lo]), Math.abs(v[d] - v[so]), e.vth, e.k).id * s * (flipped ? -1 : 1)
        into[e.id] = [id, 0, -id]
        break
      }
    }
  }
  return { v, into, converged }
}

/** Square-law MOSFET: off below the threshold, a resistor at low voltage, a steady current above. */
export function mosfet(vgs: number, vds: number, vth: number, k: number) {
  const over = vgs - vth
  if (over <= 0) return { id: 1e-12 * vds, gm: 0, gds: 1e-12 }
  if (vds < over) return { id: k * (over * vds - (vds * vds) / 2), gm: k * vds, gds: k * (over - vds) + 1e-9 }
  return { id: (k / 2) * over * over, gm: k * over, gds: 1e-9 }
}

const capacitorCurrent = (farads: number, v: number, was = { v: 0, i: 0 }, { dt, theta }: Step) => (farads / (theta * dt)) * (v - was.v) - ((1 - theta) / theta) * was.i
const inductorCurrent = (henries: number, v: number, was = { v: 0, i: 0 }, { dt, theta }: Step) => was.i + (dt / henries) * (theta * v + (1 - theta) * was.v)

/** What capacitors and inductors will remember after this moment. */
export function remember(elements: Element[], solution: Solution): Memory {
  const memory: Memory = {}
  for (const e of elements) if (e.type === 'C' || e.type === 'L') memory[e.id] = { v: solution.v[e.at[0]] - solution.v[e.at[1]], i: solution.into[e.id]?.[0] ?? 0 }
  return memory
}
