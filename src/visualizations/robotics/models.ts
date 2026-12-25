import { getWorld, ray, touches, type World } from '@/labs/robotics/world'

const rad = Math.PI / 180

/* ---- A motor and its four switches ---- */

export type Drive = 'forward' | 'backward' | 'coast' | 'brake'
export const MOTOR = { volts: 12, ohms: 1.5, k: 0.02 }
/** A DC motor: the current makes the force, and the turning makes a voltage against the supply. `load` is a share of the force at which it stalls. */
export function motor(drive: Drive, duty: number, load: number, t: number) {
  const on = drive === 'forward' || drive === 'backward', volts = on ? (MOTOR.volts * duty) / 100 : 0, stall = MOTOR.volts / MOTOR.ohms
  const asked = 0.02 * stall + (load / 100) * stall, amps = on ? Math.min(asked, volts / MOTOR.ohms) : 0, turns = on ? Math.max(0, (volts - amps * MOTOR.ohms) / MOTOR.k) / (2 * Math.PI) : 0
  const way = drive === 'backward' ? -1 : 1
  return { drive, duty, load, volts: volts * way, amps, torque: amps * MOTOR.k, rpm: turns * 60 * way, stalled: on && volts > 0 && turns < 0.5, heat: amps * amps * MOTOR.ohms, angle: turns * way * t * 6, closed: { forward: [1, 4], backward: [2, 3], coast: [], brake: [3, 4] }[drive] as number[] }
}
export type MotorState = ReturnType<typeof motor>

/* ---- An arm that should hold an angle ---- */

export interface Loop { way: 'open' | 'closed'; target: number; kp: number; ki: number; kd: number; weight: number; push: boolean }
export const RUN = 5
const PULL = 2000, DRAG = 8, GRAVITY = 500, STEP = 0.002
/** What the motor of the arm can do, and what the weight does to it. Degrees and seconds. */
export function simulate({ way, target, kp, ki, kd, weight, push }: Loop) {
  const points: { t: number; angle: number; drive: number }[] = []
  let angle = 0, speed = 0, sum = 0
  // Without feedback, the only plan is: run for as long as an unloaded arm would need.
  const plan = Math.abs(target) / (PULL / DRAG)
  for (let n = 0; n <= RUN / STEP; n++) {
    const t = n * STEP, error = target - angle
    let drive = way === 'open' ? (t < plan ? Math.sign(target) : 0) : kp * error + ki * sum - kd * speed
    const limited = Math.max(-1, Math.min(1, drive))
    // The sum stops growing while the motor is already at its limit.
    if (way === 'closed' && (drive === limited || Math.sign(error) !== Math.sign(drive))) sum += error * STEP
    drive = limited
    if (n % 10 === 0) points.push({ t, angle, drive })
    const shove = push && t > 3 && t < 3.12 ? -2600 : 0
    speed += (PULL * drive - DRAG * speed - GRAVITY * weight * Math.cos(angle * rad) + shove) * STEP
    angle += speed * STEP
    if (angle < -80) { angle = -80; speed = 0 }
    if (angle > 170) { angle = 170; speed = 0 }
  }
  const late = points.filter((x) => x.t > RUN - 0.5), end = late.reduce((a, x) => a + x.angle, 0) / late.length, before = points.filter((x) => !push || x.t < 3)
  return { points, end, error: target - end, over: Math.max(0, Math.max(...before.map((x) => x.angle)) - target), restless: Math.max(...late.map((x) => x.angle)) - Math.min(...late.map((x) => x.angle)) > 2 }
}
let last: { key: string; run: ReturnType<typeof simulate> } | undefined
export function control(p: Loop, t: number) {
  const key = JSON.stringify([p.way, p.target, p.kp, p.ki, p.kd, p.weight, p.push])
  if (last?.key !== key) last = { key, run: simulate(p) }
  const { points } = last.run, now = points[Math.min(points.length - 1, Math.round(t / (STEP * 10)))]
  return { ...p, t, run: last.run, angle: now.angle, drive: now.drive, error: p.target - now.angle, pulse: 1 + (p.target + 45) / 180 }
}
export type ControlState = ReturnType<typeof control>

/* ---- Two wheels ---- */

export const BASE = 16
export const RADIUS = 10
/** Marks of the encoder for each centimetre of way. */
export const TICKS = 4
export interface Rover { world: World; x: number; y: number; a: number; left: number; right: number; ticks: [number, number]; see: number[]; trail: [number, number][]; held: boolean; bumped: boolean; time: number }
const eyes = [35, 0, -35]
const look = (w: World, x: number, y: number, a: number) => eyes.map((e) => Math.max(0, ray(w, x, y, (a + e) * rad) - RADIUS))
export function park(): Rover { const world = getWorld('boxes'), { x, y, a } = world.start; return { world, x, y, a, left: 0, right: 0, ticks: [0, 0], see: look(world, x, y, a), trail: [[x, y]], held: false, bumped: false, time: 0 } }
export function roll(s: Rover, p: { go: number; turn: number; guard: boolean }, dt: number): Rover {
  const held = p.guard && p.go > 0 && Math.min(...s.see) < 12, go = held ? 0 : p.go, spin = p.turn * rad, left = go - (spin * BASE) / 2, right = go + (spin * BASE) / 2
  const middle = s.a * rad + (spin * dt) / 2, x = s.x + go * Math.cos(middle) * dt, y = s.y + go * Math.sin(middle) * dt, a = s.a + p.turn * dt
  const bumped = touches(s.world, x, y, RADIUS), [nx, ny] = bumped ? [s.x, s.y] : [x, y], far = Math.hypot(nx - s.trail.at(-1)![0], ny - s.trail.at(-1)![1]) > 2
  // The wheels slip when the robot is stuck, and the encoders count all the same.
  return { ...s, x: nx, y: ny, a, left, right, held, bumped, time: s.time + dt, ticks: [s.ticks[0] + left * dt * TICKS, s.ticks[1] + right * dt * TICKS], see: look(s.world, nx, ny, a), trail: far ? [...s.trail, [nx, ny] as [number, number]].slice(-300) : s.trail }
}

/* ---- An arm with two joints ---- */

export const LINKS = [120, 90]
export function reach(way: 'angles' | 'place', one: number, two: number, px: number, py: number, up: boolean) {
  const [a, b] = LINKS
  let q1 = one, q2 = two, ok = true
  if (way === 'place') {
    const d = Math.hypot(px, py), c = (d * d - a * a - b * b) / (2 * a * b)
    ok = Math.abs(c) <= 1
    if (ok) { q2 = (Math.acos(c) / rad) * (up ? -1 : 1); q1 = (Math.atan2(py, px) - Math.atan2(b * Math.sin(q2 * rad), a + b * Math.cos(q2 * rad))) / rad }
    else { q2 = c > 1 ? 0 : 180; q1 = Math.atan2(py, px) / rad }
  }
  const elbow: [number, number] = [a * Math.cos(q1 * rad), a * Math.sin(q1 * rad)], hand: [number, number] = [elbow[0] + b * Math.cos((q1 + q2) * rad), elbow[1] + b * Math.sin((q1 + q2) * rad)]
  return { way, q1, q2, ok, elbow, hand, aim: way === 'place' ? [px, py] as [number, number] : undefined, far: a + b, near: Math.abs(a - b) }
}
export type Reach = ReturnType<typeof reach>

/* ---- Counting turns ---- */

export const SLOTS = 12
/** A disc with slots and two light barriers, a quarter of the way from one slot to the next apart. */
export function encoder(speed: number, t: number) {
  const turn = speed * t, a = (n: number) => (((n * SLOTS) % 1) + 1) % 1 < 0.5, b = (n: number) => (((n * SLOTS - 0.25) % 1) + 1) % 1 < 0.5
  return { speed, t, turn, a: a(turn), b: b(turn), count: Math.floor(turn * SLOTS * 4 + 1e-9), degrees: turn * 360, wave: Array.from({ length: 241 }, (_, i) => { const at = t - 2 + (i / 240) * 2; return { x: i / 120, a: a(speed * at), b: b(speed * at) } }) }
}
export type EncoderState = ReturnType<typeof encoder>

/* ---- Distance by echo ---- */

export const SOUND = 343
/** `t` in milliseconds after the pulse. Air temperature changes the speed of sound a little. */
export function echo(cm: number, celsius: number, tilt: number, t: number) {
  const speed = 331.3 + 0.606 * celsius, back = ((2 * cm) / 100 / speed) * 1000, heard = tilt <= 20
  return { cm, celsius, tilt, t, speed, back, heard, out: Math.min(cm, (t / 1000) * speed * 100), home: t > back / 2 ? Math.max(0, 2 * cm - (t / 1000) * speed * 100) : undefined, read: heard ? (back / 1000 / 2) * SOUND * 100 : undefined, done: t >= back }
}
export type Echo = ReturnType<typeof echo>
