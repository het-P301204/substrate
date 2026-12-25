/** Bugs that a review found once. Each test holds one of them down. */
import { describe, expect, it } from 'vitest'
import { Circuit } from './circuit-simulator/circuit'
import { assemble } from './cpu-simulator/cpu'
import { Logic } from './digital-logic/logic'
import { add, connect, MOST } from './engine/board'
import { parseAmount } from './engine/Inspector'
import type { Board, Settings } from './engine/types'
import { measure } from './instruments/waveforms'
import { Recorder } from './instruments/scope'
import { Iot } from './iot/iot'
import { compile } from './microcontroller/language'
import { library, Micro } from './microcontroller/micro'
import { boards } from './microcontroller/parts'
import { Network } from './networking/network'
import { checkConfig } from './persistence/files'
import { readSaved } from './persistence/store'
import { Robot } from './robotics/robot'

const board = (items: Record<string, [kind: string, set?: Settings]>, ...wires: string[]): Board => ({ items: Object.entries(items).map(([id, [kind, set]]) => ({ id, kind, x: 0, y: 0, ...(set ? { set } : {}) })), wires: wires.map((w) => w.split(' ') as [string, string]) })
const uno = board({ UNO1: ['uno'] })
const start = (code: string, b = uno) => { const m = new Micro(b, code); m.advance(1); return m.read() }
const program = (body: string, before = '') => `${before}\nvoid setup() { Serial.begin(9600); ${body} }\nvoid loop() { delay(100); }`
const faultIn = (source: string) => { const r = compile(source, library(boards.uno)); return 'fault' in r ? r.fault : undefined }

describe('programs that go wrong say so, and never take the page down', () => {
  it.each(['abs("a");', 'digitalWrite("LED", HIGH);', 'digitalWrite("__proto__", HIGH);', 'delay("long");', 'analogWrite(9, "x");', 'map("a", 0, 1, 0, 1);'])('%s', (body) => expect(faultIn(program(body))?.text).toMatch(/a number/))
  it('still prints both text and numbers', () => expect(start(program('Serial.println("a"); Serial.println(2);')).serial).toBe('a\n2\n'))
  it('reads several # lines in a row, after comments and indented', () => {
    const r = start(program('Serial.println(A + B);', '// first\n/* two\n lines */\n#define A 2\n  #define B 3 // three\n#include <Servo.h>\n'))
    expect(r.fault).toBeUndefined(); expect(r.serial).toBe('5\n')
  })
  it('stops definitions that grow without end, on the line that uses them', () => {
    const bomb = ['#define X0 1+1', ...Array.from({ length: 16 }, (_, n) => `#define X${n + 1} X${n}+X${n}`)].join('\n'), began = performance.now()
    expect(faultIn(program('int x = X16;', bomb))?.text).toMatch(/longer than the lab accepts/); expect(performance.now() - began).toBeLessThan(1500)
  })
  it('keeps starting values inside their type', () => expect(start(program('Serial.println(b); Serial.println(n);', 'byte b = 300; int n = 40000;')).serial).toBe('44\n-25536\n'))
  it('survives numbers that are not numbers', () => {
    const r = start(program('analogWrite(9, sqrt(-1)); Serial.println("on");')); expect(r.fault).toBeUndefined(); expect(r.serial).toBe('on\n')
  })
  it('gives a busy program only the time it was allowed', () => {
    const m = new Micro(uno, 'void setup() {}\nvoid loop() { for (int i = 0; i < 30000; i++) { long x = i * 3L; } }'), began = performance.now()
    m.advance(60, undefined, 11); expect(performance.now() - began).toBeLessThan(150)
  })
})

describe('the robot', () => {
  const robot = (code: string) => { const r = new Robot({ code, world: 'open', balance: 100, knobs: {} }); r.advance(0.5); return r }
  it('stays on the floor when it is told to drive at no number', () => { const r = robot('void setup() { robot.drive(sqrt(-1), 100); }\nvoid loop() { delay(10); }').read(); expect(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.a)).toBe(true) })
  it('can plot something called “constructor”', () => { const r = robot('void setup() {}\nvoid loop() { robot.plot("constructor", 3); delay(10); }'); expect(r.read().fault).toBeUndefined(); expect(r.plots.constructor.length).toBeGreaterThan(5) })
  it('wants a name for a plot', () => expect(robot('void setup() { robot.plot(1, 2); }\nvoid loop() {}').read().fault?.text).toMatch(/text/))
})

describe('files and storage', () => {
  const circuit = (raw: unknown) => checkConfig('circuit', { board: raw })
  it('refuses names that JavaScript uses itself', () => {
    for (const id of ['__proto__', 'constructor', 'toString']) expect(circuit({ items: [{ id, kind: 'resistor', x: 0, y: 0 }], wires: [] }), id).toMatch(/name/)
    expect(circuit({ items: [{ id: 'R1', kind: ['resistor'], x: 0, y: 0 }], wires: [] })).toMatch(/no part/)
    expect(circuit({ items: [{ id: 'R1', kind: 'resistor', x: 0, y: 0, set: 'x' }], wires: [] })).toMatch(/settings/)
    expect(circuit({ items: [{ id: 'R1', kind: 'resistor', x: 0, y: 0 }], wires: [] })).toBeUndefined()
  })
  it('takes only well-formed entries out of storage', () => {
    for (const raw of [null, 3, 'x', [], { runs: null, saves: {} }]) expect(readSaved(raw)).toEqual({ runs: {}, saves: [] })
    const good = { id: 'a', experiment: 'bench', lab: 'electronics', sim: 'circuit', name: 'Mine', config: {}, created: 1, updated: 1 }
    const r = readSaved({ runs: { a: null, b: { steps: 'x', tried: [1, 'y'], updated: 5 } }, saves: [null, { id: 3 }, good] })
    expect(r.saves).toEqual([good]); expect(r.runs).toEqual({ b: { config: undefined, steps: [], tried: [1], updated: 5 } })
  })
})

describe('boards', () => {
  it('stop growing at the size that can be opened again', () => {
    let b: Board = { items: [], wires: [] }
    for (let n = 0; n < MOST.items + 5; n++) b = add(b, { id: `R${n}`, kind: 'resistor', x: 0, y: 0 })
    expect(b.items).toHaveLength(MOST.items); expect(checkConfig('circuit', { board: b })).toBeUndefined()
    const full = { ...b, wires: Array.from({ length: MOST.wires }, () => ['R1.a', 'R2.b'] as [string, string]) }
    expect(connect(full, 'R3.a', 'R4.b')).toBe(full)
  })
  it.each([['1,000 lx', 'lx', 1000], ['1,234,000', '', 1234000], ['10 m', 'm', 10], ['500 mm', 'm', 0.5], ['1.5 km', 'm', 1500], ['5 km', 'km', 5], ['20 dBm', 'dBm', 20], ['-70 dBm', 'dBm', -70], ['45°', '°', 45], ['12 cm', 'cm', 12], ['20 ms', 's', 0.02], ['20 ms', 'ms', 20], ['4k7', 'Ω', 4700], ['4,7k', 'Ω', 4700], ['0,250', 'V', 0.25], ['100 nF', 'F', 1e-7], ['2 MHz', 'Hz', 2e6], ['50%', '%', 50]])('reads %s in a field of %s', (text, unit, expected) => expect(parseAmount(text, unit)).toBeCloseTo(expected, 10))
  it.each(['', 'abc', '1,2,3', '5 5'])('does not read “%s”', (text) => expect(parseAmount(text, 'V')).toBeUndefined())
})

describe('engines', () => {
  it('a mesh of radios delivers a message once, and comes to rest', () => {
    const b = board({ TEMP1: ['thermometer', { value: 22 }], DEV1: ['device', { topic: 'home/room', every: 1 }], RAD1: ['radio', { loss: 0 }], RAD2: ['radio', { loss: 0 }], RAD3: ['radio', { loss: 0 }], HUB1: ['gateway', { broker: true }], APP1: ['app', { topic: 'home/#' }] },
      'TEMP1.r DEV1.l', 'DEV1.r RAD1.l', 'RAD1.r RAD2.l', 'RAD2.r RAD3.l', 'RAD3.r RAD1.l', 'RAD3.r HUB1.l', 'HUB1.r APP1.l')
    const began = performance.now(), iot = new Iot(b); iot.advance(20000)
    const arrived = iot.read().events.filter((e) => e.kind === 'hub').map((e) => e.id)
    expect(performance.now() - began).toBeLessThan(1000); expect(arrived.length).toBeGreaterThan(10); expect(new Set(arrived).size).toBe(arrived.length)
  })
  it('the assembler reads very long lines quickly', () => {
    const began = performance.now(); assemble(`LOAD R0, [${' '.repeat(18000)}x`); assemble(';'.repeat(19000)); expect(performance.now() - began).toBeLessThan(200)
  })
  it('offers no truth table for a circuit that remembers', () => {
    const latch = board({ S: ['in'], R: ['in'], G1: ['nor'], G2: ['nor'], Q: ['out'] }, 'R.y G1.a', 'G2.y G1.b', 'S.y G2.b', 'G1.y G2.a', 'G1.y Q.a'), plain = board({ A: ['in'], B: ['in'], G1: ['nor'], Q: ['out'] }, 'A.y G1.a', 'B.y G1.b', 'G1.y Q.a')
    expect(new Logic(latch).read().table).toBeUndefined(); expect(new Logic(plain).read().table).toBeDefined()
  })
  it('gives out addresses in a very small network', () => {
    const b = board({ PC1: ['pc', { auto: true }], GW1: ['gateway', { ip1: '192.168.1.1', mask1: '255.255.255.248', ip2: '203.0.113.7' }] }, 'PC1.eth GW1.lan')
    const n = new Network(b), r = n.run({ from: 'PC1', do: 'dhcp' })
    expect(JSON.stringify(r)).toMatch(/192\.168\.1\.[2-6]"/)
  })
  it('an ohmmeter leaves nothing behind in a capacitor', () => {
    const c = new Circuit(board({ C1: ['capacitor', { farads: 1e-6 }], GND1: ['ground'] }, 'C1.b GND1.g')); c.setMeter({ mode: 'ohms', red: 'C1.a', black: 'C1.b' })
    for (let n = 0; n < 200; n++) c.advance(1e-3)
    c.setMeter({ mode: 'volts', red: 'C1.a', black: 'C1.b' }); c.reset(); c.settle()
    expect(Math.abs(c.volts('C1.a'))).toBeLessThan(1e-6)
  })
  it('the oscilloscope measures 100 kHz correctly with a slow time base, and draws its full height', () => {
    const r = new Recorder(), dt = 5e-7, keep = 0.022
    for (let n = 1; n <= 60000; n++) r.add(n * dt, 3 * Math.sin(2 * Math.PI * 1e5 * n * dt), 0, keep)
    expect(measure(r.one)!.frequency! / 1e5).toBeCloseTo(1, 2)
    const { one } = r.shown(0.01); expect(one.length).toBeLessThan(7000); expect(one[0].t).toBeLessThanOrEqual(60000 * dt - 0.01)
    expect(Math.max(...one.map((s) => s.v))).toBeGreaterThan(2.8); expect(Math.min(...one.map((s) => s.v))).toBeLessThan(-2.8)
  })
  it('the oscilloscope forgets what has left the screen', () => {
    const r = new Recorder()
    for (let n = 1; n <= 3000; n++) r.add(n * 1e-5, n < 1500 ? 9 : 1, 0, 0.005)
    expect(measure(r.one)!.max).toBe(1)
  })
})
