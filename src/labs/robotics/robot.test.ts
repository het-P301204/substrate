import { describe, expect, it } from 'vitest'
import { BODY, Robot, turnRadius, type RobotSetup } from './robot'
import { getWorld, ray, toLine, touches } from './world'

const make = (code: string, world = 'open', more: Partial<RobotSetup> = {}) => new Robot({ code, world, balance: 100, knobs: {}, ...more })
const drive = (l: number, r: number, more: Partial<RobotSetup> = {}) => make(`void setup() { robot.drive(${l}, ${r}); }\nvoid loop() { delay(10); }`, 'open', more)

describe('movement', () => {
  it('drives straight at the speed the wheels turn', () => {
    const r = drive(127.5, 127.5); r.advance(2)
    const at = r.read()
    expect(at.speeds[0]).toBeCloseTo((127 / 255) * BODY.top, 2); expect(at.y).toBeCloseTo(80, 6); expect(at.a).toBeCloseTo(0, 6)
    // The motors need a moment to get going, which costs speed × lag of distance.
    expect(at.x - 40).toBeCloseTo(at.speeds[0] * (2 - BODY.lag), 0)
  })
  it('turns on a circle whose radius follows from the two wheel speeds', () => {
    const r = drive(60, 120); r.advance(1)
    const points = Array.from({ length: 3 }, () => { r.advance(0.6); return [r.x, r.y] })
    const [[ax, ay], [bx, by], [cx, cy]] = points
    const sides = [Math.hypot(ax - bx, ay - by), Math.hypot(bx - cx, by - cy), Math.hypot(cx - ax, cy - ay)], area = Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2
    expect((sides[0] * sides[1] * sides[2]) / (4 * area)).toBeCloseTo(turnRadius(60, 120), 1); expect(turnRadius(60, 120)).toBe(21); expect(turnRadius(50, 50)).toBe(Infinity)
  })
  it('turns on the spot when the wheels turn against each other, left for a faster right wheel', () => {
    const r = drive(-100, 100); r.advance(1); expect(Math.hypot(r.x - 40, r.y - 80)).toBeLessThan(0.01); expect(r.a).toBeGreaterThan(1)
  })
  it('stands still below the friction limit, and drifts when one motor is weaker', () => {
    const weak = drive(20, 20); weak.advance(1); expect(weak.read().travelled).toBe(0); expect(weak.read().problems[0].text).toContain('friction')
    const r = drive(150, 150, { balance: 90 }); r.advance(2); expect(r.a).toBeLessThan(-0.1)
  })
  it('counts wheel turns', () => { const r = drive(100, 100); r.advance(2); expect(r.ticks(0)).toBe(Math.trunc(((r.x - 40) / (2 * Math.PI * BODY.wheel)) * BODY.slots)) })
  it('stops at a wall', () => { const r = make('void setup() { robot.drive(200, 200); }\nvoid loop() { delay(10); }', 'wall'); r.advance(6); expect(r.read().bumps).toBe(1); expect(r.x).toBeLessThanOrEqual(191); expect(r.x).toBeGreaterThan(190) })
})

describe('sensors', () => {
  it('measures the distance to walls and edges', () => {
    const w = getWorld('wall')
    expect(ray(w, 30, 80, 0)).toBeCloseTo(170); expect(ray(w, 30, 80, Math.PI)).toBeCloseTo(30); expect(ray(w, 30, 10, 0)).toBeCloseTo(210); expect(ray(w, 30, 80, Math.PI / 2)).toBeCloseTo(80)
    expect(make('void setup() {}\nvoid loop() {}', 'wall').distance()).toBeCloseTo(170 - BODY.radius, 0)
    expect(touches(w, 195, 80, 9)).toBe(true); expect(touches(w, 180, 80, 9)).toBe(false)
  })
  it('sees the line, and says on which side it is', () => {
    const w = getWorld('line'); expect(toLine(w, w.start.x, w.start.y)).toBeLessThan(1)
    const r = make('void setup() {}\nvoid loop() {}', 'line'); expect(r.darkness()[2]).toBeGreaterThan(500)
    r.a -= 0.25; expect(r.position()).toBeLessThan(0); r.a += 0.5; expect(r.position()).toBeGreaterThan(0)
  })
})

describe('programs', () => {
  it('avoid an obstacle', () => {
    const r = make('void setup() {}\nvoid loop() { if (robot.distance() < 25) robot.stop(); else robot.drive(120, 120); delay(20); }', 'wall')
    r.advance(8); expect(r.read().bumps).toBe(0); expect(r.speeds[0]).toBeCloseTo(0, 2); expect(r.x).toBeGreaterThan(155)
  })
  it('follow the line with proportional control, using a knob that can change while running', () => {
    const r = make('void setup() {}\nvoid loop() { float e = robot.linePosition(); robot.drive(90 + KP * e, 90 - KP * e); robot.plot("error", e); delay(10); }', 'line', { knobs: { KP: { value: 1, min: 0, max: 5, step: 0.1, name: 'P' } } })
    r.advance(25); expect(r.read().laps).toBeGreaterThan(0.9); expect(r.read().offLine).toBeLessThan(2); expect(r.plots.error.length).toBeGreaterThan(100)
    r.setup.knobs.KP.value = 0; r.advance(5); expect(r.read().offLine).toBeGreaterThan(5)
  })
  it('reports mistakes, and stops', () => { expect(make('void setup() { robot.fly(); }\nvoid loop() {}').read().fault!.text).toContain('nothing called fly'); const r = make('void setup() { robot.line(9); }\nvoid loop() {}'); r.advance(1); expect(r.read().fault!.text).toContain('0 to 4') })
})
