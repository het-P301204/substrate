import { Circuit, type CircuitReading, type Extension } from '../circuit-simulator/circuit'
import type { Element } from '../circuit-simulator/solver'
import { settings } from '../engine/board'
import type { Board, End, Item, Problem } from '../engine/types'
import { basicFunctions, dice, serial, type Talker } from './basics'
import { compile, type Library, type Native } from './language'
import { Machine, print, type Seen } from './machine'
import { boards, microKinds, type BoardSpec } from './parts'

type Mode = 'in' | 'up' | 'out'
export interface PinState { mode: Mode; /** Share of the time it is high, from 0 to 1. */ duty: number; hertz?: number }
interface Servo { pin?: number; angle: number }
interface Screen { lines: [string, string]; x: number; y: number; light: boolean }

export interface MicroReading extends CircuitReading {
  /** By Arduino number. */
  gpio: Record<number, PinState & { volts: number; amps: number }>
  serial: string
  line: number
  millis: number
  seen: Seen[]
  fault?: { line: number; text: string }
  finished: boolean
  servos: Record<string, number>
  speeds: Record<string, number>
  buzzers: Record<string, number | undefined>
  screens: Record<string, [string, string] | undefined>
}

/** Output resistance of a pin. An ATmega328P drops roughly half a volt at 20 mA. */
const PIN_OHMS = 25, PULL_UP = 36000, LEAK = 1e8

/** One board, the parts around it, and the program that runs on it. */
export class Micro implements Talker {
  serial = ''
  heard = ''
  random = dice()
  readonly spec: BoardSpec
  readonly main?: Item
  private machine?: Machine
  private fault?: { line: number; text: string }
  pins: Record<number, PinState> = {}
  servos: Servo[] = []
  screens: Screen[] = []
  private angles: Record<string, number> = {}
  private speeds: Record<string, number> = {}
  private circuit: Circuit
  /** Level of each driven pin in the slice of time being solved. */
  private slice: Record<number, boolean> = {}
  private leakUp?: number
  private fed: Record<string, boolean> = {}
  private known = new Map<string, { reading: CircuitReading; volts: Record<number, number>; /** Largest current out of each pin. */ peaks: Record<number, number> }>()
  private noise = dice(99)

  constructor(private board: Board, source: string) {
    this.main = board.items.find((i) => i.kind in boards)
    this.spec = boards[this.main?.kind ?? 'uno']
    this.circuit = new Circuit(board, microKinds, this.extension())
    const compiled = compile(source, library(this.spec))
    if ('fault' in compiled) this.fault = compiled.fault
    else if (!this.main) this.fault = { line: 1, text: 'There is no board to run this on. Add one from the parts list.' }
    else this.machine = new Machine(compiled.program, this)
  }

  edit(board: Board) { this.board = board; this.known.clear(); this.circuit.edit(board) }

  /* ---- The board as part of the circuit ---- */

  private end = (pin: string): End => `${this.main!.id}.${pin}`
  private extension(): Extension {
    return {
      ground: (board) => board.items.filter((i) => i.kind in boards).flatMap((i) => [`${i.id}.gnd`, `${i.id}.gnd2`]),
      elements: (node, board) => board.items.flatMap((item): Element[] => {
        const at = (a: string, b: string): [number, number] => [node(`${item.id}.${a}`), node(`${item.id}.${b}`)]
        const name = (a: string, b: string) => `${item.id}.${a}>${b}`
        const r = (a: string, b: string, ohms: number): Element => ({ id: name(a, b), type: 'R', at: at(a, b), ohms })
        const v = (a: string, b: string, volts: number, ohms: number): Element => ({ id: name(a, b), type: 'V', at: at(a, b), volts: () => volts, ohms })
        const s = settings(item, microKinds[item.kind]) as Record<string, number>
        if (item.kind in boards) {
          const spec = boards[item.kind]
          return [v('5v', 'gnd', 5, 0.1), v('3v3', 'gnd', 3.3, 0.2), ...Object.entries(spec.pins).map(([n, pin]) => {
            const state = this.pins[Number(n)] ?? { mode: 'in', duty: 0 }
            if (state.mode === 'out') return v(pin, 'gnd', this.slice[Number(n)] ?? state.duty >= 1 ? spec.volts : 0, PIN_OHMS)
            if (state.mode === 'up') return v(pin, 'gnd', spec.volts, PULL_UP)
            return v(pin, 'gnd', this.leakUp === Number(n) ? spec.volts : 0, LEAK)
          })]
        }
        const on = this.fed[item.id]
        switch (item.kind) {
          case 'tmp36': return [v('out', 'gnd', on ? 0.5 + s.celsius / 100 : 0, on ? 100 : LEAK), r('vcc', 'gnd', 100000)]
          case 'pir': return [v('out', 'gnd', on && s.motion ? 3.3 : 0, on ? 1000 : LEAK), r('vcc', 'gnd', 80000)]
          case 'ldr': return [r('a', 'b', ldrOhms(s.lux))]
          case 'servo': return [r('sig', 'gnd', 1e5), r('vcc', 'gnd', 600)]
          case 'lcd': return [r('vcc', 'gnd', 200), r('sda', 'gnd', 1e7), r('scl', 'gnd', 1e7)]
          case 'buzzer': return [r('a', 'b', 2000)]
          // A turning motor pushes back: the faster it turns, the less current flows.
          case 'motor': return [v('a', 'b', (this.speeds[item.id] ?? 0) * 0.85, 12)]
          default: return []
        }
      }),
      react: (circuit) => {
        let changed = false
        for (const item of this.board.items) if (['tmp36', 'pir', 'servo', 'lcd'].includes(item.kind)) {
          const now = circuit.volts(`${item.id}.vcc`) - circuit.volts(`${item.id}.gnd`) > (item.kind === 'tmp36' ? 2.7 : 4)
          if (now !== !!this.fed[item.id]) { this.fed[item.id] = now; changed = true }
        }
        return changed
      },
    }
  }

  /** Solves the circuit for the pins as they are now. Pins that flicker are solved once per slice of their cycle, and averaged. */
  private solve() {
    const key = JSON.stringify([this.pins, this.leakUp, Object.values(this.speeds).map((s) => Math.round(s * 50))])
    const done = this.known.get(key)
    if (done) return done
    const flicker = Object.entries(this.pins).filter(([, p]) => p.mode === 'out' && p.duty > 0 && p.duty < 1)
    const edges = [...new Set([0, ...flicker.map(([, p]) => p.duty), 1])].sort((a, b) => a - b)
    const parts = edges.slice(1).map((to, n) => {
      const middle = (edges[n] + to) / 2
      this.slice = Object.fromEntries(flicker.map(([pin, p]) => [pin, middle < p.duty]))
      const { into } = this.circuit.settle()
      return { share: to - edges[n], reading: this.circuit.read(), amps: (pin: string) => -(into[`${this.main?.id}.${pin}>gnd`]?.[0] ?? 0), volts: Object.fromEntries(Object.entries(this.spec.pins).map(([n, pin]) => [n, this.main ? this.circuit.volts(this.end(pin)) : 0])) }
    })
    this.slice = {}
    const volts = Object.fromEntries(Object.keys(this.spec.pins).map((n) => [n, parts.reduce((sum, p) => sum + p.share * p.volts[Number(n)], 0)]))
    const peaks = Object.fromEntries(Object.entries(this.spec.pins).map(([n, pin]) => [n, parts.map((p) => p.amps(pin)).reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0)]))
    const result = { reading: blend(parts), volts, peaks }
    if (this.known.size > 60) this.known.clear()
    this.known.set(key, result)
    return result
  }

  /* ---- What the program can do ---- */

  private pin(vm: { fail: (t: string) => never }, n: number) {
    if (Object.hasOwn(this.spec.pins, n)) return this.pins[n] ??= { mode: 'in', duty: 0 }
    return vm.fail(`This board has no pin ${n}${this.spec.volts === 5 && (n === 0 || n === 1) ? ' to use: 0 and 1 carry the serial connection' : ''}. It has ${Object.keys(this.spec.pins).filter((x) => !(this.spec.volts === 5 && Number(x) > 13)).join(', ')}${this.spec.volts === 5 ? ' and A0 to A5' : ''}.`)
  }
  setMode(vm: { fail: (t: string) => never }, n: number, mode: number) {
    const p = this.pin(vm, n)
    if (mode === 1 && this.spec.inputOnly.includes(n)) vm.fail(`Pin ${n} can only read. It has no driver for an output.`)
    p.mode = mode === 1 ? 'out' : mode === 2 ? 'up' : 'in'
  }
  write(vm: { fail: (t: string) => never }, n: number, high: boolean) {
    const p = this.pin(vm, n)
    p.hertz = undefined
    // On an Uno, writing to an input switches its weak pull-up resistor. A classic reason for a very dim LED.
    if (p.mode !== 'out' && this.spec.volts === 5) p.mode = high ? 'up' : 'in'
    else p.duty = Number(high)
  }
  pwm(vm: { fail: (t: string) => never }, n: number, level: number) {
    const p = this.pin(vm, n)
    if (this.spec.inputOnly.includes(n)) vm.fail(`Pin ${n} can only read. It has no driver for an output.`)
    p.mode = 'out'
    p.hertz = undefined
    const share = Math.max(0, Math.min(255, level || 0)) / 255
    p.duty = this.spec.pwm.includes(n) ? share : Number(level >= 128)
  }
  tone(vm: { fail: (t: string) => never }, n: number, hertz: number) { const p = this.pin(vm, n); p.mode = 'out'; p.duty = hertz > 0 ? 0.5 : 0; p.hertz = hertz > 0 ? hertz : undefined }

  /** A pin that nothing holds in place picks up whatever is around it. */
  private floating(n: number) {
    if (this.pins[n]?.mode !== 'in') return false
    const low = this.solve().volts[n]
    this.leakUp = n
    const high = this.solve().volts[n]
    this.leakUp = undefined
    return high - low > 0.5
  }
  readDigital(vm: { fail: (t: string) => never }, n: number) {
    this.pin(vm, n)
    if (this.floating(n)) return Number(this.noise() > 0.5)
    return Number(this.solve().volts[n] > this.spec.volts / 2)
  }
  readAnalog(vm: { fail: (t: string) => never }, n: number) {
    // analogRead(0) means A0 on an Uno.
    const pin = this.spec.volts === 5 && n < 6 ? n + 14 : n
    if (!this.spec.analog.includes(pin)) vm.fail(this.spec.volts === 5 ? `analogRead works on A0 to A5, and not on pin ${n}.` : `analogRead works on pins ${this.spec.analog.join(', ')} of this board.`)
    this.pin(vm, pin)
    const volts = this.floating(pin) ? this.noise() * this.spec.volts * 0.7 : this.solve().volts[pin]
    return Math.max(0, Math.min(this.spec.steps - 1, Math.floor((volts / this.spec.volts) * this.spec.steps)))
  }

  /* ---- Time ---- */

  get micros() { return this.machine?.micros ?? 0 }
  /** Runs the program for some simulated seconds. True when it reached a line where it should pause. */
  advance(seconds: number, stopAt?: (line: number) => boolean, /** Real milliseconds it may take. A busy program then runs slower than life, and the page stays quick. */ patience = Infinity) {
    if (!this.machine || this.fault) return false
    let paused = false
    const until = this.machine.micros + seconds * 1e6, began = performance.now()
    for (let left = 200; left > 0 && !paused && !this.machine.fault; left--) if (this.machine.run(until, 200, stopAt && ((line) => (paused = stopAt(line)))) || performance.now() - began > patience) break
    this.move(seconds)
    return paused
  }
  stepLine() {
    if (!this.machine || this.fault) return
    const before = this.machine.micros
    this.machine.stepLine()
    this.move((this.machine.micros - before) / 1e6)
  }
  /** Things that take time to move. */
  private move(seconds: number) {
    const { reading } = this.solve()
    for (const item of this.board.items) {
      if (item.kind === 'servo') {
        const goal = this.goal(item), now = this.angles[item.id] ?? 90
        // About 0.15 s for 60°.
        if (goal !== undefined) this.angles[item.id] = now + Math.max(-400 * seconds, Math.min(400 * seconds, goal - now))
      }
      if (item.kind === 'motor') {
        const now = this.speeds[item.id] ?? 0, volts = reading.parts[item.id]?.v ?? 0
        const goal = Math.abs(volts) < 0.6 ? 0 : volts
        this.speeds[item.id] = now + (goal - now) * (1 - Math.exp(-seconds / 0.15))
        if (Math.abs(this.speeds[item.id]) < 0.02 && !goal) this.speeds[item.id] = 0
      }
    }
  }
  /** Is this terminal wired to that pin? Equal voltage alone would not prove it. */
  private wired(end: End, pin: number) { return this.main !== undefined && this.circuit.node(end) === this.circuit.node(this.end(this.spec.pins[pin])) }
  private goal(item: Item) { return this.fed[item.id] ? this.servos.find((s) => s.pin !== undefined && this.wired(`${item.id}.sig`, s.pin))?.angle : undefined }

  read(): MicroReading {
    const { reading, volts, peaks } = this.solve()
    const problems: Problem[] = [...reading.problems]
    const fault = this.fault ?? this.machine?.fault
    const gpio: MicroReading['gpio'] = {}
    for (const [n, p] of Object.entries(this.pins)) {
      const number = Number(n), id = this.main ? this.end(this.spec.pins[number]) : ''
      const amps = id ? peaks[number] : 0
      gpio[number] = { ...p, volts: volts[number], amps }
      if (p.mode === 'out' && Math.abs(amps) > this.spec.most) problems.push({ level: 'error', at: this.main!.id, text: `Pin ${n} carries ${(Math.abs(amps) * 1000).toFixed(0)} mA. More than ${this.spec.most * 1000} mA can destroy it. Use a larger resistor, or let a transistor switch the load.` })
      else if (p.mode === 'out' && Math.abs(amps) > this.spec.most / 2) problems.push({ level: 'warn', at: this.main!.id, text: `Pin ${n} carries ${(Math.abs(amps) * 1000).toFixed(0)} mA. That is close to its limit. Keep it below 20 mA.` })
    }
    for (const [n, v] of Object.entries(volts)) if (v > this.spec.volts + 0.4) problems.push({ level: 'error', at: this.main!.id, text: `Pin ${n} receives ${v.toFixed(1)} V, and this board works at ${this.spec.volts} V. That damages the chip.` })
    const servos: Record<string, number> = {}, buzzers: MicroReading['buzzers'] = {}, screens: MicroReading['screens'] = {}
    for (const item of this.board.items) {
      if (item.kind === 'servo') servos[item.id] = this.angles[item.id] ?? 90
      if (item.kind === 'buzzer') { const p = Object.entries(this.pins).find(([n, p]) => p.hertz && (this.wired(`${item.id}.a`, Number(n)) || this.wired(`${item.id}.b`, Number(n)))); buzzers[item.id] = p && Math.abs(reading.parts[item.id]?.i ?? 0) > 1e-4 ? p[1].hertz : undefined }
      if (item.kind === 'lcd') {
        const ready = this.fed[item.id] && this.wired(`${item.id}.sda`, this.spec.sda) && this.wired(`${item.id}.scl`, this.spec.scl)
        const screen = this.screens[0]
        screens[item.id] = ready && screen ? screen.lines : undefined
        if (screen && !ready) problems.push({ level: 'warn', at: item.id, text: !this.fed[item.id] ? `${item.id} has no power. It needs 5 V and GND.` : `${item.id} hears nothing. SDA belongs on ${this.spec.volts === 5 ? 'A4' : 'pin 21'} and SCL on ${this.spec.volts === 5 ? 'A5' : 'pin 22'}.` })
      }
      if ((item.kind === 'tmp36' || item.kind === 'pir' || item.kind === 'servo') && this.unfed(item)) problems.push({ level: 'warn', at: item.id, text: `${item.id} has no power. Connect + to 5 V and − to GND.` })
    }
    return { ...reading, problems, gpio, serial: this.serial, line: fault?.line ?? this.machine?.line ?? 0, millis: Math.floor(this.micros / 1000), seen: this.machine?.look() ?? [], fault, finished: !!fault, servos, speeds: { ...this.speeds }, buzzers, screens }
  }
  private unfed(item: Item) { return !this.fed[item.id] && this.board.wires.some((w) => w.some((e) => e.startsWith(`${item.id}.`))) }
}

/** Typical small photoresistor: about 10 kΩ at 10 lux, falling as the light grows. */
export const ldrOhms = (lux: number) => 10000 * (lux / 10) ** -0.7

/** Averages readings by how long each lasted. Problems are kept from every slice, since even a short overload counts. */
function blend(slices: { share: number; reading: CircuitReading }[]): CircuitReading {
  const [first] = slices
  const mix = (of: (r: CircuitReading) => number) => slices.reduce((sum, s) => sum + s.share * of(s.reading), 0)
  const parts: CircuitReading['parts'] = {}
  for (const [id, p] of Object.entries(first.reading.parts)) parts[id] = { v: mix((r) => r.parts[id].v), i: mix((r) => r.parts[id].i), p: mix((r) => r.parts[id].p), on: slices.some((s) => s.reading.parts[id].on), level: p.level === undefined ? undefined : mix((r) => r.parts[id].level ?? 0) }
  const seen = new Set<string>()
  return {
    ...first.reading, parts,
    pins: Object.fromEntries(Object.keys(first.reading.pins).map((id) => [id, mix((r) => r.pins[id])])),
    wires: Object.fromEntries(Object.keys(first.reading.wires).map((id) => [id, mix((r) => r.wires[id])])),
    problems: slices.flatMap((s) => s.reading.problems).filter((p) => { const key = `${p.at}${p.text.slice(0, 20)}`; return !seen.has(key) && seen.add(key) }),
  }
}

const micro = (host: unknown) => host as Micro
const f = (least: number, most: number, ret: Native['ret'], run: Native['run']): Native => ({ args: [least, most], ret, run })
const onScreen = (s: Screen, text: string) => { const line = s.lines[s.y].padEnd(16).split(''); for (const c of text) { if (s.x < 16) line[s.x] = c; s.x++ } s.lines[s.y] = line.join('').slice(0, 16) }

/** Everything a program may call on this board. */
export const library = (spec: BoardSpec): Library => {
  const screen: Record<string, Native> = {
    init: f(0, 0, 'void', (vm, [s]: Screen[]) => { const all = micro(vm.host).screens; if (!all.includes(s)) all.push(s) }),
    begin: f(0, 2, 'void', (vm, [s]: Screen[]) => { const all = micro(vm.host).screens; if (!all.includes(s)) all.push(s) }),
    backlight: f(0, 0, 'void', (_, [s]: Screen[]) => { s.light = true }),
    clear: f(0, 0, 'void', (_, [s]: Screen[]) => { s.lines = ['', '']; s.x = s.y = 0 }),
    setCursor: f(2, 2, 'void', (vm, args) => { const [s, x, y] = args as unknown as [Screen, number, number]; if (y < 0 || y > 1) vm.fail('This display has two lines, numbered 0 and 1.'); s.x = Math.max(0, Math.trunc(x) || 0); s.y = Math.trunc(y) || 0 }),
    print: { takes: ['any'], ...f(1, 2, 'void', (_, args, types) => { const [s, v, digits] = args as unknown as [Screen, number, number | undefined]; onScreen(s, print(v, types[0], digits)) }) },
  }
  return {
    intBits: spec.intBits,
    headers: ['Arduino.h', 'Servo.h', 'ESP32Servo.h', 'Wire.h', 'LiquidCrystal_I2C.h'],
    constants: {
      HIGH: ['int', 1], LOW: ['int', 0], INPUT: ['int', 0], OUTPUT: ['int', 1], INPUT_PULLUP: ['int', 2], LED_BUILTIN: ['int', spec.led], PI: ['float', Math.PI], DEC: ['int', 10], HEX: ['int', 16], BIN: ['int', 2],
      ...(spec.volts === 5 ? Object.fromEntries(spec.analog.map((n, k) => [`A${k}`, ['int', n]])) : {}),
    } as Library['constants'],
    functions: {
      ...basicFunctions,
      pinMode: f(2, 2, 'void', (vm, [n, mode]: number[]) => micro(vm.host).setMode(vm, n, mode)),
      digitalWrite: f(2, 2, 'void', (vm, [n, v]: number[]) => micro(vm.host).write(vm, n, v !== 0)),
      digitalRead: f(1, 1, 'int', (vm, [n]: number[]) => micro(vm.host).readDigital(vm, n)),
      analogRead: f(1, 1, 'int', (vm, [n]: number[]) => { vm.wait(100); return micro(vm.host).readAnalog(vm, n) }),
      analogWrite: f(2, 2, 'void', (vm, [n, v]: number[]) => micro(vm.host).pwm(vm, n, v)),
      tone: f(2, 2, 'void', (vm, [n, hz]: number[]) => micro(vm.host).tone(vm, n, hz)),
      noTone: f(1, 1, 'void', (vm, [n]: number[]) => micro(vm.host).tone(vm, n, 0)),
    },
    objects: { Serial: serial, Wire: { begin: f(0, 2, 'void', () => {}) } },
    classes: {
      Servo: { args: [0, 0], make: () => ({ angle: 90 }) as Servo, methods: {
        attach: f(1, 3, 'void', (vm, args) => { const [s, n] = args as unknown as [Servo, number]; const m = micro(vm.host); m.setMode(vm, n, 1); s.pin = n; if (!m.servos.includes(s)) m.servos.push(s) }),
        write: f(1, 1, 'void', (_, args) => { // Like the Arduino library: from 544 up, the number is taken as the length of the pulse in microseconds.
          const [s, a] = args as unknown as [Servo, number]; if (Number.isFinite(a)) s.angle = Math.round(Math.max(0, Math.min(180, a < 544 ? a : ((a - 544) / (2400 - 544)) * 180))) }),
        read: f(0, 0, 'int', (_, [s]: Servo[]) => s.angle),
        detach: f(0, 0, 'void', (_, [s]: Servo[]) => { s.pin = undefined }),
      } },
      LiquidCrystal_I2C: { args: [3, 3], make: () => ({ lines: ['', ''], x: 0, y: 0, light: false }) as Screen, methods: screen },
    },
  }
}
