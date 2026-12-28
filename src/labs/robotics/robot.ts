import type { Problem } from '../engine/types'
import { basicFunctions, dice, serial, type Talker } from '../microcontroller/basics'
import { compile, type Library, type Native } from '../microcontroller/language'
import { Machine, type Seen } from '../microcontroller/machine'
import { getWorld, ray, toLine, touches, type World } from './world'

/** The body of the robot, in centimetres. */
export const BODY = { radius: 9, base: 14, wheel: 3.2, /** Speed of a wheel at full power. */ top: 60, /** Commands below this do not overcome friction. */ still: 30, /** Seconds a motor needs to come close to its speed. */ lag: 0.12, /** Slots counted by an encoder in one turn of a wheel. */ slots: 40 }
const STEP = 0.005
/** Places of the five line sensors, ahead of the axle. */
export const EYES = [3, 1.5, 0, -1.5, -3].map((side) => ({ ahead: 8, side }))
const FAR = 200

export interface RobotSetup { code: string; world: string; /** Strength of the right motor compared with the left, in percent. */ balance: number; knobs: Record<string, { value: number; min: number; max: number; step: number; name: string }> }
export interface RobotReading {
  time: number
  x: number; y: number; a: number
  left: number; right: number
  /** Real speed of each wheel, in cm/s. */
  speeds: [number, number]
  distance: number
  line: number[]
  ticks: [number, number]
  bumps: number
  touching: boolean
  travelled: number
  arrived: boolean
  /** Farthest the middle eye has been from the line lately. */
  offLine: number
  laps: number
  trail: [number, number][]
  serial: string
  lineNumber: number
  seen: Seen[]
  fault?: { line: number; text: string }
  plots: Record<string, { t: number; v: number }[]>
  problems: Problem[]
}

/** A two-wheeled robot on a flat floor, driven by a program. */
export class Robot implements Talker {
  serial = ''
  heard = ''
  random = dice()
  time = 0
  x: number; y: number
  /** Radians, anticlockwise from the right. */
  a: number
  command: [number, number] = [0, 0]
  speeds: [number, number] = [0, 0]
  private turned: [number, number] = [0, 0]
  private counted: [number, number] = [0, 0]
  bumps = 0
  private touching = false
  private travelled = 0
  private trail: [number, number][] = []
  private around = 0
  private off: { t: number; d: number }[] = []
  private side = 0
  plots: RobotReading['plots'] = Object.create(null)
  private machine?: Machine
  private fault?: { line: number; text: string }
  readonly world: World
  private noise = dice(21)

  constructor(public setup: RobotSetup) {
    this.world = getWorld(setup.world)
    this.x = this.world.start.x; this.y = this.world.start.y; this.a = (this.world.start.a * Math.PI) / 180
    const compiled = compile(setup.code, library(setup))
    if ('fault' in compiled) this.fault = compiled.fault
    else this.machine = new Machine(compiled.program, this)
  }

  /** Moves time on in small steps, so that the program and the wheels stay together. */
  advance(seconds: number, /** Real milliseconds it may take. A heavy program then runs slower than life, and the page stays quick. */ patience = Infinity) {
    const began = performance.now(), late = () => performance.now() - began > patience
    for (let left = seconds; left > 1e-9 && !this.stopped && !late(); left -= STEP) {
      const until = (this.machine?.micros ?? 0) + STEP * 1e6
      for (let part = 150; part > 0 && this.machine && !this.machine.run(until, 20) && !late(); part--) if (this.machine.fault) break
      this.move(STEP)
    }
  }
  stepLine() {
    if (!this.machine || this.stopped) return
    const before = this.machine.micros
    this.machine.stepLine()
    for (let left = Math.min(3, (this.machine.micros - before) / 1e6); left > 1e-9; left -= STEP) this.move(Math.min(STEP, left))
  }
  get stopped() { return !!(this.fault ?? this.machine?.fault) }

  move(dt: number) {
    this.time += dt
    const goals = this.command.map((c, n) => (Math.abs(c) < BODY.still ? 0 : (c / 255) * BODY.top * (n ? this.setup.balance / 100 : 1)))
    this.speeds = this.speeds.map((v, n) => v + (goals[n] - v) * (1 - Math.exp(-dt / BODY.lag))) as [number, number]
    const [l, r] = this.speeds
    // Both wheels roll without slipping, so the robot moves along an arc.
    const v = (l + r) / 2, w = (r - l) / BODY.base
    const half = this.a + (w * dt) / 2
    const x = this.x + v * Math.cos(half) * dt, y = this.y + v * Math.sin(half) * dt
    this.a += w * dt
    this.turned = [this.turned[0] + l * dt, this.turned[1] + r * dt]
    const before = [this.x, this.y]
    if (touches(this.world, x, y, BODY.radius)) { if (!this.touching) this.bumps++; this.touching = true }
    else { this.touching = false; this.travelled += Math.hypot(x - this.x, y - this.y); this.x = x; this.y = y }
    if (this.world.line) {
      // Laps are counted as turns around the middle of the floor.
      const [cx, cy] = [this.world.w / 2, this.world.h / 2]
      const turn = Math.atan2(this.y - cy, this.x - cx) - Math.atan2(before[1] - cy, before[0] - cx)
      this.around += Math.atan2(Math.sin(turn), Math.cos(turn))
      this.off.push({ t: this.time, d: toLine(this.world, ...this.eye(EYES[2])) })
      while (this.off[0].t < this.time - 3) this.off.shift()
    }
    const last = this.trail.at(-1)
    if (!last || Math.hypot(last[0] - this.x, last[1] - this.y) > 1) { this.trail.push([this.x, this.y]); if (this.trail.length > 1500) this.trail.shift() }
  }
  private eye = (e: (typeof EYES)[number]): [number, number] => [this.x + e.ahead * Math.cos(this.a) - e.side * Math.sin(this.a), this.y + e.ahead * Math.sin(this.a) + e.side * Math.cos(this.a)]

  /** Nearest echo inside a narrow cone, as an ultrasonic sensor hears it. */
  distance(turn = 0) {
    const nose = this.a + (turn * Math.PI) / 180
    const near = Math.min(...[-0.2, -0.1, 0, 0.1, 0.2].map((d) => ray(this.world, this.x, this.y, nose + d))) - BODY.radius
    return near > FAR ? FAR : Math.max(2, near + (this.noise() - 0.5) * 0.6)
  }
  /** Darkness under each eye, from 0 to 1000. The line is 2 cm wide, with a soft edge. */
  darkness() { return EYES.map((e) => Math.round(1000 * Math.max(0, Math.min(1, (2 - toLine(this.world, ...this.eye(e))) / 1.4)))) }
  /** Where the line is: −100 far to the left, 100 far to the right. When it is lost, the side where it was last seen. */
  position() {
    const dark = this.darkness(), sum = dark.reduce((a, b) => a + b, 0)
    if (sum < 200) return this.side * 100
    const at = dark.reduce((s, d, n) => s + d * (n - 2), 0) / sum
    this.side = Math.sign(at) || this.side
    return at * 50
  }
  ticks(n: 0 | 1) { return Math.trunc((this.turned[n] / (2 * Math.PI * BODY.wheel)) * BODY.slots) - this.counted[n] }
  clearTicks() { this.counted = [0, 0]; this.counted = [this.ticks(0), this.ticks(1)] }

  read(): RobotReading {
    const fault = this.fault ?? this.machine?.fault, goal = this.world.goal
    const problems: Problem[] = []
    if (this.touching) problems.push({ level: 'warn', text: 'The robot is pushing against something, and its wheels slip.' })
    if (this.command.some((c) => c !== 0 && Math.abs(c) < BODY.still)) problems.push({ level: 'info', text: `A motor receives less than ${BODY.still}. That is too weak to overcome friction, so its wheel stands still.` })
    return {
      time: this.time, x: this.x, y: this.y, a: (this.a * 180) / Math.PI, left: this.command[0], right: this.command[1], speeds: [...this.speeds], distance: this.distance(), line: this.darkness(), ticks: [this.ticks(0), this.ticks(1)],
      bumps: this.bumps, touching: this.touching, travelled: this.travelled, arrived: !!goal && this.x > goal.x && this.x < goal.x + goal.w && this.y > goal.y && this.y < goal.y + goal.h, offLine: this.off.length ? Math.max(...this.off.map((o) => o.d)) : 0, laps: Math.abs(this.around) / (2 * Math.PI),
      trail: this.trail, serial: this.serial, lineNumber: fault?.line ?? this.machine?.line ?? 0, seen: this.machine?.look() ?? [], fault, plots: this.plots, problems,
    }
  }
}

const robot = (host: unknown) => host as Robot
const f = (least: number, most: number, ret: Native['ret'], run: Native['run']): Native => ({ args: [least, most], ret, run })
const level = (n: number) => Math.max(-255, Math.min(255, Math.trunc(n) || 0))

export const robotFunctions: Record<string, Native> = {
  drive: f(2, 2, 'void', (vm, [l, r]: number[]) => { robot(vm.host).command = [level(l), level(r)] }),
  stop: f(0, 0, 'void', (vm) => { robot(vm.host).command = [0, 0] }),
  // Sound needs time to come back: about 58 µs for every centimetre.
  distance: f(0, 1, 'float', (vm, [turn]: number[]) => { const d = robot(vm.host).distance(turn === undefined ? 0 : Math.max(-90, Math.min(90, turn))); vm.wait(d * 58); return d }),
  line: f(1, 1, 'int', (vm, [n]: number[]) => (n >= 0 && n <= 4 ? robot(vm.host).darkness()[n] : vm.fail('The line sensors are numbered 0 to 4, from left to right.'))),
  linePosition: f(0, 0, 'float', (vm) => robot(vm.host).position()),
  heading: f(0, 0, 'float', (vm) => (robot(vm.host).a * 180) / Math.PI),
  leftTicks: f(0, 0, 'long', (vm) => robot(vm.host).ticks(0)),
  rightTicks: f(0, 0, 'long', (vm) => robot(vm.host).ticks(1)),
  resetTicks: f(0, 0, 'void', (vm) => robot(vm.host).clearTicks()),
  plot: { takes: ['text'], ...f(2, 2, 'void', (vm, args) => {
    const [name, v] = args as unknown as [string, number], r = robot(vm.host), key = String(name).slice(0, 20)
    if (!r.plots[key] && Object.keys(r.plots).length >= 3) vm.fail('The chart has room for three lines.')
    const list = (r.plots[key] ??= [])
    if (!list.length || r.time - list.at(-1)!.t >= 0.02) { if (Number.isFinite(v)) list.push({ t: r.time, v }); if (list.length > 1500) list.shift() }
  }) },
}
const library = (setup: RobotSetup): Library => ({
  intBits: 32, headers: ['Arduino.h'], classes: {}, constants: { PI: ['float', Math.PI] }, functions: basicFunctions, objects: { Serial: serial, robot: robotFunctions },
  live: Object.fromEntries(Object.keys(setup.knobs).map((name) => [name, f(0, 0, 'float', (vm) => robot(vm.host).setup.knobs[name]?.value ?? 0)])),
})

/** Radius of the circle that two wheel speeds lead to, measured to the middle of the axle. Infinite when they are equal. */
export const turnRadius = (left: number, right: number) => (Math.abs(right - left) < 1e-9 ? Infinity : (BODY.base / 2) * ((right + left) / (right - left)))
