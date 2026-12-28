/** The shapes every laboratory shares. A board is plain data: it can be saved, exported, compared and tested. */

export type Value = number | string | boolean
export type Settings = Record<string, Value>
/** One part on a board. Its id is also its label, such as R1. `turn` counts quarter turns clockwise. */
export interface Item { id: string; kind: string; x: number; y: number; turn?: number; set?: Settings }
/** One terminal of one part: 'R1.a'. */
export type End = string
export type Wire = [End, End]
export interface Board { items: Item[]; wires: Wire[] }

export interface Pin { id: string; name: string; x: number; y: number; side: 'l' | 'r' | 't' | 'b' }
export type Prop = { key: string; name: string; /** Can be used while the simulation runs, such as a switch. */ live?: boolean } & (
  | { type: 'number'; unit: string; min: number; max: number; value: number; step?: number; log?: boolean }
  | { type: 'choice'; options: [value: string, label: string][]; value: string }
  | { type: 'toggle'; value: boolean }
  | { type: 'text'; value: string; hint?: string; lines?: number; check?: (text: string) => string | undefined }
)
/** What a part is: its size, terminals and settings. Drawings live elsewhere. */
export interface Kind {
  id: string
  name: string
  group: string
  /** One plain sentence about what it does. */
  about: string
  /** Start of its label: R1, LED2. */
  prefix: string
  w: number
  h: number
  pins: Pin[]
  props: Prop[]
  /** False keeps the drawing upright, for parts with text in them. */
  turns?: boolean
}
export type Kinds = Record<string, Kind>

export interface Problem { level: 'error' | 'warn' | 'info'; at?: string; text: string }

/* ---- Experiments ---- */

export type LabRoomId = 'electronics' | 'circuit-design' | 'digital-logic' | 'computer-architecture' | 'assembly' | 'microcontroller' | 'networking' | 'internet' | 'wireless' | 'iot' | 'robotics' | 'hardware-security' | 'defence' | 'memory-scheduling'
export type SimId = 'circuit' | 'micro' | 'logic' | 'cpu' | 'riscv' | 'network' | 'internet' | 'wireless' | 'iot' | 'robot' | 'security' | 'defence' | 'system'
