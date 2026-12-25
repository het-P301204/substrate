import type { Body3D, Finish, Solid, Vec3 } from '@/three/types'

/** Bodies for the 3D models. They show how things are built, with sizes chosen to be readable rather than true. */
const n = (count: number) => Array.from({ length: count }, (_, i) => i)
const box = (part: string, size: Vec3, at: Vec3, finish: Finish, layer = 0, clear?: boolean): Solid => ({ part, shape: 'box', size, at, finish, layer, clear })
const disc = (part: string, r: number, h: number, at: Vec3, finish: Finish, layer = 0, along?: 'x' | 'z', clear?: boolean): Solid => ({ part, shape: 'disc', size: [r, h], at, finish, layer, along, clear })
const ring = (part: string, r: number, thick: number, at: Vec3, finish: Finish, layer = 0, along?: 'x' | 'z'): Solid => ({ part, shape: 'ring', size: [r, thick], at, finish, layer, along })

/** Where each layer lies when the model is closed. */
const closed = (heights: number[], solids: Solid[]): Solid[] => solids.map((x) => ({ ...x, at: [x.at[0], x.at[1] + heights[x.layer ?? 0], x.at[2]] }))

export const processor: Body3D = {
  id: 'processor', layers: ['Contacts', 'Substrate', 'Silicon die', 'Heat spreader'], gap: 0.95, fit: [4.8, 3.4],
  solids: closed([-0.09, 0, 0.09, 0.2], [
    ...n(121).map((i) => disc('contacts', 0.055, 0.06, [((i % 11) - 5) * 0.27, 0, (Math.floor(i / 11) - 5) * 0.27], 'gold', 0)),
    box('substrate', [3.2, 0.12, 3.2], [0, 0, 0], 'board', 1), ...n(16).map((i) => box('capacitors', [0.16, 0.08, 0.09], [[-1.4, 1.4][i % 2], 0.1, -1.2 + Math.floor(i / 2) * 0.34], 'ceramic', 1)),
    box('silicon', [1.7, 0.06, 1.5], [0, 0, 0], 'silicon', 2), ...n(4).map((i) => box('cores', [0.36, 0.05, 0.36], [-0.56 + (i % 2) * 0.42, 0.05, -0.44 + Math.floor(i / 2) * 0.42], 'violet', 2)), box('cache', [0.24, 0.05, 0.78], [0.17, 0.05, -0.23], 'cyan', 2), box('graphics', [0.4, 0.05, 0.78], [0.56, 0.05, -0.23], 'mint', 2), box('memory-control', [1.5, 0.05, 0.26], [0, 0.05, 0.5], 'amber', 2),
    box('spreader', [2.9, 0.05, 2.9], [0, 0, 0], 'steel', 3), box('spreader', [2.4, 0.16, 2.4], [0, 0.1, 0], 'steel', 3),
  ]),
}

export const microcontroller: Body3D = {
  id: 'microcontroller', layers: ['Lead frame', 'Silicon and bond wires', 'Plastic body'], gap: 1.15, fit: [5.6, 3.6],
  solids: closed([0, 0.07, 0.05], [
    ...n(28).flatMap((i) => { const side = i % 4, k = (Math.floor(i / 4) - 3) * 0.36; const place: Vec3 = side === 0 ? [k, 0, 1.75] : side === 1 ? [k, 0, -1.75] : side === 2 ? [1.75, 0, k] : [-1.75, 0, k]; return [box('pins', side < 2 ? [0.16, 0.06, 0.9] : [0.9, 0.06, 0.16], place, 'steel', 0)] }),
    box('pad', [1.7, 0.06, 1.7], [0, 0, 0], 'copper', 0),
    box('silicon', [1.5, 0.08, 1.5], [0, 0, 0], 'silicon', 1), box('core', [0.5, 0.05, 0.5], [-0.42, 0.06, -0.42], 'violet', 1), box('ram', [0.6, 0.05, 0.5], [0.3, 0.06, -0.42], 'cyan', 1), box('flash', [0.62, 0.05, 0.62], [-0.36, 0.06, 0.34], 'mint', 1), box('analog', [0.3, 0.05, 0.28], [0.2, 0.06, 0.18], 'rose', 1), box('peripherals', [0.3, 0.05, 0.62], [0.54, 0.06, 0.34], 'amber', 1), box('peripherals', [0.3, 0.05, 0.28], [0.2, 0.06, 0.52], 'amber', 1),
    ...n(20).map((i) => { const side = i % 4, k = (Math.floor(i / 4) - 2) * 0.28; return disc('wires', 0.018, 0.62, side === 0 ? [k, 0.1, 1.0] : side === 1 ? [k, 0.1, -1.0] : side === 2 ? [1.0, 0.1, k] : [-1.0, 0.1, k], 'gold', 1, side < 2 ? 'z' : 'x') }),
    box('body', [3, 0.34, 3], [0, 0, 0], 'plastic', 2), disc('body', 0.13, 0.02, [-1.15, 0.18, -1.15], 'dark', 2),
  ]),
}

const vias: [number, number][] = [[-1.4, -0.5], [0.15, 0.75], [1.3, -0.7], [-0.5, 0.95]]
export const circuitBoard: Body3D = {
  id: 'circuit-board', layers: ['Bottom copper', 'Power layer', 'Ground layer', 'Top copper', 'Solder mask', 'Components'], gap: 0.62, fit: [5.8, 3.6],
  solids: closed([0, 0.125, 0.27, 0.4, 0.42, 0.44], [
    box('base', [4.2, 0.09, 2.6], [0, 0.06, 0], 'board', 0), box('traces', [2.6, 0.03, 0.1], [0.2, 0, 0.75], 'copper', 0), box('traces', [0.1, 0.03, 1.5], [-1.4, 0, 0.2], 'copper', 0), box('traces', [1.6, 0.03, 0.1], [0.5, 0, -0.7], 'copper', 0),
    box('power-plane', [2, 0.035, 2.5], [-1.05, 0, 0], 'amber', 1), box('power-plane', [1.95, 0.035, 2.5], [1.07, 0, 0], 'copper', 1), box('base', [4.2, 0.1, 2.6], [0, 0.08, 0], 'board', 1),
    box('ground-plane', [4.1, 0.035, 2.5], [0, 0, 0], 'copper', 2), box('base', [4.2, 0.09, 2.6], [0, 0.07, 0], 'board', 2),
    ...n(7).map((i) => box('traces', [1.1 + (i % 3) * 0.2, 0.03, 0.055], [-0.95, 0, -0.75 + i * 0.22], 'copper', 3)), ...n(6).map((i) => box('traces', [0.055, 0.03, 0.8], [0.5 + i * 0.2, 0, 0.75], 'copper', 3)), ...n(8).map((i) => box('pads', [0.16, 0.035, 0.09], [i < 4 ? -0.22 : 0.92, 0, -0.33 + (i % 4) * 0.2], 'gold', 3)),
    box('mask', [4.2, 0.03, 2.6], [0, 0, 0], 'mint', 4, true),
    box('chip', [0.95, 0.2, 0.95], [0.35, 0.1, -0.05], 'plastic', 5), ...n(8).map((i) => box('chip', [0.16, 0.05, 0.07], [i < 4 ? -0.2 : 0.9, 0.03, -0.35 + (i % 4) * 0.2], 'steel', 5)), box('passives', [0.3, 0.12, 0.16], [-1.35, 0.06, -0.75], 'ceramic', 5), box('passives', [0.3, 0.12, 0.16], [-1.35, 0.06, -0.35], 'dark', 5), box('passives', [0.3, 0.12, 0.16], [1.55, 0.06, 0.5], 'ceramic', 5), disc('passives', 0.27, 0.5, [-1.45, 0.25, 0.65], 'steel', 5), box('connector', [0.42, 0.34, 1], [1.85, 0.17, -0.6], 'steel', 5),
    ...vias.flatMap(([x, z]) => n(4).map((layer) => disc('vias', 0.075, 0.16, [x, 0.06, z], 'gold', layer))),
  ]),
}

const lead = (x: number, y = 0, z = 0): Solid => disc('leads', 0.045, 1.1, [x, y, z], 'steel', 0, 'x')
/** Six components, each cut open. */
export const components: Record<string, Body3D & { name: string }> = {
  resistor: { id: 'resistor', name: 'Resistor', fit: [5, 2.2], turn: 0.3, solids: [lead(-1.75), lead(1.75), disc('core', 0.32, 2.1, [0, 0, 0], 'ceramic', 0, 'x'), disc('core', 0.4, 0.34, [-1, 0, 0], 'steel', 0, 'x'), disc('core', 0.4, 0.34, [1, 0, 0], 'steel', 0, 'x'), ...n(8).map((i) => ring('film', 0.33, 0.045, [-0.68 + i * 0.19, 0, 0], 'violet', 0, 'x')), disc('coat', 0.46, 2.4, [0, 0, 0], 'ceramic', 0, 'x', true)] },
  capacitor: { id: 'capacitor', name: 'Electrolytic capacitor', fit: [3.6, 4], turn: 0.4, solids: [disc('leads', 0.06, 0.9, [-0.35, -1.5, 0], 'steel'), disc('leads', 0.06, 0.6, [0.35, -1.35, 0], 'steel'), disc('seal', 0.93, 0.2, [0, -0.95, 0], 'plastic'), disc('coat', 0.95, 2.3, [0, 0.2, 0], 'steel', 0, undefined, true), ...n(5).map((i) => disc('film', 0.86 - i * 0.17, 1.9 + i * 0.05, [0, 0.2, 0], i % 2 ? 'ceramic' : 'steel', 0, undefined, i < 2)), disc('core', 0.12, 2.1, [0, 0.2, 0], 'dark')] },
  inductor: { id: 'inductor', name: 'Inductor', fit: [4.4, 2.8], turn: 0.5, solids: [disc('core', 0.42, 2.6, [0, 0, 0], 'dark', 0, 'x'), ...n(11).map((i) => ring('film', 0.52, 0.075, [-1.05 + i * 0.21, 0, 0], 'copper', 0, 'x')), disc('leads', 0.06, 0.9, [-1.15, -0.85, 0], 'copper'), disc('leads', 0.06, 0.9, [1.15, -0.85, 0], 'copper')] },
  diode: { id: 'diode', name: 'Diode', fit: [4.8, 2.2], turn: 0.3, solids: [lead(-1.6), lead(1.6), disc('coat', 0.5, 1.7, [0, 0, 0], 'glass', 0, 'x', true), disc('core', 0.16, 0.6, [-0.42, 0, 0], 'steel', 0, 'x'), disc('core', 0.16, 0.6, [0.42, 0, 0], 'steel', 0, 'x'), box('film', [0.1, 0.44, 0.44], [-0.06, 0, 0], 'violet'), box('film', [0.1, 0.44, 0.44], [0.06, 0, 0], 'cyan'), disc('mark', 0.52, 0.16, [0.6, 0, 0], 'dark', 0, 'x')] },
  led: { id: 'led', name: 'LED', fit: [3.4, 4], turn: 0.4, solids: [disc('coat', 0.8, 1.2, [0, 0.4, 0], 'rose', 0, undefined, true), { part: 'coat', shape: 'ball', size: [0.79], at: [0, 1, 0], finish: 'rose', clear: true }, disc('coat', 0.92, 0.12, [0, -0.2, 0], 'rose', 0, undefined, true), disc('leads', 0.055, 1.8, [-0.28, -0.85, 0], 'steel'), disc('leads', 0.055, 1.45, [0.28, -0.7, 0], 'steel'), box('core', [0.5, 0.4, 0.3], [0.28, 0.35, 0], 'steel'), box('core', [0.18, 0.5, 0.16], [-0.28, 0.35, 0], 'steel'), box('film', [0.17, 0.08, 0.17], [0.24, 0.6, 0], 'amber'), disc('wire', 0.018, 0.5, [-0.02, 0.68, 0], 'gold', 0, 'x')] },
  transistor: { id: 'transistor', name: 'Transistor', fit: [3.4, 4], turn: 0.3, solids: [box('coat', [1.6, 1.5, 0.8], [0, 0.7, 0], 'plastic', 0, true), ...[-0.45, 0, 0.45].map((x) => box('leads', [0.12, 1.9, 0.12], [x, -0.75, 0], 'steel')), box('core', [0.7, 0.7, 0.1], [0, 0.62, -0.05], 'steel'), box('film', [0.34, 0.34, 0.08], [0, 0.72, 0.05], 'violet'), box('wire', [0.03, 0.03, 0.03], [0, 0.72, 0.12], 'gold'), disc('wire', 0.018, 0.5, [-0.24, 0.5, 0.12], 'gold', 0, 'x'), disc('wire', 0.018, 0.5, [0.24, 0.5, 0.12], 'gold', 0, 'x')] },
}
