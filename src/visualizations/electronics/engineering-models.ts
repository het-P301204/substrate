/** Models for circuit design, power and manufacturing. No React here. */
import type { Frame, Tone } from '../types'

/* ---- Filters ---- */
export type FilterKind = 'low' | 'high' | 'band'
export interface Filter { kind: FilterKind; ohms: number; farads: number; henries: number; hertz: number; gain: number; phase: number; corner: number; quality: number }
/** Share that gets through, and how far it lags (radians, negative is late). */
export function response(kind: FilterKind, hertz: number, ohms: number, farads: number, henries: number) {
  const w = 2 * Math.PI * hertz
  if (kind === 'low') { const x = w * ohms * farads; return { gain: 1 / Math.hypot(1, x), phase: -Math.atan(x) } }
  if (kind === 'high') { const x = w * ohms * farads; return { gain: x / Math.hypot(1, x), phase: Math.PI / 2 - Math.atan(x) } }
  const reactance = w * henries - 1 / (w * farads); return { gain: ohms / Math.hypot(ohms, reactance), phase: -Math.atan(reactance / ohms) }
}
export function filter(kind: FilterKind, hertz: number, ohms: number, farads: number, henries: number): Filter {
  return { kind, ohms, farads, henries, hertz, ...response(kind, hertz, ohms, farads, henries), corner: kind === 'band' ? 1 / (2 * Math.PI * Math.sqrt(henries * farads)) : 1 / (2 * Math.PI * ohms * farads), quality: Math.sqrt(henries / farads) / ohms }
}
export const decibels = (gain: number) => 20 * Math.log10(gain)

/* ---- Operational amplifier ---- */
export type AmpKind = 'plus' | 'minus' | 'compare'
export const SUPPLY = 5, MIDDLE = 2.5
export interface Amp { kind: AmpKind; gain: number; input: number; ideal: number; output: number; clipped: boolean; t: number }
/** Input and output around 2.5 V, with a rail-to-rail output. The comparator has 0.2 V of hysteresis, from the last direction of the input. */
export function amplifier(kind: AmpKind, size: number, ratio: number, t: number): Amp {
  const wave = Math.sin(2 * Math.PI * t), input = MIDDLE + size * wave
  if (kind === 'compare') { const edge = Math.min(0.1 / Math.max(size, 1e-9), 1), on = edge >= 1 ? false : ((t % 1) + 1) % 1 >= Math.asin(edge) / (2 * Math.PI) && ((t % 1) + 1) % 1 < 0.5 + Math.asin(edge) / (2 * Math.PI); return { kind, gain: Infinity, input, ideal: on ? SUPPLY : 0, output: on ? SUPPLY : 0, clipped: false, t } }
  const gain = kind === 'plus' ? 1 + ratio : -ratio, ideal = MIDDLE + gain * (input - MIDDLE), output = Math.max(0, Math.min(SUPPLY, ideal))
  return { kind, gain, input, ideal, output, clipped: Math.abs(ideal - output) > 1e-9, t }
}

/* ---- Buck converter. Times in microseconds, coil 47 µH, 100 kHz ---- */
export const PERIOD = 10, COIL = 47
export interface Buck { input: number; duty: number; load: number; output: number; ripple: number; peak: number; low: number; steady: boolean; /** The switch conducts, the diode does, or neither. */ path: 'switch' | 'diode' | 'none'; amps: number; node: number; t: number; efficiency: number }
export function buckAt(input: number, duty: number, load: number, t: number): Buck {
  const border = (input * (1 - duty) * duty * PERIOD) / (2 * COIL), steady = load >= border
  // At light load the coil runs empty in every period, and the output rises above input times duty.
  const output = steady ? input * duty : (input * duty ** 2) / (duty ** 2 + (2 * COIL * load) / (input * PERIOD))
  const ripple = ((input - output) * duty * PERIOD) / COIL, low = steady ? load - ripple / 2 : 0, peak = low + ripple, fall = (peak - low) * COIL / output
  const at = ((t % PERIOD) + PERIOD) % PERIOD, on = duty * PERIOD, path = at < on ? 'switch' : at < on + fall ? 'diode' : 'none'
  const amps = path === 'switch' ? low + ((input - output) * at) / COIL : path === 'diode' ? Math.max(0, peak - (output * (at - on)) / COIL) : 0
  const lost = load ** 2 * 0.08 + load * (1 - duty) * 0.4 + 0.01 * input
  return { input, duty, load, output, ripple, peak, low, steady, path, amps, node: path === 'switch' ? input : path === 'diode' ? -0.4 : output, t, efficiency: (output * load) / (output * load + lost) }
}

/* ---- Charging a lithium cell ---- */
const curve: [charge: number, volts: number][] = [[0, 3.0], [0.05, 3.35], [0.1, 3.5], [0.2, 3.6], [0.4, 3.7], [0.6, 3.82], [0.8, 3.98], [0.9, 4.07], [1, 4.2]]
/** Voltage of a rested cell. A typical curve, not that of one product. */
export function restVolts(charge: number) { const n = Math.max(1, curve.findIndex(([c]) => c >= charge)), [c0, v0] = curve[n - 1], [c1, v1] = curve[n]; return v0 + ((v1 - v0) * (charge - c0)) / (c1 - c0) }
export const FULL = 4.2, MINUTES = 300
export type Phase = 'refused' | 'gentle' | 'current' | 'voltage' | 'done'
export interface Charging { charge: number; volts: number; amps: number; phase: Phase; minute: number }
/** One point for each minute. Capacity in ampere-hours, `rate` in multiples of it. */
export function chargeCurve(capacity: number, rate: number, start: number, celsius: number): Charging[] {
  const inside = 0.3 / capacity, limit = rate * capacity, out: Charging[] = []
  let charge = start, phase: Phase = 'current'
  for (let minute = 0; minute <= MINUTES; minute++) {
    const rest = restVolts(charge); let amps = 0
    if (celsius < 0 || celsius > 45) phase = 'refused'
    else if (phase === 'done') amps = 0
    else if (charge < 0.02) { phase = 'gentle'; amps = limit / 10 }
    else { const possible = (FULL - rest) / inside; amps = Math.min(limit, possible); phase = possible < limit ? 'voltage' : 'current'; if (phase === 'voltage' && amps < limit / 10) { phase = 'done'; amps = 0 } }
    out.push({ charge, volts: rest + amps * inside, amps, phase, minute })
    charge = Math.min(1, charge + (amps / capacity) / 60)
  }
  return out
}

/* ---- Making chips and boards, in cross-section ---- */
export interface Slab { id: string; x: number; y: number; w: number; h: number; tone: Tone | 'silicon' | 'glass' | 'copper' | 'resin' | 'resist' | 'mask' | 'solder' | 'tin' | 'body'; round?: number }
export interface Work { slabs: Slab[]; rays?: { x: number; w: number }[]; ions?: boolean; heat?: boolean; result?: string; bad?: boolean }
const slab = (id: string, x: number, y: number, w: number, h: number, tone: Slab['tone'], round = 0): Slab => ({ id, x, y, w, h, tone, round })

export type ChipFault = 'none' | 'dust' | 'shift'
/** One transistor, from bare silicon to its first wires. Not to scale. */
export function makeChip(fault: ChipFault): Frame<Work>[] {
  const base = slab('silicon', 100, 250, 600, 110, 'silicon'), oxide = slab('oxide', 100, 240, 600, 10, 'glass'), poly = slab('gate', 100, 220, 600, 20, 'violet'), film = slab('resist', 100, 196, 600, 24, 'resist')
  const move = fault === 'shift' ? 70 : 0, left = 350 + move, wide = 100
  const cover = slab('mask', left, 90, wide, 14, 'mask'), dust = fault === 'dust' ? [slab('mask', 520, 90, 26, 8, 'rose', 4)] : []
  const kept = [slab('resist', left, 196, wide, 24, 'resist'), ...(fault === 'dust' ? [slab('resist', 520, 196, 26, 24, 'resist')] : [])]
  const gate = [slab('oxide', left, 240, wide, 10, 'glass'), slab('gate', left, 220, wide, 20, 'violet'), ...(fault === 'dust' ? [slab('oxide', 520, 240, 26, 10, 'glass'), slab('gate', 520, 220, 26, 20, 'violet')] : [])]
  const wells = fault === 'dust' ? [slab('doped', 230, 250, left - 230, 34, 'cyan', 6), slab('doped', left + wide, 250, 520 - left - wide, 34, 'cyan', 6), slab('doped', 546, 250, 40, 34, 'cyan', 6)] : [slab('doped', 230, 250, left - 230, 34, 'cyan', 6), slab('doped', left + wide, 250, Math.max(0, 570 - left - wide), 34, 'cyan', 6)]
  const glass = slab('insulator', 100, 170, 600, 80, 'glass'), plugs = [slab('metal', 270, 170, 34, 80, 'copper'), slab('metal', 382, 170, 34, 50, 'copper'), slab('metal', 500, 170, 34, 80, 'copper')], lines = [slab('metal', 220, 146, 110, 24, 'copper'), slab('metal', 360, 146, 78, 24, 'copper'), slab('metal', 466, 146, 110, 24, 'copper')]
  const result = fault === 'none' ? 'A working transistor' : fault === 'dust' ? 'Interrupted: a stray gate sits in the drain' : 'The gate missed its contact, and one side is too narrow'
  const f = (text: string, lit: string[], state: Work): Frame<Work> => ({ text, lit, state })
  return [
    f('A slice of very pure silicon, polished until it is flat to a few atoms. We look at it from the side, at the place of one single transistor.', ['silicon'], { slabs: [base] }),
    f('In a hot furnace with oxygen, a layer of glass grows on the silicon. It will insulate the gate. In real chips it is only a few atoms thick.', ['oxide'], { slabs: [base, oxide], heat: true }),
    f('The material of the gate is laid over everything. Most of it will be removed again. That is how chips are made: cover all, then take away.', ['gate'], { slabs: [base, oxide, poly] }),
    f('A liquid that reacts to light is spun over the wafer and dries to an even film.', ['resist'], { slabs: [base, oxide, poly, film] }),
    f(`Light falls through a mask onto the film. Where the mask is dark, the film stays protected.${fault === 'dust' ? ' A speck of dust on the mask throws a shadow of its own.' : fault === 'shift' ? ' This time the mask is not lined up with the layers below.' : ''}`, ['mask', 'resist'], { slabs: [base, oxide, poly, film, cover, ...dust], rays: [{ x: 100, w: left - 100 }, { x: left + wide, w: fault === 'dust' ? 520 - left - wide : 700 - left - wide }, ...(fault === 'dust' ? [{ x: 546, w: 154 }] : [])] }),
    f('The exposed film is washed away. The picture of the mask is left on the wafer.', ['resist'], { slabs: [base, oxide, poly, ...kept] }),
    f('A reactive gas eats downwards wherever nothing protects the surface, and stops at the silicon.', ['gate', 'oxide'], { slabs: [base, ...gate, ...kept] }),
    f('The rest of the film is removed. The gate stands.', ['gate'], { slabs: [base, ...gate] }),
    f('Ions are shot into the silicon. The gate shields the part below it, so the two sides line up with it by themselves.', ['doped', 'gate'], { slabs: [base, ...wells, ...gate], ions: true }),
    f('An insulator covers everything and is polished flat. Holes are etched through it and filled with metal, down to source, gate and drain.', ['insulator', 'metal'], { slabs: [base, ...wells, glass, ...gate, ...plugs] }),
    f(`The first layer of wires. A modern processor adds a dozen more on top. ${fault === 'none' ? 'Billions of these are made at the same time.' : 'The test at the end will find that this one does not work, and the whole chip is thrown away or loses a part of its functions.'}`, ['metal'], { slabs: [base, ...wells, glass, ...gate, ...plugs, ...lines], result, bad: fault !== 'none' }),
  ]
}

export type BoardFault = 'none' | 'paste' | 'shift'
/** A two-layer board and one small part on it. Not to scale. */
export function makeBoard(fault: BoardFault): Frame<Work>[] {
  const core = slab('laminate', 80, 220, 640, 90, 'resin'), top = slab('copper', 80, 210, 640, 10, 'copper'), bottom = slab('copper', 80, 310, 640, 10, 'copper')
  const cores = [slab('laminate', 80, 220, 90, 90, 'resin'), slab('laminate', 210, 220, 510, 90, 'resin')], tops = [slab('copper', 80, 210, 90, 10, 'copper'), slab('copper', 210, 210, 510, 10, 'copper')], bottoms = [slab('copper', 80, 310, 90, 10, 'copper'), slab('copper', 210, 310, 510, 10, 'copper')]
  const walls = [slab('via', 170, 210, 8, 110, 'copper'), slab('via', 202, 210, 8, 110, 'copper')]
  const pads = [slab('copper', 130, 206, 40, 14, 'copper'), slab('copper', 210, 206, 150, 14, 'copper'), slab('copper', 480, 206, 130, 14, 'copper')], under = [slab('copper', 120, 310, 50, 14, 'copper'), slab('copper', 210, 310, 420, 14, 'copper')]
  const cover = [slab('mask', 210, 198, 80, 14, 'mint'), slab('mask', 360, 208, 120, 12, 'mint'), slab('mask', 570, 198, 150, 14, 'mint'), slab('mask', 80, 208, 50, 12, 'mint'), slab('mask', 80, 322, 640, 8, 'mint')]
  const finish = [slab('finish', 292, 201, 66, 5, 'amber'), slab('finish', 482, 201, 86, 5, 'amber')]
  const shift = fault === 'shift' ? 58 : 0, paste = [slab('paste', 296 + shift, 187, 58, 14, 'solder', 4), ...(fault === 'paste' ? [] : [slab('paste', 486 + shift, 187, 58, 14, 'solder', 4)])]
  const chip = (y: number) => [slab('part', 318, y, 200, 46, 'body', 4), slab('part', 318, y, 34, 46, 'tin', 3), slab('part', 484, y, 34, 46, 'tin', 3)]
  const joints = [slab('paste', 292, 172, 62, 29, 'solder', 8), ...(fault === 'paste' ? [] : [slab('paste', 484, 172, 66, 29, 'solder', 8)]), ...(fault === 'shift' ? [slab('paste', 552, 189, 78, 12, 'solder', 6)] : [])]
  const bare = [...cores, ...walls, ...pads, ...under], done = [...bare, ...cover]
  const result = fault === 'none' ? 'Both joints are good' : fault === 'paste' ? 'One joint is open: found by the camera' : 'Solder in the wrong place: a possible short circuit'
  const f = (text: string, lit: string[], state: Work): Frame<Work> => ({ text, lit, state })
  return [
    f('A sheet of glass fibre and resin, with a thin foil of copper on both sides. This is the raw material.', ['laminate', 'copper'], { slabs: [core, top, bottom] }),
    f('Holes are drilled first. Some will carry the legs of parts. This one will join the two sides.', ['laminate'], { slabs: [...cores, ...tops, ...bottoms] }),
    f('The wall of the hole is resin, which does not conduct. A chemical bath and then a current lay copper on it. Now it is a via.', ['via'], { slabs: [...cores, ...tops, ...bottoms, ...walls] }),
    f('A light-sensitive film is exposed with the picture of the traces, and everything that is not needed is etched away.', ['copper'], { slabs: bare }),
    f('A coloured lacquer, the solder mask, covers all copper that must not be soldered. It leaves the pads open.', ['mask'], { slabs: done }),
    f('Bare copper would tarnish within weeks. The pads get a thin finish of tin, or of nickel and gold. Then names are printed on.', ['finish'], { slabs: [...done, ...finish] }),
    f(`Assembly begins. Solder paste, tiny balls of solder in a sticky flux, is pressed through a steel stencil onto the pads.${fault === 'paste' ? ' One opening of the stencil was blocked.' : fault === 'shift' ? ' The stencil was not lined up with the board.' : ''}`, ['paste'], { slabs: [...done, ...finish, ...paste] }),
    f('A machine picks parts from reels and sets them into the paste, thousands every hour. The paste holds them.', ['part', 'paste'], { slabs: [...done, ...finish, ...paste, ...chip(141)] }),
    f('The board passes through an oven. Above its melting point the solder flows, and pulls small parts straight by its surface tension.', ['paste', 'part'], { slabs: [...done, ...finish, ...joints, ...chip(150)], heat: true }),
    f(`Cameras, X-rays and electrical tests look at every joint. ${fault === 'none' ? 'This one passes.' : 'This one is sent to repair, and the cause is corrected before the next thousand boards.'}`, ['part'], { slabs: [...done, ...finish, ...joints, ...chip(150)], result, bad: fault !== 'none' }),
  ]
}
