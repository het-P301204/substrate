import type { Body3D, Finish, Solid } from '@/three/types'
import type { Tone } from '../types'

/** A representative desktop board, seen from above. Not a product, and not a rule for where parts have to be. */
export interface BoardPart { id: string; name: string; box: [x: number, y: number, w: number, h: number]; high: number; finish: Finish; tone: Tone }
export const BOARD: [number, number] = [800, 600]
export const boardParts: BoardPart[] = [
  { id: 'cooler', name: 'CPU cooler', box: [262, 96, 176, 176], high: 0.06, finish: 'steel', tone: 'cyan' },
  { id: 'cpu', name: 'CPU socket', box: [300, 134, 100, 100], high: 0.22, finish: 'silicon', tone: 'violet' },
  { id: 'vrm', name: 'Voltage regulators', box: [198, 100, 46, 170], high: 0.55, finish: 'steel', tone: 'amber' },
  { id: 'ram', name: 'RAM slots', box: [478, 72, 92, 236], high: 0.75, finish: 'cyan', tone: 'cyan' },
  { id: 'eps', name: 'CPU power connector', box: [168, 40, 74, 34], high: 0.4, finish: 'plastic', tone: 'amber' },
  { id: 'atx', name: 'Main power connector', box: [706, 120, 40, 150], high: 0.42, finish: 'plastic', tone: 'amber' },
  { id: 'rear', name: 'Rear connections', box: [44, 96, 82, 200], high: 0.7, finish: 'steel', tone: 'mint' },
  { id: 'network', name: 'Network controller', box: [146, 300, 44, 34], high: 0.12, finish: 'dark', tone: 'mint' },
  { id: 'audio', name: 'Audio controller', box: [66, 508, 44, 34], high: 0.12, finish: 'dark', tone: 'mint' },
  { id: 'm2', name: 'M.2 slot with SSD', box: [262, 300, 172, 38], high: 0.12, finish: 'mint', tone: 'cyan' },
  { id: 'gpu', name: 'Graphics card', box: [150, 372, 380, 62], high: 1.05, finish: 'dark', tone: 'violet' },
  { id: 'pcie', name: 'Smaller PCIe slots', box: [180, 462, 220, 18], high: 0.24, finish: 'plastic', tone: 'cyan' },
  { id: 'chipset', name: 'Chipset', box: [574, 402, 92, 92], high: 0.26, finish: 'steel', tone: 'violet' },
  { id: 'sata', name: 'SATA connectors', box: [706, 396, 46, 100], high: 0.3, finish: 'plastic', tone: 'cyan' },
  { id: 'bios', name: 'BIOS/UEFI chip', box: [488, 516, 40, 32], high: 0.1, finish: 'amber', tone: 'violet' },
  { id: 'battery', name: 'Coin cell', box: [414, 506, 50, 50], high: 0.12, finish: 'steel', tone: 'amber' },
]
const at = (id: string) => { const [x, y, w, h] = boardParts.find((p) => p.id === id)!.box; return [x + w / 2, y + h / 2] }
export interface Track { from: string; to: string; path: string; label: string }
/** Data: who talks to whom. Lines run on free board, not behind other parts. */
export const dataTracks: Track[] = [
  { from: 'cpu', to: 'ram', path: 'M400 184L478 184', label: 'memory bus' }, { from: 'cpu', to: 'm2', path: 'M350 234L350 300', label: 'PCIe ×4' }, { from: 'cpu', to: 'gpu', path: 'M306 234L306 288L246 288L246 372', label: 'PCIe ×16' },
  { from: 'cpu', to: 'chipset', path: 'M392 234L392 284L454 284L454 352L620 352L620 402', label: 'chipset link' }, { from: 'chipset', to: 'sata', path: 'M666 446L706 446', label: 'SATA' }, { from: 'chipset', to: 'bios', path: 'M590 494L590 532L528 532', label: 'SPI' },
  { from: 'chipset', to: 'pcie', path: 'M574 471L400 471', label: 'PCIe' }, { from: 'chipset', to: 'network', path: 'M574 450L548 450L548 354L168 354L168 334', label: 'PCIe' }, { from: 'network', to: 'rear', path: 'M146 317L104 317L104 296', label: 'Ethernet' },
  { from: 'chipset', to: 'audio', path: 'M606 494L606 574L88 574L88 542', label: 'audio' }, { from: 'audio', to: 'rear', path: 'M74 508L74 296', label: 'sound' },
]
/** Power: from the plugs to where it is used, with the voltage on each stretch. */
export const powerTracks: Track[] = [
  { from: 'eps', to: 'vrm', path: 'M220 74L220 100', label: '12 V' }, { from: 'vrm', to: 'cpu', path: 'M244 184L300 184', label: 'about 1 V' }, { from: 'atx', to: 'ram', path: 'M706 190L570 190', label: '12 V or 5 V' },
  { from: 'atx', to: 'chipset', path: 'M720 270L720 330L640 330L640 402', label: '3.3 V, 5 V, 12 V' }, { from: 'atx', to: 'gpu', path: 'M706 250L596 250L596 340L500 340L500 372', label: '12 V, 75 W at most' }, { from: 'battery', to: 'chipset', path: 'M440 506L440 489L574 489', label: '3 V for the clock' },
]
export const centre = at

const U = 1 / 88
/** The same parts as bodies, so that model and drawing can never disagree. */
export const motherboard: Body3D = {
  id: 'motherboard', fit: [12.6, 7], turn: 0.35,
  solids: [
    { part: 'pcb', shape: 'box', size: [8.9, 0.1, 6.7], at: [0, -0.05, 0], finish: 'board' },
    ...boardParts.flatMap((p): Solid[] => {
      const [x, y, w, h] = p.box, place = (dx: number, dy: number, up: number): [number, number, number] => [(x + w / 2 + dx - 400) * U, up, (y + h / 2 + dy - 300) * U], one = (dx: number, dy: number, bw: number, bh: number, high: number, finish = p.finish, lift = 0): Solid => ({ part: p.id, shape: 'box', size: [bw * U, high, bh * U], at: place(dx, dy, high / 2 + lift), finish })
      if (p.id === 'ram') return [0, 1, 2, 3].flatMap((i) => [one(-34 + i * 23, 0, 12, h, 0.14, 'plastic'), ...(i % 2 ? [one(-34 + i * 23, 0, 5, h - 16, p.high)] : [])])
      if (p.id === 'cooler') return [-1, 1].flatMap((a) => [one(a * 80, 0, 12, h, 0.1), one(0, a * 80, w, 12, 0.1)])
      if (p.id === 'vrm') return [0, 1, 2, 3, 4].map((i) => one(0, -68 + i * 34, w, 22, p.high))
      if (p.id === 'cpu') return [one(0, 0, w, h, 0.12, 'plastic'), one(0, 0, w - 26, h - 26, 0.1, 'steel', 0.12)]
      if (p.id === 'rear') return [0, 1, 2, 3, 4].map((i) => one(0, -80 + i * 40, w, 34, [0.7, 0.42, 0.6, 0.42, 0.62][i]))
      if (p.id === 'gpu') return [one(0, -14, w, 26, p.high), one(0, 20, w, 10, 0.2, 'plastic')]
      if (p.id === 'm2') return [one(0, 0, w, h - 8, 0.05), ...[-52, 0, 52].map((dx) => one(dx, 0, 40, 22, 0.06, 'plastic', 0.05))]
      if (p.id === 'pcie') return [one(-60, 0, 90, h, p.high), one(70, 0, 70, h, p.high)]
      if (p.id === 'sata') return [-32, 0, 32].map((dy) => one(0, dy, w, 24, p.high))
      if (p.id === 'battery') return [{ part: p.id, shape: 'disc', size: [(w / 2) * U, p.high], at: place(0, 0, p.high / 2), finish: p.finish }]
      return [one(0, 0, w, h, p.high)]
    }),
  ],
}
