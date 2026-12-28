import { resolves } from '@/engineering/links'
import { beforeAll, describe, expect, it } from 'vitest'
import { abbreviations, domains, getDevice, getLab, getLesson, getTerm, getTopic, shortFormsIn } from '@/content'
import { checkConfig, kindsOf, readFile } from '../persistence/files'
import { getWorld } from '../robotics/world'
import { benches } from './benches'
import { experiments, experimentsIn, getExperiment, loadExperiments, rooms, type Experiment, type SimId } from '.'
import { CircuitPlayer, CpuPlayer, RiscvPlayer, IotPlayer, LogicPlayer, MicroPlayer, NetworkPlayer, Player, RobotPlayer, ScenePlayer } from './play'

const texts = new Map<string, Experiment>()
beforeAll(async () => { for (const r of rooms) for (const e of await loadExperiments(r.id)) texts.set(e.id, e) })
const text = (id: string) => texts.get(id)!

describe('the fourteen laboratories', () => {
  it('all exist, each with experiments, an open bench and a word about its limits', () => {
    expect(rooms).toHaveLength(14)
    for (const r of rooms) {
      expect(domains.some((d) => d.id === r.domain), r.id).toBe(true); expect(experimentsIn(r.id).length, r.id).toBeGreaterThanOrEqual(4); expect(r.model.length, r.id).toBeGreaterThan(120); expect(r.objectives.length).toBe(3)
      expect(checkConfig(r.sim, benches[r.id]), r.id).toBeUndefined()
      expect(getLab(r.id), `${r.id} must not share an address with an instrument`).toBeUndefined()
    }
  })
  it('have a text for every experiment in the catalogue, and none besides', () => {
    expect([...texts.keys()].sort()).toEqual(experiments.map((e) => e.id).sort()); expect(new Set(experiments.map((e) => e.id)).size).toBe(experiments.length)
    for (const e of experiments) { expect(text(e.id).sim, e.id).toBe(e.sim); for (const t of e.topics) expect(getTopic(t), `${e.id}: ${t}`).toBeDefined(); for (const a of e.after ?? []) expect(getExperiment(a), `${e.id}: ${a}`).toBeDefined() }
  })
  it('include the fifteen demonstrations of the brief', () => {
    for (const id of ['led-circuit', 'ohms-law', 'series-parallel', 'voltage-divider', 'transistor-switch', 'logic-gates', 'binary-adder', 'run-a-program', 'blink', 'temperature-sensor', 'simple-lan', 'router-forwarding', 'tcp-handshake', 'mqtt-messaging', 'obstacle-robot']) expect(getExperiment(id), id).toBeDefined()
  })
})

describe('every experiment', () => {
  it('has all its parts', () => {
    for (const e of texts.values()) {
      expect(e.intro.length, e.id).toBeGreaterThan(180); expect(e.background.length, e.id).toBeGreaterThanOrEqual(3); expect(e.objectives.length, e.id).toBeGreaterThanOrEqual(3); expect(e.parts.length, e.id).toBeGreaterThan(0)
      expect(e.steps.length, e.id).toBeGreaterThanOrEqual(3); expect(e.explanation.filter((x) => typeof x === 'string').join(' ').length, e.id).toBeGreaterThan(300); expect(e.simplified.length, e.id).toBeGreaterThan(80); expect(e.challenges.length, e.id).toBeGreaterThan(0); expect(e.see.length, e.id).toBeGreaterThan(0)
      for (const s of [...e.steps, ...e.challenges]) expect(s.when, `${e.id}: ${s.text}`).toBeTypeOf('function')
    }
  })
  it('asks questions whose answers are explained', () => {
    for (const e of texts.values()) {
      expect(new Set(e.questions.map((q) => q.id)).size, e.id).toBe(e.questions.length); expect(e.questions.length, e.id).toBeGreaterThanOrEqual(3)
      for (const q of e.questions) { if ('model' in q) { expect(q.model.length, e.id).toBeGreaterThan(40); continue } expect(q.answers.filter((a) => a.right), `${e.id} ${q.id}`).toHaveLength(1); expect(q.answers).toHaveLength(3); for (const a of q.answers) expect(a.why.length, `${e.id} ${q.id}`).toBeGreaterThan(12) }
    }
  })
  it('only leads to places and words that exist, and explains its short forms', () => {
    const missing = new Set<string>()
    // Names of parts and terminals, such as R1, FF2 or CLK, are written on the bench itself.
    const label = /^([A-Z]{1,6}\d{1,2}|CI|CO|CLK|QN|LD|EN|VCC|GET|HTTP1|MOV|SUB|CMP|JMP|JZ|JN|STORE|OUT|HALT|DATA|SPEED|GOAL|LEFT|RIGHT|HIGH|LOW|INPUT|INPUTPULLUP|OUTPUT)$/
    for (const e of texts.values()) {
      for (const { to } of e.see) {
        const [, a, b, c] = to.split('/')
        expect(a === 'learn' ? getLesson(b) : a === 'lab' && c ? getExperiment(c)?.lab === b : a === 'lab' ? getLab(b) : a === 'how-things-work' ? getDevice(b) : resolves(to), `${e.id}: ${to}`).toBeTruthy()
        expect(c, `${e.id} must not lead to itself`).not.toBe(e.id)
      }
      const words = JSON.stringify([e.intro, e.background, e.objectives, e.parts, e.explanation.filter((x) => typeof x === 'string'), e.simplified, e.questions, e.steps.map((s) => [s.text, s.hint]), e.challenges.map((s) => [s.text, s.hint])])
      for (const [, id] of words.matchAll(/\[\[([a-z][\w-]*)/g)) expect(getTerm(id), `${e.id}: ${id}`).toBeDefined()
      for (const f of shortFormsIn(words.replace(/`[^`]*`/g, ''))) if (!abbreviations[f] && !label.test(f)) missing.add(f)
    }
    expect([...missing]).toEqual([])
  })
  it('starts and ends with a valid bench, offers only parts that exist, and does not begin half done', () => {
    for (const e of texts.values()) {
      expect(checkConfig(e.sim, e.start), e.id).toBeUndefined(); if (e.solution) expect(checkConfig(e.sim, e.solution), `${e.id} solution`).toBeUndefined()
      const kinds = kindsOf[e.sim]
      for (const k of e.palette ?? []) expect(kinds?.[k], `${e.id}: ${k}`).toBeDefined()
      for (const config of [e.start, e.solution]) if (kinds && config && e.palette) for (const i of (config as { board: { items: { kind: string }[] } }).board.items) if (i.kind !== 'uno') expect(e.palette, `${e.id} uses ${i.kind}`).toContain(i.kind)
      expect(readFile(JSON.stringify({ format: 'substrate-lab', version: 1, name: 'x', lab: 'y', experiment: e.id, sim: e.sim, config: e.start })), e.id).toHaveProperty('file')
    }
  })
  it('leaves room between parts on every board', () => {
    for (const e of texts.values()) for (const config of [e.start, e.solution]) {
      const kinds = kindsOf[e.sim], board = (config as { board?: { items: { id: string; kind: string; x: number; y: number; turn?: number }[] } } | undefined)?.board
      if (!kinds || !board) continue
      const boxes = board.items.map((i) => { const k = kinds[i.kind], odd = (i.turn ?? 0) % 2; return { id: i.id, l: i.x, t: i.y, r: i.x + (odd ? k.h : k.w), b: i.y + (odd ? k.w : k.h) } })
      for (const [n, a] of boxes.entries()) for (const z of boxes.slice(n + 1)) expect(a.l < z.r && z.l < a.r && a.t < z.b && z.t < a.b, `${e.id}: ${a.id} covers ${z.id}`).toBe(false)
    }
  })
})

/* ---- Working through them ---- */

const finished = (p: Player<never> | Player<SimId>, ...tried: number[]) => {
  const left = p.e.steps.findIndex((_, n) => !p.done.includes(n))
  expect(left, `${p.e.id}, step ${left + 1}: ${p.e.steps[left]?.text}`).toBe(-1)
  for (const n of tried) expect(p.tried, `${p.e.id}, challenge ${n + 1}: ${p.e.challenges[n].text}`).toContain(n)
}
const circuit = (id: string) => new CircuitPlayer(text(id)), logic = (id: string) => new LogicPlayer(text(id)), riscv = (id: string) => new RiscvPlayer(text(id)).start(), cpu = (id: string) => new CpuPlayer(text(id)).start(), micro = (id: string) => new MicroPlayer(text(id)), net = (id: string) => new NetworkPlayer(text(id)), iot = (id: string) => new IotPlayer(text(id)), robot = (id: string) => new RobotPlayer(text(id)), scene = (id: string) => new ScenePlayer(text(id)).set({})

describe('electronics, step by step', () => {
  it('led-circuit', () => finished(circuit('led-circuit').wire('BAT1.p R1.a').wire('R1.b LED1.a').wire('LED1.k BAT1.n').power().set('R1', { ohms: 470 }).set('R1', { ohms: 100 }).cut('LED1').wire('R1.b LED1.k', 'LED1.a BAT1.n').cut('LED1').set('R1', { ohms: 330 }).add('LED2', 'led').wire('R1.b LED1.a', 'LED1.k LED2.a', 'LED2.k BAT1.n'), 0, 1, 2))
  it('ohms-law', () => finished(circuit('ohms-law').power().set('PSU1', { volts: 10 }).set('R1', { ohms: 2000 }).set('PSU1', { volts: 12 }).set('R1', { ohms: 600 }).set('R1', { ohms: 100 }).set('R1', { ohms: 5 }).set('R1', { ohms: 470 }).power(false).meter('ohms', 'R1.a', 'R1.b'), 0, 1, 2))
  it('series-parallel', () => {
    const p = circuit('series-parallel').wire('BAT1.p LAMP1.a', 'LAMP1.b LAMP2.a', 'LAMP2.b BAT1.n').wire('BAT2.p LAMP3.a', 'BAT2.p LAMP4.a', 'LAMP3.b BAT2.n', 'LAMP4.b BAT2.n').power().cut('LAMP1.a').cut('LAMP3.b')
    finished(p); p.add('LAMP5', 'lamp', { ohms: 120 }).wire('BAT1.p LAMP5.a', 'LAMP5.b LAMP1.a')
    p.cut('LAMP1', 'LAMP2', 'LAMP5').wire('BAT1.p LAMP1.a', 'LAMP1.b LAMP2.a', 'LAMP1.b LAMP5.a', 'LAMP2.b BAT1.n', 'LAMP5.b BAT1.n'); finished(p, 0, 1)
  })
  it('voltage-divider', () => {
    const p = circuit('voltage-divider').wire('BAT1.p R1.a', 'R1.b R2.a', 'R2.b BAT1.n').power().meter('volts', 'R2.a', 'R2.b').set('R1', { ohms: 20000 }).add('R3', 'resistor', { ohms: 10000 }).wire('R3.a R2.a', 'R3.b R2.b')
    finished(p); p.set('R1', { ohms: 2000 }).set('R2', { ohms: 1100 }); finished(p, 0)
  })
  it('transistor-switch', () => {
    const p = circuit('transistor-switch').wire('Q1.e BAT1.n').wire('BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b Q1.b').power().set('SW1', { on: true }).set('R1', { ohms: 330000 })
    finished(p); p.drop('Q1').add('M1', 'nmos').wire('R2.b LED1.a', 'LED1.k M1.d', 'M1.s BAT1.n', 'R1.b M1.g').set('R1', { ohms: 10000 }); finished(p, 0)
    p.set('SW1', { on: false }); expect(p.last!.parts.LED1.i).toBeGreaterThan(0.005); p.add('R9', 'resistor', { ohms: 100000 }).wire('R9.a M1.g', 'R9.b M1.s'); finished(p, 1)
  })
  it('waveforms', () => {
    const p = circuit('waveforms').power().scope({ one: 'GEN1.p' }).run(2).set('GEN1', { hertz: 5000 }).scope({ time: 5e-5 }).run(3).set('GEN1', { amplitude: 4 }).run(3).set('GEN1', { shape: 'square' }).run(2).set('GEN1', { offset: 3 }).run(3)
    finished(p); p.set('GEN1', { offset: 0, shape: 'sine' }).meter('ac', 'R1.a', 'R1.b').run(6); finished(p, 0)
    p.cut('R1').add('C1', 'capacitor').wire('GEN1.p C1.a', 'C1.b R1.a', 'R1.b GEN1.n').set('GEN1', { hertz: 200 }).scope({ two: 'R1.a', time: 2e-3 }).run(4); finished(p, 1)
  })
  it('rc-charging', () => finished(circuit('rc-charging').power().set('SW1', { on: true }).run(1.6).set('SW1', { on: false }).run(1).set('C1', { farads: 1e-6 }).set('SW1', { on: true }).run(1).set('C1', { farads: 5.6e-5 }).run(0.2).scope({ two: 'R1.a' }), 0, 1))
  it('rectifier', () => {
    const p = circuit('rectifier').wire('GEN1.p D1.a', 'D1.k R1.a', 'R1.b GEN1.n').scope({ one: 'GEN1.p', two: 'R1.a' }).power().run(3).cut('D1').wire('GEN1.p D1.k', 'D1.a R1.a')
    finished(p); p.cut('D1').wire('GEN1.p D1.a', 'D1.k R1.a').add('C1', 'capacitor', { farads: 1e-4 }).wire('C1.a R1.a', 'C1.b R1.b').run(6); finished(p, 0)
    p.drop('C1').set('GEN1', { amplitude: 0.5 }).run(5); finished(p, 1)
  })
})
describe('circuit design, step by step', () => {
  it('design-indicator', () => {
    const p = circuit('design-indicator').wire('LED2.k BAT1.n').power().set('R1', { ohms: 680 }).set('BAT1', { volts: 14.4 }); finished(p)
    p.cut('LED2.k').add('LED3', 'led').wire('LED2.k LED3.a', 'LED3.k BAT1.n').set('R1', { ohms: 560 }); finished(p, 0)
    p.set('BAT1', { volts: 11 }).set('LED1', { colour: 'blue' }).set('LED2', { colour: 'blue' }).set('LED3', { colour: 'blue' }).set('R1', { ohms: 220 }); finished(p, 1)
  })
  it('design-filter', () => {
    const p = circuit('design-filter').power().run(3).set('GEN1', { hertz: 10000 }).scope({ time: 5e-5 }).run(4).set('C1', { farads: 1.5e-7 }).run(12).set('GEN1', { hertz: 100 }).scope({ time: 2e-3 }).run(4); finished(p)
    p.set('GEN1', { hertz: 1060 }).scope({ time: 2e-4 }).run(6); finished(p, 0)
    p.cut('R1', 'C1').wire('GEN1.p C1.a', 'C1.b R1.a', 'R1.b GEN1.n').scope({ two: 'R1.a', time: 2e-3 }).set('GEN1', { hertz: 100 }).set('C1', { farads: 1e-7 }).run(5); finished(p, 1)
  })
  it('design-relay-driver', () => {
    const p = circuit('design-relay-driver').wire('K1.b Q1.c', 'Q1.e BAT1.n', 'BAT1.p SW1.a', 'SW1.b R1.a', 'R1.b Q1.b').power().set('SW1', { on: true }).run(2).set('SW1', { on: false }).run(0.2).add('D1', 'diode').wire('D1.a Q1.c', 'D1.k BAT1.p').run(3).set('SW1', { on: true }).run(4).set('SW1', { on: false }).run(4); finished(p)
    p.set('R1', { ohms: 22000 }).set('SW1', { on: true }).run(4); finished(p, 0); p.cut('D1').wire('D1.k Q1.c', 'D1.a BAT1.p').run(0.1); finished(p, 1)
  })
  it('design-supply', () => {
    const p = circuit('design-supply').power().run(3).set('C1', { farads: 1e-3 }).run(5).set('R1', { ohms: 220 }).set('C1', { farads: 2.2e-3 }).run(8); finished(p)
    p.cut('GEN1', 'D1').add('D2', 'diode').add('D3', 'diode').add('D4', 'diode').wire('GEN1.p D1.a', 'D1.k C1.a', 'GEN1.n D2.a', 'D2.k C1.a', 'C1.b D3.a', 'D3.k GEN1.p', 'C1.b D4.a', 'D4.k GEN1.n').set('C1', { farads: 4.7e-4 }).add('GND1', 'ground').wire('GND1.g C1.b').run(6); finished(p, 0); expect(p.last!.scope!.two!.peakToPeak).toBeLessThan(1)
  })
})
describe('digital logic, step by step', () => {
  it('logic-gates', () => {
    const p = logic('logic-gates').wire('IN1.y AND1.a', 'IN2.y AND1.b', 'AND1.y OUT1.a').flip({ IN1: 1, IN2: 1 }).drop('AND1').add('XOR1', 'xor').wire('IN1.y XOR1.a', 'IN2.y XOR1.b', 'XOR1.y OUT1.a').load(text('logic-gates').solution as never); finished(p)
    for (const id of ['AND1', 'NOT1', 'OR1', 'AND2']) p.drop(id)
    for (const id of ['A', 'B', 'C', 'D']) p.add(id, 'nand')
    p.wire('IN1.y A.a', 'IN2.y A.b', 'A.y B.a', 'IN1.y B.b', 'A.y C.a', 'IN2.y C.b', 'B.y D.a', 'C.y D.b', 'D.y OUT1.a'); finished(p, 0)
    p.cut('OUT1').add('IN3', 'in').add('F', 'full').wire('IN1.y F.a', 'IN2.y F.b', 'IN3.y F.ci', 'F.co OUT1.a'); finished(p, 1)
  })
  it('binary-adder', () => {
    const p = logic('binary-adder').wire('A0.y XOR1.a', 'B0.y XOR1.b', 'XOR1.y S0.a').wire('A0.y AND1.a', 'B0.y AND1.b').wire('A1.y FA1.a', 'B1.y FA1.b', 'AND1.y FA1.ci').wire('FA1.s S1.a', 'FA1.co S2.a').flip({ A0: 1, A1: 1, B1: 1 }); finished(p)
    p.add('DIG1', 'digit').wire('S0.a DIG1.d0', 'S1.a DIG1.d1', 'S2.a DIG1.d2'); finished(p, 1)
    p.drop('FA1').add('H1', 'half').add('H2', 'half').add('O1', 'or').wire('A1.y H1.a', 'B1.y H1.b', 'H1.s H2.a', 'AND1.y H2.b', 'H2.s S1.a', 'H1.c O1.a', 'H2.c O1.b', 'O1.y S2.a'); finished(p, 0)
  })
  it('binary-subtraction', () => {
    const p = logic('binary-subtraction').wire('XOR1.y FA1.b', 'XOR2.y FA2.b').wire('M.y XOR1.b', 'M.y XOR2.b').wire('M.y FA1.ci').flip({ M: 1, A1: 1, A0: 1, B0: 1 }); finished(p)
    p.flip({ A1: 0, A0: 1, B1: 1, B0: 0 }).add('NOR1', 'nor').add('OUT1', 'out').wire('S0.a NOR1.a', 'S1.a NOR1.b', 'NOR1.y OUT1.a'); finished(p, 0, 1)
  })
  it('simple-alu', () => {
    const p = logic('simple-alu').wire('AND1.y MX1.d0', 'OR1.y MX1.d1', 'XOR1.y MX1.d2', 'FA1.s MX1.d3').wire('S0.y MX1.s0', 'S1.y MX1.s1').flip({ S0: 1, A: 1 }).flip({ S0: 0 }).flip({ S0: 1, S1: 1, B: 1, CI: 1 }); finished(p)
    p.drop('XOR1').add('N1', 'not').wire('A.y N1.a', 'N1.y MX1.d2'); finished(p, 0)
    p.drop('N1').drop('MX1').add('X9', 'xor').add('M1', 'mux').add('M2', 'mux').add('M3', 'mux').wire('A.y X9.a', 'B.y X9.b', 'AND1.y M1.d0', 'OR1.y M1.d1', 'S0.y M1.s', 'X9.y M2.d0', 'FA1.s M2.d1', 'S0.y M2.s', 'M1.y M3.d0', 'M2.y M3.d1', 'S1.y M3.s', 'M3.y Y.a'); finished(p, 1)
  })
  it('four-bit-counter', () => {
    const p = logic('four-bit-counter').wire('CLK1.y FF1.clk', 'FF1.qn FF1.d').wire('FF1.q DIG1.d0').beat(3).wire('FF1.qn FF2.clk', 'FF2.qn FF2.d', 'FF2.q DIG1.d1').wire('FF2.qn FF3.clk', 'FF3.qn FF3.d', 'FF3.q DIG1.d2', 'FF3.qn FF4.clk', 'FF4.qn FF4.d', 'FF4.q DIG1.d3').clear().beat(10); finished(p)
    p.add('AND1', 'and').wire('FF2.q AND1.a', 'FF4.q AND1.b', 'AND1.y FF1.r', 'AND1.y FF2.r', 'AND1.y FF3.r', 'AND1.y FF4.r').clear().beat(24); finished(p, 0)
    for (const id of ['FF1', 'FF2', 'FF3', 'FF4', 'AND1']) p.drop(id)
    p.add('CNT1', 'counter').add('IN1', 'in', { on: true }).wire('IN1.y CNT1.en', 'CLK1.y CNT1.clk').clear().beat(5); finished(p, 1)
  })
  it('memory-register', () => {
    const p = logic('memory-register').flip({ D0: 1, D2: 1 }).beat(1).flip({ LD: 1 }).beat(1).flip({ LD: 0 }).flip({ D2: 0, D3: 1 }).beat(4); finished(p)
    p.add('REG2', 'register').add('ON', 'in', { on: true }).wire('REG1.q0 REG2.d0', 'REG1.q2 REG2.d2', 'ON.y REG2.ld', 'CLK1.y REG2.clk').beat(2).add('FF1', 'dff').add('MUX1', 'mux').wire('MUX1.y FF1.d', 'MUX1.d0 FF1.q'); finished(p, 0, 1)
  })
  it('state-machine', () => {
    const p = logic('state-machine').wire('FF1.qn FF1.d').wire('XOR1.y FF2.d', 'FF1.q XOR1.a', 'FF2.q XOR1.b').wire('FF2.qn RED.a', 'FF1.q AMBER.a').wire('AND1.y GREEN.a', 'FF2.q AND1.a', 'FF1.qn AND1.b').beat(6); finished(p)
    p.cut('XOR1.y', 'FF1.qn FF1.d').add('GO', 'in', { on: true }).add('MA', 'mux').add('MB', 'mux').wire('FF1.q MA.d0', 'FF1.qn MA.d1', 'GO.y MA.s', 'MA.y FF1.d', 'FF2.q MB.d0', 'XOR1.y MB.d1', 'GO.y MB.s', 'MB.y FF2.d').beat(2); finished(p, 0)
  })
})
describe('assembly, step by step', () => {
  const end = '\nli a0, 0\nli a7, 93\necall\n', print = '\nli a7, 1\necall'
  it('riscv-first-program', () => {
    const p = riscv('riscv-first-program').run().code((c) => c.replace('add  a0', 'sub  a0')).run().code((c) => c.replace('sub  a0', 'add  a0').replace('25  ', '983 ')).run(); finished(p)
    p.code(`li a0, 21\nslli a0, a0, 1${print}${end}`).run().code(`li t0, 5000${end}`).run(); finished(p, 0, 1)
  })
  it('riscv-loop', () => {
    const p = riscv('riscv-loop').run().code((c) => c.replace('t1, 10 ', 't1, 100')).run().code((c) => c.replace('t0, 1  ', 't0, 2  ').replace('t0, t0, 1', 't0, t0, 2')).run(); finished(p)
    p.code(`li t0, 100\naddi t1, t0, 1\nmul a0, t0, t1\nsrli a0, a0, 1${print}${end}`).run().code(`li t0, 5\nx: mv a0, t0${print}\naddi t0, t0, -1\nbnez t0, x${end}`).run(); finished(p, 0, 1)
  })
  it('riscv-bytes', () => {
    const p = riscv('riscv-bytes').run().code((c) => c.replace('lw   a0, 0(t1)', 'lw   a0, 16(t1)')).run().code((c) => c.replace('16(t1)', '2(t1)')).run()
    const sum = (more = '') => `.data\nnumber: .word 0x12345678\nlist: .word 4, 8, 15, 16, 23\n.text\nla t1, list${more}\nli t2, 5\nli a0, 0\nx: lw t3, 0(t1)\nadd a0, a0, t3\naddi t1, t1, 4\naddi t2, t2, -1\nbnez t2, x${print}${end}`
    p.code(sum()).run(); finished(p); p.code(sum('\nli t4, 7\nsw t4, 8(t1)')).run()
    p.code(`.data\nn: .word 0x12345678\n.text\nla t0, n\nlbu a0, 0(t0)\nlbu a1, 1(t0)\nlbu a2, 2(t0)\nlbu a3, 3(t0)\nsb a3, 0(t0)\nsb a2, 1(t0)\nsb a1, 2(t0)\nsb a0, 3(t0)${end}`).run(); finished(p, 0, 1)
  })
  it('riscv-function', () => {
    const p = riscv('riscv-function').run().code((text('riscv-function').solution as { code: string }).code).run().code((c) => c.replace('lw   ra', '# lw   ra')).run(400); finished(p)
    p.code(`li a0, 17\nli a1, 71\ncall max${print}${end}\nmax: bge a0, a1, done\nmv a0, a1\ndone: ret`).run()
    p.code((text('riscv-function').solution as { code: string }).code.replace('        call sum\n', '        li s0, 99\n        call sum\n').replace(/ecall/, 'ecall\n        mv a0, s0\n        ecall')).run(); finished(p, 0, 1)
  })
  it('riscv-recursion', () => {
    const p = riscv('riscv-recursion').run().code((c) => c.replace('a0, 4', 'a0, 10')).run().code((c) => c.replace('a0, 10', 'a0, 13')).run().code((c) => c.replace('beqz', '# beqz')).run(); finished(p)
    p.code(`li t0, 10\nli a0, 1\nx: mul a0, a0, t0\naddi t0, t0, -1\nbnez t0, x${print}${end}`).run()
    p.code(`li a0, 10\ncall fib${print}${end}\nfib: li t0, 2\nblt a0, t0, out\naddi sp, sp, -16\nsw ra, 12(sp)\nsw s0, 8(sp)\nsw s1, 4(sp)\nmv s0, a0\naddi a0, a0, -1\ncall fib\nmv s1, a0\naddi a0, s0, -2\ncall fib\nadd a0, a0, s1\nlw s1, 4(sp)\nlw s0, 8(sp)\nlw ra, 12(sp)\naddi sp, sp, 16\nout: ret`).run(5000); finished(p, 0, 1)
  })
  it('riscv-system-call', () => {
    const p = riscv('riscv-system-call').run().code((c) => c.replace('a2, 18', 'a2, 5')).run().code((c) => c.replace('a2, 5', 'a2, 5000')).run().code((c) => c.replace('a2, 5000', 'a2, 22').replace('Hello from RISC-V', 'Good morning, everyone')).run(); finished(p)
    p.code(`li s0, 1\nx: mv a0, s0${print}\nli a0, ' '\nli a7, 11\necall\naddi s0, s0, 1\nli t0, 3\nble s0, t0, x${end}`).run()
    p.code(`.data\nt: .asciz "Count me"\n.text\nla a1, t\nli a2, 0\nx: add t0, a1, a2\nlbu t1, 0(t0)\nbeqz t1, y\naddi a2, a2, 1\nj x\ny: li a0, 1\nli a7, 64\necall${end}`).run(); finished(p, 0, 1)
  })
})

describe('computer architecture, step by step', () => {
  it('run-a-program', () => { const p = cpu('run-a-program').run().code((c) => c.replace('DATA  25', 'DATA  83')).run(); finished(p); p.code((c) => c.replace('83', '25').replace('ADD ', 'SUB ')).run().code((c) => c.replace('        HALT\n', '').replace('DATA  25', 'DATA  -1')).run(200).code('LOAD R0,[a]\nLOAD R1,[b]\nADD R0,R1\nLOAD R1,[c]\nADD R0,R1\nOUT R0\nNOP\nHALT\na: DATA 1\nb: DATA 2\nc: DATA 3').run(); finished(p, 0, 1, 2) })
  it('loops-and-jumps', () => { const p = cpu('loops-and-jumps').run().code((c) => c.replace('#3', '#10')).run().code('MOV R0, #1\nagain: OUT R0\nADD R0, #1\nCMP R0, #6\nJNZ again\nHALT').run(); finished(p); p.code('MOV R0, #2\nagain: OUT R0\nADD R0, #2\nCMP R0, #12\nJNZ again\nHALT').run().code('LOAD R0,[a]\nLOAD R1,[b]\nCMP R0,R1\nJN second\nOUT R0\nHALT\nsecond: OUT R1\nHALT\na: DATA 12\nb: DATA 30').run(); finished(p, 0, 1) })
  it('memory-and-pointers', () => { const p = cpu('memory-and-pointers').run().code((c) => c.replace('#5', '#6').trimEnd() + '\n        DATA  34\n').run(); finished(p); p.code((c) => c.replace('#6', '#9')).run().code('MOV R0,#0\nMOV R1,#list\nMOV R2,#5\nnext: LOAD R3,[R1]\nCMP R0,R3\nJN more\nJMP on\nmore: MOV R0,R3\non: ADD R1,#1\nSUB R2,#1\nJNZ next\nOUT R0\nHALT\nlist: DATA 4\nDATA 8\nDATA 15\nDATA 16\nDATA 23').run().code('MOV R1,#list\nMOV R2,#5\nnext: LOAD R3,[R1]\nADD R3,R3\nSTORE R3,[R1]\nADD R1,#1\nSUB R2,#1\nJNZ next\nHALT\nlist: DATA 4\nDATA 8\nDATA 15\nDATA 16\nDATA 23').run(); finished(p, 0, 1, 2) })
  it('write-a-program', () => {
    const solved = (text('write-a-program').solution as { code: string }).code, safe = solved.replace('again:', '        CMP   R1, #0\n        JZ    end\nagain:').replace('OUT   R2', 'OUT   R2').replace('        OUT', 'end:    OUT')
    const p = cpu('write-a-program').code(solved).run().code(solved.replace('DATA  6', 'DATA  12').replace('DATA  7', 'DATA  11')).run().code(safe.replace('DATA  6', 'DATA  9').replace('DATA  7', 'DATA  0')).run(); finished(p)
    p.code('LOAD R0,[a]\nLOAD R1,[b]\nMOV R2,#0\nCMP R1,R0\nJN again\nMOV R3,R0\nMOV R0,R1\nMOV R1,R3\nagain: ADD R2,R0\nSUB R1,#1\nJNZ again\nOUT R2\nHALT\na: DATA 3\nb: DATA 50').run().code('MOV R0,#47\nMOV R1,#0\nnext: CMP R0,#5\nJN end\nSUB R0,#5\nADD R1,#1\nJMP next\nend: OUT R1\nOUT R0\nHALT').run().code('MOV R0,#1\nMOV R1,#1\nMOV R2,#10\nnext: OUT R0\nMOV R3,R1\nADD R1,R0\nMOV R0,R3\nSUB R2,#1\nJNZ next\nHALT').run(); finished(p, 0, 1, 2)
  })
})
describe('microcontrollers, step by step', () => {
  const swap = (from: string, to: string) => (c: string) => { if (!c.includes(from)) throw new Error(`“${from}” is not in the program`); return c.replaceAll(from, to) }
  it('blink', () => {
    const p = micro('blink').wire('UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2').start(3).pause().line().code(swap('1000', '250')).start(1.5); finished(p)
    p.code('int s[] = {1,1,1,3,3,3,1,1,1};\nvoid setup() { pinMode(13, OUTPUT); }\nvoid loop() { for (int i = 0; i < 9; i++) { digitalWrite(13, HIGH); delay(150 * s[i]); digitalWrite(13, LOW); delay(150); } delay(800); }').start(4); finished(p, 0)
    p.add('LED2', 'led').add('R2', 'resistor', { ohms: 220 }).wire('UNO1.d12 R2.a', 'R2.b LED2.a', 'LED2.k UNO1.gnd2').code('void setup() { pinMode(13, OUTPUT); pinMode(12, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); digitalWrite(12, LOW); delay(300); digitalWrite(13, LOW); digitalWrite(12, HIGH); delay(300); }').start(2); finished(p, 2)
    p.cut('R1').wire('UNO1.d13 LED1.a').start(1); finished(p, 1)
  })
  it('read-button', () => {
    const p = micro('read-button').wire('BTN1.b UNO1.gnd2').start(2).set('BTN1', { on: true }).run(1).set('BTN1', { on: false }).code(swap('INPUT)', 'INPUT_PULLUP)')).start(1).set('BTN1', { on: true }).run(0.5); finished(p)
    p.set('BTN1', { on: false }).code('bool on = false; int was = HIGH;\nvoid setup() { pinMode(13, OUTPUT); pinMode(2, INPUT_PULLUP); }\nvoid loop() { int now = digitalRead(2); if (was == HIGH && now == LOW) on = !on; was = now; digitalWrite(13, on); delay(20); }').start(0.3).set('BTN1', { on: true }).run(0.2).set('BTN1', { on: false }).run(0.5); finished(p, 0)
    p.code('int n = 0; int was = HIGH;\nvoid setup() { pinMode(2, INPUT_PULLUP); Serial.begin(9600); }\nvoid loop() { int now = digitalRead(2); if (was == HIGH && now == LOW) { n++; Serial.println(n); } was = now; delay(20); }').start(0.4); for (const on of [true, false, true, false]) p.set('BTN1', { on }).run(0.3); finished(p, 1)
  })
  it('read-analog', () => {
    const p = micro('read-analog').wire('POT1.a UNO1.5v', 'POT1.b UNO1.gnd', 'POT1.w UNO1.a0').start(1).set('POT1', { at: 80 }).run(1).set('POT1', { at: 0 }).run(1); finished(p)
    p.set('POT1', { at: 30 }).code('void setup() { Serial.begin(9600); }\nvoid loop() { Serial.println(map(analogRead(A0), 0, 1023, 0, 100)); delay(100); }').start(1); finished(p, 0); p.cut('POT1').wire('POT1.b UNO1.5v', 'POT1.a UNO1.gnd'); finished(p, 1)
  })
  it('pwm-brightness', () => {
    const p = micro('pwm-brightness').start(0.3).code(swap('level = 0', 'level = 128')).start(0.3).code(swap('level = 128', 'level = 25')).start(0.3).code('int level = 0;\nvoid setup() { pinMode(9, OUTPUT); }\nvoid loop() { analogWrite(9, level); level = level + 5; if (level > 255) level = 0; delay(20); }').start(1.5).code((text('pwm-brightness').solution as { code: string }).code).start(4); finished(p)
    p.add('POT1', 'pot', { at: 40 }).wire('POT1.a UNO1.5v', 'POT1.b UNO1.gnd', 'POT1.w UNO1.a0').code('void setup() {}\nvoid loop() { analogWrite(9, analogRead(A0) / 4); delay(20); }').start(0.4).code('void setup() { pinMode(8, OUTPUT); }\nvoid loop() { analogWrite(8, 100); delay(20); }').start(0.3); finished(p, 0, 1)
  })
  it('servo', () => {
    const p = micro('servo').wire('SV1.sig UNO1.d9', 'SV1.vcc UNO1.5v', 'SV1.gnd UNO1.gnd2').start(1).set('POT1', { at: 60 }).run(1).code(swap('int angle = raw;', 'int angle = map(raw, 0, 1023, 0, 180);')).start(1).set('POT1', { at: 50 }).run(1); finished(p)
    p.code('#include <Servo.h>\nServo arm;\nvoid setup() { arm.attach(9); }\nvoid loop() { for (int a = 0; a <= 180; a++) { arm.write(a); delay(15); } for (int a = 180; a >= 0; a--) { arm.write(a); delay(15); } }').start(3).code('#include <Servo.h>\nServo arm;\nvoid setup() { arm.attach(9); }\nvoid loop() { arm.write(map(analogRead(A0), 0, 1023, 45, 135)); delay(20); }').start(1); finished(p, 0, 1)
  })
  it('temperature-sensor', () => {
    const p = micro('temperature-sensor').wire('TMP1.vcc UNO1.5v', 'TMP1.out UNO1.a0', 'TMP1.gnd UNO1.gnd').start(1).code((text('temperature-sensor').solution as { code: string }).code).start(1).set('TMP1', { celsius: 30 }).run(1).set('TMP1', { celsius: -10 }).run(1); finished(p)
    p.set('TMP1', { celsius: 30 }).add('R1', 'resistor', { ohms: 220 }).add('LED1', 'led').wire('UNO1.d13 R1.a', 'R1.b LED1.a', 'LED1.k UNO1.gnd2').code('void setup() { pinMode(13, OUTPUT); Serial.begin(9600); }\nvoid loop() { float sum = 0; for (int i = 0; i < 16; i++) sum += analogRead(A0); float c = (sum / 16 * 5.0 / 1024 - 0.5) * 100; if (c > 28) digitalWrite(13, HIGH); else digitalWrite(13, LOW); Serial.println(c * 9 / 5 + 32); Serial.println(c); delay(200); }').start(1); finished(p, 0, 1, 2)
  })
  it('show-readings', () => {
    const p = micro('show-readings').wire('LCD1.gnd UNO1.gnd2', 'LCD1.vcc UNO1.5v', 'LCD1.sda UNO1.a4', 'LCD1.scl UNO1.a5').start(1.2).set('TMP1', { celsius: 9 }).run(1.2).code((text('show-readings').solution as { code: string }).code).start(1); finished(p)
    p.set('TMP1', { celsius: 25 }).code('#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nfloat top = -99;\nvoid setup() { lcd.init(); }\nvoid loop() { float c = (analogRead(A0) * 5.0 / 1024 - 0.5) * 100; if (c > top) top = c; lcd.setCursor(0, 0); lcd.print(millis() / 1000); lcd.setCursor(0, 1); lcd.print(top, 1); delay(100); }').start(3).set('TMP1', { celsius: 20 }).run(0.6); finished(p, 0, 1)
  })
  it('automation-rule', () => {
    const p = micro('automation-rule').start(0.4).set('LDR1', { lux: 3 }).run(0.5).code(swap('digitalWrite(13, LOW);     // write your rule here', 'digitalWrite(13, someone && light < DARK);')).start(0.4).set('PIR1', { motion: true }).run(0.4).set('LDR1', { lux: 500 }).run(0.6).code((text('automation-rule').solution as { code: string }).code).set('LDR1', { lux: 3 }).start(0.5).set('PIR1', { motion: false }).run(1); finished(p)
    p.set('PIR1', { motion: true }).run(0.5).set('LDR1', { lux: 500 }).run(1).code((c) => c.replace('light < DARK', 'light < 350') + '// bright above 450').start(0.3); finished(p, 0, 1)
  })
})
describe('networking, step by step', () => {
  it('simple-lan', () => { const p = net('simple-lan').wire('PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'PC3.eth SW1.p3').set('PC1', { ip: '192.168.1.10' }).set('PC2', { ip: '192.168.1.20' }).send().set('PC3', { ip: '192.168.1.30' }).send({ to: 'PC3' }); finished(p); p.set('PC2', { ip: '192.168.1.10' }).set('PC2', { ip: '192.168.1.20' }).set('PC3', { ip: '192.168.2.30' }).send({ to: '192.168.2.30' }).add('AP1', 'ap').add('LAP1', 'laptop', { ip: '192.168.1.50' }).wire('AP1.up SW1.p6', 'LAP1.eth AP1.w1').send({ to: 'LAP1' }); finished(p, 0, 1, 2) })
  it('switch-forwarding', () => { const p = net('switch-forwarding').send().send().send({ from: 'PC2', to: 'PC3' }); finished(p); p.forget().send({ from: 'PC1', to: 'PC2' }).wire('SW1.p5 SW2.p5').send(); finished(p, 0, 1) })
  it('arp-resolution', () => { const p = net('arp-resolution').send().send().send({ to: '192.168.1.99' }); finished(p); p.send({ to: 'PC2' }).cut('PC2').forget().send(); finished(p, 0, 1) })
  it('ip-addressing', () => { const p = net('ip-addressing').send().send({ from: 'PC2' }).set('PC2', { mask: '255.255.255.0' }).send(); finished(p); p.set('PC1', { ip: '10.1.1.10', mask: '255.0.0.0' }).send({ from: 'PC1' }).set('PC1', { ip: '192.168.1.10', gateway: '', mask: '255.255.255.0' }).send({ to: 'PC2' }); finished(p, 0, 1) })
  it('subnetting', () => { const M = '255.255.255.128', p = net('subnetting').send(); for (const id of ['PC1', 'PC2', 'PC3', 'PC4']) p.set(id, { mask: M }); p.set('RT1', { ip1: '192.168.1.1', mask1: M, ip2: '192.168.1.129', mask2: M }).set('PC1', { gateway: '192.168.1.1' }).set('PC2', { gateway: '192.168.1.1' }).set('PC3', { gateway: '192.168.1.129' }).set('PC4', { gateway: '192.168.1.129' }).send(); finished(p); p.set('PC2', { ip: '192.168.1.126' }).send({ from: 'PC4', to: 'PC2' }).set('PC2', { ip: '192.168.1.127' }); finished(p, 0, 1) })
  it('router-forwarding', () => { const p = net('router-forwarding').send().set('RT1', { routes: '10.0.3.0/24 via 10.0.2.2' }).send().set('RT2', { routes: '10.0.1.0/24 via 10.0.2.1' }).send(); finished(p); p.set('RT1', { routes: '0.0.0.0/0 via 10.0.2.2' }).set('RT2', { routes: '0.0.0.0/0 via 10.0.2.1' }).send().send({ to: '9.9.9.9' }); finished(p, 0, 1) })
  it('vlans', () => { const p = net('vlans').send().set('SW1', { v1: 10, v2: 10 }).set('SW1', { v3: 20, v6: 20 }).send().send({ to: 'PC4' }); finished(p); p.set('SW1', { v4: 10, v5: 20 }).add('RT1', 'router', { ip1: '192.168.10.1', ip2: '192.168.20.1' }).wire('RT1.p1 SW1.p4', 'RT1.p2 SW1.p5').set('PC1', { ip: '192.168.10.10', gateway: '192.168.10.1' }).set('PC3', { ip: '192.168.20.30', gateway: '192.168.20.1' }).send({ from: 'PC3', to: 'PC1' }); finished(p, 0) })
  it('dhcp-assignment', () => { const p = net('dhcp-assignment').send().send({ do: 'dhcp', from: 'LAP2' }).send({ do: 'ping', from: 'LAP1', to: 'LAP2' }).send({ do: 'dhcp', from: 'LAP1' }); finished(p); p.set('GW1', { dhcp: false }).send().set('GW1', { dhcp: true }).add('PC1', 'pc', { ip: '192.168.1.100' }).wire('PC1.eth SW1.p3').forget().send(); finished(p, 0, 1) })
  it('dns-resolution', () => { const p = net('dns-resolution').send().send({ to: '10.0.2.10' }).set('PC1', { dns: '10.0.2.53' }).send({ to: 'www.example.com' }).set('SRV2', { names: 'www.example.com 10.0.2.10\nshop.example.com 10.0.2.10' }).send({ to: 'shop.example.com' }); finished(p); p.send({ do: 'dns', from: 'PC1', to: 'nowhere.test' }).set('SRV2', { names: 'www.example.com 10.0.2.99' }).send({ do: 'web', from: 'PC1', to: 'www.example.com' }); finished(p, 0, 1) })
  it('tcp-handshake', () => { const p = net('tcp-handshake').send().send({}, 1).send({}, 3).send({ do: 'web', from: 'PC1', to: 'SRV1' }); finished(p); p.send({ do: 'web', from: 'PC1', to: 'SRV1', port: 22 }).cut('SRV1').add('FW1', 'firewall', { rules: 'allow icmp' }).wire('RT1.p2 FW1.in', 'FW1.out SRV1.eth').send({ do: 'web', from: 'PC1', to: 'SRV1' }); finished(p, 0, 1) })
  it('udp-messages', () => { const p = net('udp-messages').send().send({}, 2).send({ do: 'web', from: 'PC1', to: 'SRV1' }, 2); finished(p); p.send({ do: 'udp', from: 'PC1', to: 'SRV1', count: 9 }, 5).set('SRV1', { log: false }).send(); finished(p, 0, 1) })
  it('nat-gateway', () => { const p = net('nat-gateway').send().send({ from: 'PC1' }).send({ from: 'SRV1', to: '203.0.113.7' }).send({ from: 'SRV1', to: '192.168.1.10' }); finished(p); p.send({ do: 'ping', from: 'PC1', to: 'SRV1' }).set('LAP1', { gateway: '192.168.1.99' }).send({ from: 'LAP1' }); finished(p, 0, 1) })
  it('longest-prefix', () => { const p = net('longest-prefix'), R = '0.0.0.0/0 via 10.0.3.2\n10.20.0.0/16 via 10.0.3.2', N = '10.20.30.0/24 via 10.0.2.2'; p.send().send({ to: 'SRV1' }).set('RT1', { routes: `${R}\n${N}` }).send().set('RT1', { routes: `${N}\n${R}` }).send().set('RT1', { routes: `${N}\n${R}\n10.20.30.40/32 via 10.0.3.2` }).send(); finished(p); p.set('RT1', { routes: '0.0.0.0/0 via 10.0.3.2' }).send({ to: 'SRV2' }).set('RT3', { routes: '0.0.0.0/0 via 10.0.3.1' }).send({ to: '172.16.0.1' }); finished(p, 0, 1) })
  it('multi-router', () => { const p = net('multi-router').send().set('RT1', { routes: '0.0.0.0/0 via 10.0.12.2' }).send().set('RT2', { routes: '10.1.0.0/24 via 10.0.12.1' }).send().set('RT2', { routes: '10.1.0.0/24 via 10.0.12.1\n10.3.0.0/24 via 10.0.23.2' }).set('RT3', { routes: '0.0.0.0/0 via 10.0.23.1' }).send({ to: 'SRV1' }); finished(p); p.send({ do: 'web', from: 'PC2', to: 'SRV1' }).set('RT3', { routes: '10.0.0.0/8 via 10.0.23.1' }).send({ do: 'ping', from: 'PC1', to: 'SRV1' }); finished(p, 0, 1) })
  it('spanning-tree', () => { const p = net('spanning-tree').send().wire('SW2.p6 SW3.p4').send(); for (const id of ['SW1', 'SW2', 'SW3']) p.set(id, { stp: true }); p.send().set('SW3', { prio: 4096 }).send().cut('SW2.p6').send(); finished(p); p.wire('SW1.p5 SW3.p3').send(); finished(p, 0) })
  it('home-network', () => { const p = net('home-network').send().send({ do: 'web', from: 'LAP1', to: 'www.example.com' }).send({ do: 'dhcp', from: 'GUEST1' }).send({ do: 'web', from: 'GUEST1', to: 'www.example.com' }).send({ do: 'web', from: 'GUEST1', to: '192.168.1.50' }).set('FW1', { rules: 'deny any to 192.168.1.0/24\nallow any' }).send({ do: 'dhcp', from: 'GUEST1' }).send({ do: 'web', from: 'GUEST1', to: 'PRN1' }).send({ do: 'web', from: 'GUEST1', to: 'www.example.com' }); finished(p); p.send({ do: 'web', from: 'SRV1', to: '203.0.113.7' }).set('FW1', { rules: 'deny any to 192.168.1.0/24\nallow udp port 53\nallow tcp port 80' }).send({ do: 'dhcp', from: 'GUEST1' }).send({ do: 'web', from: 'GUEST1', to: 'www.example.com' }); finished(p, 0, 1) })
  it('broken-network', () => { const p = net('broken-network').send().send({ do: 'ping', from: 'PC1', to: 'PC2' }).send({ to: 'DNS1' }).set('PC1', { gateway: '10.0.1.1' }).send().send({ do: 'dns', from: 'PC1', to: 'www.example.com' }).set('DNS1', { names: 'www.example.com 10.0.3.10' }).send({ do: 'web', from: 'PC1', to: 'www.example.com' }).set('RT2', { routes: '10.0.1.0/24 via 10.0.2.1' }).send(); finished(p); p.set('PC2', { dns: '10.0.2.53' }).send({ from: 'PC2' }).set('SRV1', { web: false }).send(); finished(p, 0, 1) })
  it('firewall-rules', () => { const p = net('firewall-rules').send({ do: 'udp', from: 'PC1', to: 'SRV1', count: 1 }).set('FW1', { rules: 'allow tcp to 10.0.2.10 port 80' }).send().send({ do: 'web', from: 'PC1', to: 'SRV1' }).set('FW1', { rules: 'allow tcp port 80 to 10.0.2.10\nallow icmp from 10.0.1.10 to 10.0.2.10' }).send({ do: 'ping', from: 'PC2', to: 'SRV1' }).send({ from: 'PC1' }).load(text('firewall-rules').solution as never).send({ do: 'ping', from: 'PC2', to: 'SRV1' }); finished(p); p.send({ do: 'ping', from: 'SRV1', to: 'PC1' }); finished(p, 1); p.set('FW1', { rules: 'allow udp port 5000 from 10.0.1.0/24' }).send({ do: 'udp', from: 'PC1', to: 'SRV1', count: 1 }).send({ do: 'ping', from: 'SRV1', to: 'PC1' }); finished(p, 0, 1) })
})
describe('internet and services, step by step', () => {
  it('http-requests', () => { const p = scene('http-requests').set({ path: '/nothing' }).set({ path: '/old-news' }).set({ path: '/news' }).set({ visit: 'soon' }).set({ visit: 'later' }).set({ method: 'DELETE' }).set({ method: 'GET', path: '/account', visit: 'first' }).set({ signedIn: true }); finished(p); p.set({ method: 'POST', path: '/comments' }).set({ broken: true }); finished(p, 0, 1) })
  it('tls-exchange', () => { const p = scene('tls-exchange').set({ a: 11, b: 29 }).set({ cert: 'expired' }).set({ cert: 'name' }).set({ cert: 'unknown' }).set({ cert: 'good', version: '1.2' }); finished(p); p.set({ cert: 'gap' }).set({ cert: 'good' }); for (let a = 2; a < 30; a++) p.set({ a, b: 2 }).set({ a, b: 7 }); finished(p, 0, 1) })
  it('tcp-or-udp', () => { const p = scene('tcp-or-udp').set({ proto: 'udp' }).set({ proto: 'tcp', use: 'call' }).set({ proto: 'udp' }).set({ delay: 200 }); finished(p); p.set({ delay: 40, loss: 10, luck: 4 }).set({ proto: 'tcp', loss: 5, luck: 6, delay: 10 }); finished(p, 0, 1) })
  it('loss-and-latency', () => { const p = scene('loss-and-latency').set({ mbit: 1000 }).set({ mbit: 100, km: 8000 }).set({ loss: 1 }).set({ km: 50, loss: 0, busy: true }).set({ buffer: 40 }); finished(p); p.set({ busy: false, scaling: false, km: 8000 }).set({ scaling: true, loss: 0.1, km: 520 }); finished(p, 0, 1) })
  it('ipv6-addressing', () => { const p = scene('ipv6-addressing').set({ router: true }).set({ prefix: 'office' }).set({ how: 'temporary' }).set({ typed: '2001:db8::10' }).set({ task: 'two', typed: '2001:db8::8:0:0:417a' }); finished(p); p.set({ task: 'three', typed: 'fe80::200:5eff:fe00:5301' }).set({ prefix: 'private' }); finished(p, 0, 1) })
  it('wifi-network', () => { const p = scene('wifi-network').set({ band: '2.4' }).set({ band: '5', layout: 'middle' }).set({ layout: 'two' }).set({ same: false }).set({ mesh: false }).set({ guests: 'own' }); finished(p); p.set({ layout: 'three' }).set({ band: '6', width: '160' }); finished(p, 0, 1) })
  it('vpn-tunnel', () => { const p = scene('vpn-tunnel').set({ site: 'web' }).set({ tunnel: 'full', site: 'plain' }).set({ names: 'inside' }).set({ broken: true }).set({ guard: true }).set({ broken: false, tunnel: 'split', site: 'office' }); finished(p); p.set({ tunnel: 'full', site: 'web' }).set({ tunnel: 'none', site: 'office' }); finished(p, 0, 1) })
  it('load-balancing', () => { const p = scene('load-balancing').set({ crash: true }).set({ every: 2, fails: 2 }).set({ rule: 'least' }).set({ retry: true }).set({ crash: false, slow: true }); finished(p); p.set({ slow: false, crash: true, retry: false, rule: 'turns', every: 1, fails: 1 }).set({ rule: 'client' }); finished(p, 0, 1) })
  it('bgp-announcements', () => { const p = scene('bgp-announcements').set({ peering: true }).set({ peering: false, leak: true }).set({ leak: false, hijack: 'same' }).set({ hijack: 'part' }).set({ check: 'large' }).set({ leak: true, hijack: 'none' }).set({ filter: true }); finished(p); p.set({ hijack: 'part', check: 'nobody' }).set({ leak: false, filter: false, hijack: 'same', peering: true }); finished(p, 0, 1) })
  it('data-centre-fabric', () => { const p = scene('data-centre-fabric').set({ spines: 4 }).set({ deadSpines: 1 }).set({ deadLeaf: true }).set({ twoLeaves: true }).set({ deadSpines: 0, deadLeaf: false, uplink: '400' }); finished(p); p.set({ leaves: 8, deadSpines: 1 }); finished(p, 0) })
})
describe('defence and analysis, step by step', () => {
  it('file-hashes', () => { const p = scene('file-hashes').set({}).set({ added: '.' }).set({ added: '' }).set({ list: 'signed' }).set({ marks: 'price-list.csv label-tool.txt' }); finished(p); p.set({ how: 'crc32', added: 'x' }).set({ how: 'sha256', file: 'price-list.csv' }); for (const c of 'abcdefghijklmnop') p.set({ added: c }); finished(p, 0, 1) })
  it('encrypt-or-hash', () => { const p = scene('encrypt-or-hash').set({}).set({ other: 'a long secret sentencf' }).set({ other: 'a long secret sentence', number: 2 }).set({ what: 'hash', text: 'short' }).set({ what: 'mac', other: 'x' }).set({ 'job-letter': 'encrypt', 'job-login': 'password', 'job-download': 'hash', 'job-order': 'mac', 'job-update': 'signature' }); finished(p); p.set({ key: 'another long one', other: 'another long one' }).set({ what: 'hash', text: '' }); finished(p, 0, 1) })
  it('inspect-certificate', () => { const p = scene('inspect-certificate').set({ 'v-a': 'fine' }).set({ 'v-b': 'expired' }).set({ 'v-c': 'name' }).set({ 'v-d': 'issuer' }).set({ 'v-e': 'weak' }); p.set({ help: true }); finished(p); p.set({ help: false }); finished(p, 0) })
  it('linux-permissions', () => { const p = scene('linux-permissions').set({}).set({ payroll: '640' }).set({ office: '750' }).set({ path: '/srv/scripts/nightly.sh', what: 'write' }).set({ what: 'replace' }).set({ scripts: '755' }); finished(p); p.set({ payroll: '000' }).set({ user: 'root', path: '/srv/shop/prices.csv', what: 'run' }); finished(p, 0, 1) })
  it('privilege-borders', () => { const p = scene('privilege-borders').set({}).set({ user: 'own' }).set({ bind: true }).set({ noNew: true }).set({ readOnly: true, tmp: true, filter: true }); finished(p); p.set({ bind: false, port: '8080' }).set({ user: 'root' }); finished(p, 0, 1) })
  it('windows-event-log', () => { const p = scene('windows-event-log').set({ id: '4625' }).set({ group: true }).set({ holiday: 'forgot' }).set({ pattern: 'spray' }).set({ id: 'all', from: 'stranger', used: 'office3' }).set({ left: 'account' }); finished(p); p.set({ id: '4672' }).set({ id: 'all', from: 'office' }); finished(p, 0, 1) })
  it('read-a-capture', () => { const p = scene('read-a-capture').set({ proto: 'SYN' }).set({ scanner: '192.168.10.24' }).set({ proto: 'DNS', names: '192.168.10.23' }).set({ proto: 'all', pairs: true }).set({ beat: '192.168.10.31' }); finished(p); p.set({ host: '192.168.10.31' }).set({ host: '192.168.10.24', pairs: false }); finished(p, 0, 1) })
  it('insecure-settings', () => { const p = scene('insecure-settings').set({}).set({ passwords: false }).set({ passwords: true }).set({ key: true }).set({ passwords: false }); p.set({ rootLogin: 'no' }).set({ https: true, listing: false, csp: true }).set({ user: '10001', privileged: false, socket: false, db: 'local' }); finished(p); p.set({ https: false, listing: true, csp: false, user: 'root', privileged: true, socket: true, db: 'all' }); finished(p, 0) })
  it('benign-program', () => { const p = scene('benign-program').set({}).set({ view: 'texts', least: 8 }).set({ view: 'parts' }).set({ view: 'code', does: 'write' }).set({ file: 'invoice.pdf', view: 'bytes', kind: 'exe' }).set({ cannot: 'nothing' }); finished(p); p.set({ file: 'bread', view: 'texts', least: 3 }).set({ file: 'oven.jpg', view: 'bytes' }); finished(p, 0, 1) })
  it('read-a-firmware', () => { const p = scene('read-a-firmware').set({}).set({ packed: 'packed' }).set({ tool: 'texts', word: 'version' }).set({ version: '2.1.0' }).set({ tool: 'files', path: '/etc/cloud.conf' }).set({ secret: '/etc/cloud.conf', worst: 'same' }); finished(p); p.set({ tool: 'texts', word: 'console' }).set({ tool: 'files', path: '/usr/lib/components.txt' }); finished(p, 0, 1) })
  it('model-a-sensor', () => { const p = scene('model-a-sensor').set({ borders: 'line air app' }).set({ 'k-fake': 'S', 'k-image': 'T', 'k-listen': 'I', 'k-jam': 'D', 'k-other': 'E', 'k-deny': 'R' }).set({ taken: 'owner' }).set({ taken: 'encrypt signed owner alive record' }); finished(p); p.set({ taken: 'hidden' }).set({ taken: 'encrypt signed owner alive record' }); finished(p, 0, 1) })
  it('siem-alert', () => { const p = scene('siem-alert').set({ seen: 'sales:calendar' }).set({ seen: 'sales:calendar sales:endpoint', 'real-sales': 'no' }).set({ alarm: 'office', seen: 'office:factor' }).set({ 'real-office': 'yes' }).set({ seen: 'office:factor office:mail', reach: 'mailbox' }).set({ first: 'sessions' }); finished(p); p.set({ seen: 'office:factor office:mail office:signin office:calendar office:endpoint' }); finished(p, 0, 1) })
  it('assessment-steps', () => { const all = 'permit scope inventory model recon find validate risk advise retest report'.split(' '), p = scene('assessment-steps'); all.forEach((_, i) => p.set({ steps: all.slice(0, i + 1).join(' ') })); p.set({ inside: 't1 t2' }); finished(p); p.set({ steps: 'find' }).set({ inside: 't1 t3' }); finished(p, 0, 1) })
  it('security-zones', () => { const p = scene('security-zones').set({}).set({ open: 'a1 a2 a3 a4 a6 a7 a8 a9 a10' }).set({ start: 'ovens', open: 'a1 a2 a3 a4 a6 a8 a9 a10' }).set({ open: 'a1 a2 a3 a4 a8 a10' }); finished(p); p.set({ start: 'office' }).set({ open: 'a1' }); finished(p, 0, 1) })
  it('cloud-settings', () => { const p = scene('cloud-settings').set({}).set({ invoices: false, db: false, mfa: true }).set({ key: 'role', rights: 'needed' }).set({ log: true, backup: 'apart' }).set({ crypt: true }); finished(p); p.set({ pictures: false }); finished(p, 0) })
  it('dependency-tree', () => { const p = scene('dependency-tree').set({ pack: 'path-parts' }).set({ odd: 'requets' }).set({ pack: 'northwind-labels' }).set({ old: 'update', name: 'remove', internal: 'own' }).set({ lock: true }); finished(p); p.set({ old: 'leave' }).set({ pack: 'time-zones' }); finished(p, 0, 1) })
  it('incident-timeline', () => { const p = scene('incident-timeline').set({}).set({ firewall: 60 }).set({ server: 7 }).set({ first: 'mail' }).set({ minutes: 54 }); finished(p, 1); p.set({ server: 0 }); finished(p, 0, 1) })
})
describe('wireless, step by step', () => {
  it('radio-waves', () => finished(scene('radio-waves').set({ hertz: 2.4e9 }).set({ hertz: 3e8 }).set({ amplitude: 100 }).set({ amplitude: 20 }).set({ hertz: 3e10 }).set({ hertz: 2.45e9 }).set({ hertz: 3e7 }), 0, 1))
  it('signal-strength', () => finished(scene('signal-strength').set({ metres: 10 }).set({ metres: 20 }).set({ brick: 2 }).set({ band: '5' }).set({ concrete: 3, metres: 60 }).set({ concrete: 0, brick: 1, plaster: 1, metres: 15, band: '0.9' }).set({ band: '60', brick: 0, metres: 4 }).set({ metres: 3 }).set({ metres: 6 }).set({ metres: 5 }), 0, 1))
  it('modulation', () => {
    const p = scene('modulation'); for (let e = 13; e >= 2; e--) p.set({ ebn0: e }); expect(p.done).toContain(1)
    const low = [6, 7, 8, 9].find((ebn0) => { p.set({ ebn0, scheme: 'psk' }); return p.done.includes(2) }); expect(low).toBeDefined(); for (let e = 5; e >= -4; e--) p.set({ ebn0: e }); finished(p)
    for (let t = 1; t < 50; t++) p.set({ scheme: 'fsk', ebn0: 9, try: t }).set({ scheme: 'psk', ebn0: 5, text: 'Hello world!', try: t }); finished(p, 0, 1)
  })
  it('antenna-direction', () => finished(scene('antenna-direction').set({ turn: 45 }).set({ turn: 90 }).set({ turn: 0, tilt: 90 }).set({ turn: 30, tilt: 30 }).set({ tilt: 0, turn: 80 }), 0))
  it('interference', () => finished(scene('interference').set({ far: 5 }).set({ power: 25 }).set({ other: 25 }).set({ power: 15, other: 15, busy: 20 }).set({ busy: 100, near: 1, power: 25 }).set({ busy: 0 }), 0, 1))
  it('wifi-channels', () => { const p = scene('wifi-channels').set({ channel: 1 }); for (let c = 1; c <= 13; c++) p.set({ channel: c }); p.set({ place: 'messy' }); for (let c = 1; c <= 13; c++) p.set({ channel: c }); finished(p); p.set({ place: 'quiet', channel: 1 }); for (let q = -50; q >= -95; q--) p.set({ signal: q }); finished(p, 0) })
  it('bluetooth-hopping', () => finished(scene('bluetooth-hopping').set({ one: true, eleven: true }).set({ adaptive: true }).set({ adaptive: false, one: false, eleven: false, busy: 10 }), 0))
  it('nfc-coupling', () => { const p = scene('nfc-coupling'); for (let c = 10; c >= 2; c -= 0.5) p.set({ cm: c }); p.set({ tilt: 80 }); finished(p); p.set({ cm: 1, tilt: 80 }); finished(p, 0) })
  it('rfid-range', () => { const p = scene('rfid-range').set({ metres: 3 }).set({ metres: 28 }); for (let m = 20; m > 3; m -= 0.5) p.set({ metres: m }); p.set({ metres: 3, tilt: 90 }); finished(p); p.set({ tilt: 0, eirp: 24 }); for (let m = 8; m > 1; m -= 0.25) p.set({ metres: m }); finished(p, 0) })
  it('cellular-handover', () => { const p = scene('cellular-handover'); for (let m = 0; m <= 10; m++) p.set({ margin: m }); finished(p); p.set({ margin: 8, shadow: 8 }).set({ margin: 0, shadow: 0 }); finished(p, 0, 1) })
})
describe('Internet of Things, step by step', () => {
  it('temperature-monitoring', () => { const p = iot('temperature-monitoring').wire('TEMP1.r DEV1.l', 'DEV1.r RAD1.l').wire('RAD1.r HUB1.l', 'HUB1.r CLOUD1.l').wire('CLOUD1.r DB1.l', 'CLOUD1.r APP1.l').run(3).set('TEMP1', { value: 28 }).run(3); finished(p); p.internet(false).run(6).internet(true).add('APP2', 'app').wire('CLOUD1.r APP2.l').run(3); finished(p, 0, 1) })
  it('mqtt-messaging', () => { const p = iot('mqtt-messaging').run(2).set('APP1', { filter: 'home/kitchen/#' }).run(3).set('DB1', { filter: 'home/+/co2' }).run(3).set('RAD1', { loss: 50 }).run(15).set('DEV1', { qos: '1' }).run(10); finished(p); p.set('RAD1', { loss: 0 }).add('DEV2', 'device', { topic: 'home/bedroom' }).add('TEMP2', 'thermometer').wire('TEMP2.r DEV2.l', 'DEV2.r RAD1.l').run(4).set('APP1', { filter: 'home/kitchen' }); finished(p, 0, 1) })
  it('smart-lighting', () => { const p = iot('smart-lighting').wire('HUB1.r RULE1.l').run(3).set('LUX1', { value: 0 }).run(3).set('LUX1', { value: 300 }).run(3).set('RULE1', { limit: '50' }).set('LUX1', { value: 30 }).run(3); finished(p); p.add('LAMP2', 'lamp').wire('DEV2.t LAMP2.b').set('LUX1', { value: 300 }).run(3).set('LUX1', { value: 0 }).run(3).add('MOVE1', 'motion').wire('MOVE1.r DEV1.t').set('LUX1', { value: 300 }).run(3).set('RULE1', { filter: 'home/porch/motion', when: '=', limit: 'on' }).run(3).set('MOVE1', { value: true }).run(3); finished(p, 0, 1) })
  it('motion-detection', () => { const p = iot('motion-detection').run(1).set('MOVE1', { value: true }).run(1).set('MOVE1', { value: false }).run(1).add('TEMP1', 'thermometer').wire('TEMP1.r DEV1.t').set('DEV1', { every: 2 }).run(22); finished(p); p.set('DEV1', { every: 60 }).add('ALARM1', 'siren').add('DEV2', 'device', { topic: 'home/siren' }).add('RULE1', 'rule', { filter: 'home/hall/motion', when: '=', limit: 'on', topic: 'home/siren/set' }).wire('HUB1.t RULE1.l', 'RAD1.t DEV2.l', 'DEV2.r ALARM1.l').set('MOVE1', { value: true }).run(1); finished(p, 0, 1) })
  it('door-sensor', () => { const p = iot('door-sensor').run(1).set('RULE1', { limit: 'open' }).run(1).set('DOOR1', { value: true }).run(1).wire('HUB1.r DB1.l').set('DOOR1', { value: false }).run(1).set('DOOR1', { value: true }).run(1).set('DOOR1', { value: false }).run(1).internet(false).set('DOOR1', { value: true }).run(1); finished(p); p.internet(true).add('CLOUD1', 'cloud').add('APP1', 'app').wire('HUB1.t CLOUD1.l', 'CLOUD1.r APP1.l').set('DOOR1', { value: false }).run(1); finished(p, 0) })
  it('environment-monitoring', () => { const p = iot('environment-monitoring').run(4).set('APP1', { filter: 'school/+/co2' }).run(4).set('AIR2', { value: 450 }).run(4).set('DB1', { filter: 'school/#' }).run(4).add('AIR3', 'air').add('DEV3', 'device', { topic: 'school/room3' }).wire('AIR3.r DEV3.l', 'DEV3.r RAD1.t').run(4); finished(p); p.add('FAN1', 'fan').wire('FAN1.r DEV2.t').add('RULE1', 'rule', { filter: 'school/room2/co2', limit: '1000', topic: 'home/fan/set' }).wire('CLOUD1.t RULE1.l').set('AIR2', { value: 1500 }).run(5).set('DEV1', { topic: 'school/room2' }).run(1); finished(p, 0, 1) })
  it('remote-control', () => { const p = iot('remote-control').send('APP1', 'home/lamp/set', 'on').send('APP1', 'home/lamp/set', 'off').internet(false).send('APP1', 'home/lamp/set', 'on'); finished(p); p.internet(true).send('APP1', 'home/other', 'on').set('HUB1', { broker: true }).cut('APP1').wire('APP1.r HUB1.t').send('APP1', 'home/lamp/set', 'on'); finished(p, 0, 1) })
  it('sensor-to-cloud', () => { const p = iot('sensor-to-cloud').run(5).internet(false).run(8).internet(true).run(3).set('HUB1', { broker: true }).set('DEV1', { qos: '1' }).internet(false).run(8).internet(true).run(1); finished(p); p.set('DEV1', { qos: '0' }).run(2).internet(false).run(4).add('RULE1', 'rule', { filter: 'shop/fridge/temperature', limit: '8', topic: 'home/siren/set' }).add('DEV2', 'device', { topic: 'x' }).add('ALARM1', 'siren').wire('HUB1.t RULE1.l', 'RAD1.t DEV2.l', 'DEV2.r ALARM1.l').set('TEMP1', { value: 12 }).run(4); finished(p, 0, 1) })
  it('device-to-device', () => { const p = iot('device-to-device').wire('DEV1.r RAD1.l', 'RAD1.r DEV2.l').set('LAMP1', { topic: 'home/stairs/motion' }).run(1).set('MOVE1', { value: true }).run(1).internet(false).set('MOVE1', { value: false }).run(1); finished(p); p.add('DEV3', 'device', { topic: 'y' }).add('LAMP2', 'lamp', { topic: 'home/stairs/motion' }).wire('RAD1.b DEV3.l', 'DEV3.r LAMP2.l').set('MOVE1', { value: true }).run(1).set('RAD1', { loss: 60 }); for (let n = 0; n < 8; n++) p.set('MOVE1', { value: n % 2 === 0 }).run(0.5); finished(p, 0, 1) })
  it('local-or-cloud', () => { const p = iot('local-or-cloud').run(1).set('MOVE1', { value: true }).run(1).set('MOVE1', { value: false }).run(1).internet(false).set('MOVE1', { value: true }).run(1).set('HUB1', { broker: true }).cut('RULE1').wire('HUB1.t RULE1.l').set('MOVE1', { value: false }).run(1).set('MOVE1', { value: true }).run(1).internet(true).set('MOVE1', { value: false }).run(1); finished(p); p.add('DB1', 'db').wire('CLOUD1.r DB1.l').set('MOVE1', { value: true }).run(1); finished(p, 0) })
})
describe('robotics, step by step', () => {
  it('two-wheels', () => {
    const go = (body: string) => `void setup() { ${body} robot.stop(); }\nvoid loop() {}`
    const p = robot('two-wheels').start(3).code(go('robot.drive(-100, 100); delay(800);')).start(2).code(go('robot.drive(170, 110); delay(2200);')).start(3).code((text('two-wheels').solution as { code: string }).code).start(7); finished(p)
    p.code(go('for (int i = 0; i < 4; i++) { robot.drive(150, 150); delay(1800); robot.drive(-100, 100); delay(467); }')).start(12).code(go('robot.drive(80, 160); delay(4700); robot.drive(160, 80); delay(4700);')).start(10); finished(p, 0, 1)
  })
  it('motor-speed', () => { const done = (text('motor-speed').solution as { code: string }).code, p = robot('motor-speed').start(3).code((c) => c.replace('drive(150, 150)', 'drive(135, 150)')).start(3).code(done).start(6).set({ balance: 75 }).start(6); finished(p); p.code(done.replace('260', '192')).start(6).code('void setup() {}\nvoid loop() { if (robot.leftTicks() < 260) robot.drive(130 + 4 * robot.heading(), 130 - 4 * robot.heading()); else robot.stop(); delay(10); }').start(5); finished(p, 0, 1) })
  it('obstacle-robot', () => { const p = robot('obstacle-robot').start(8).code((c) => c.replace('robot.drive(130, 130);', 'if (ahead < 25) robot.stop(); else robot.drive(130, 130);')).start(8).code((c) => c.replace('robot.stop();', '{ robot.drive(-110, 110); delay(400); }')).start(14).set({ world: 'boxes' }).code((text('obstacle-robot').solution as { code: string }).code).start(24); finished(p); p.code('void face(float goal) { while (abs(robot.heading() - goal) > 1.5) { float p = constrain(4 * (goal - robot.heading()), -90, 90); if (abs(p) < 34) p = p > 0 ? 34 : -34; robot.drive(-p, p); delay(5); } robot.stop(); delay(150); }\nvoid go(int steps, float goal) { robot.resetTicks(); while (robot.leftTicks() + robot.rightTicks() < 2 * steps) { float e = 3 * (goal - robot.heading()); robot.drive(120 - e, 120 + e); delay(5); } robot.stop(); delay(250); }\nvoid setup() { go(170, 90); face(0); go(150, 0); face(-90); go(165, -90); face(0); go(105, 0); face(90); go(180, 90); face(0); go(110, 0); }\nvoid loop() {}').start(45); p.set({ world: 'wall' }).code('void setup() {}\nvoid loop() { float d = robot.distance(); robot.drive(constrain(4 * (d - 15), 0, 150), constrain(4 * (d - 15), 0, 150)); delay(20); }').start(8); finished(p, 0, 1) }, 20000)
  it('line-follower', () => { const p = robot('line-follower').start(5).code('void setup() {}\nvoid loop() { int left = robot.line(1); int right = robot.line(3); if (left > 500) robot.drive(30, 90); else if (right > 500) robot.drive(90, 30); else robot.drive(75, 75); delay(10); }').start(32).code((text('line-follower').solution as { code: string }).code).start(30); finished(p); p.code('void setup() {}\nvoid loop() { float w = robot.linePosition(); robot.drive(170 + 2 * w, 170 - 2 * w); delay(10); }').start(20).code('void setup() {}\nvoid loop() { int e = robot.line(2) - 500; robot.drive(80 - e / 10, 80 + e / 10); delay(10); }').start(30); finished(p, 0, 1) }, 20000)
  it('feedback-loop', () => { const done = (text('feedback-loop').solution as { code: string }).code, p = robot('feedback-loop').start(4).code(done).start(8).set({ balance: 85 }).start(8).set({ balance: 100 }).code(done.replace('5 * error', '60 * error')).start(5); finished(p); p.code(done.replace('float power = constrain(5 * error, -150, 150);', 'float power = constrain(8 * error, -150, 150); if (abs(error) > 1) power += error > 0 ? 28 : -28;')).start(9).code(done.replace('GOAL = 40', 'GOAL = 175')).start(6); finished(p, 0, 1) })
  it('pid-control', () => { const p = robot('pid-control').start(4).knobs({ P: 1.4 }).start(12).knobs({ P: 6 }).start(4).knobs({ P: 2, D: 0.05, SPEED: 180 }).start(10).knobs({ I: 0.3, SPEED: 130 }).start(14); finished(p); p.knobs({ P: 2.4, D: 0.06, SPEED: 200 }).start(25).set({ balance: 80 }).knobs({ P: 2.4, I: 1, D: 0.05, SPEED: 130 }).start(20); finished(p, 0, 1) }, 20000)
  it('kinematics', () => { const p = robot('kinematics').start(3).knobs({ LEFT: 0 }).start(2).knobs({ LEFT: 92, RIGHT: 148 }).start(8).knobs({ LEFT: 148, RIGHT: 92 }).start(8).knobs({ LEFT: -60, RIGHT: 150 }).start(2); finished(p, 0, 1) })
})
describe('hardware security, step by step', () => {
  it('firmware-integrity', () => finished(scene('firmware-integrity').set({ text: 'pump: on when level < 20; off when level > 99' }).set({ method: 'crc' }).set({ fixes: true }).set({ method: 'hash' }).set({ method: 'signature' }).set({ method: 'hash', fixes: false }).set({ text: 'pump: on when level < 20; off when level > 80', method: 'signature' }), 0, 1))
  it('secure-boot', () => finished(scene('secure-boot').set({ changed: '1' }).set({ verify: true }).set({ resigned: true }).set({ changed: '3' }).set({ changed: '0' }).set({ verify: false, changed: '3' }), 0, 1))
  it('root-of-trust', () => finished(scene('root-of-trust').set({ attack: 'code' }).set({ attack: 'code and key' }).set({ place: 'fuses' }).set({ attack: 'none' }), 0))
  it('device-identity', () => finished(scene('device-identity').set({ attack: 'copy' }).set({ method: 'shared' }).set({ attack: 'replay' }).set({ attack: 'opened' }).set({ method: 'unique' }).set({ attack: 'none' }), 0))
  it('tpm-sealing', () => finished(scene('tpm-sealing').set({ two: 'bootloader 4' }).set({ two: 'bootloader 3' }).set({ one: 'bootloader 3', two: 'firmware 1.8' }).set({ one: 'firmware 1.9', two: 'bootloader 3' }), 0))
  it('debug-ports', () => finished(scene('debug-ports').set({ encrypted: true }).set({ port: 'closed', encrypted: false }).set({ encrypted: true }).set({ port: 'password' }), 0))
  it('firmware-update', () => finished(scene('firmware-update').set({ attack: 'changed' }).set({ signed: true }).set({ attack: 'fake' }).set({ attack: 'old' }).set({ rollback: true }).set({ attack: 'power' }).set({ twoSlots: true }).set({ attack: 'none' }).set({ rollback: false, attack: 'old' }), 0))
  it('threat-model', () => finished(scene('threat-model').set({ chosen: 'challenge' }).set({ chosen: 'challenge,unique,twofactor,warning' }).set({ chosen: 'challenge,closed,twofactor,signed' }).set({ chosen: 'challenge,unique,twofactor,warning,closed,signed,screen' }), 0, 1))
})

describe('memory and scheduling, step by step', () => {
  it('cache-hits', () => { const p = scene('cache-hits'); for (let i = 1; i <= 4; i++) p.set({ at: i }); p.set({ at: 64 }).set({ order: 'column' }).set({ lines: '8' }).set({ order: 'row', words: '8' }); finished(p); p.set({ order: 'column' }).set({ order: 'row', words: '1' }); finished(p, 0, 1) })
  it('cache-conflicts', () => { const p = scene('cache-conflicts').set({ at: 1 }).set({ at: 2 }).set({ at: 8 }).set({ spacing: 36 }).set({ spacing: 32, ways: '2' }).set({ count: 4, at: 16 }).set({ ways: '4' }); finished(p); p.set({ ways: '1', count: 12, spacing: 4, at: 48 }).set({ ways: '8' }); finished(p, 0, 1) })
  it('address-translation', () => { const p = scene('address-translation').set({ asks: '4100r', at: 1 }); for (let i = 2; i <= 4; i++) p.set({ at: i }); p.set({ asks: '4100r 4200r', at: 7 }).set({ asks: '4100r 4200r 16400r', at: 12 }).set({ asks: '4100r 4200r 16400r 100w', at: 16 }).set({ asks: '4100r 4200r 16400r 100w 24000r', at: 20 }); finished(p); p.set({ asks: '12296r', at: 4 }).set({ asks: '0r 4096r 12288r 0r 4096r 12288r', at: 24 }); finished(p, 0, 1) })
  it('page-replacement', () => { const p = scene('page-replacement').set({ at: 4 }).set({ at: 12 }).set({ frames: 4 }).set({ rule: 'lru', frames: 3 }).set({ frames: 4 }).set({ rule: 'best', frames: 3 }); finished(p); p.set({ rule: 'lru', pages: '1 2 3 4 1 2 3 4', at: 8 }).set({ rule: 'fifo', pages: '3 2 1 0 3 2 4 3 2 1 0 4' }); finished(p, 0, 1) })
  it('cpu-scheduling-lab', () => {
    const late = (at: number) => ({ 'B-arrives': at, 'C-arrives': at, 'D-arrives': at })
    const p = scene('cpu-scheduling-lab').set({ at: 20 }).set({ rule: 'sjf' }).set(late(1)).set({ ...late(0), rule: 'rr' }).set({ slice: 1, cost: 1, at: 340 }).set({ slice: 3 }).set({ rule: 'priority', 'B-arrives': 4, 'B-rank': 1 }); finished(p)
    p.set({ 'B-needs': 20 }).set({ rule: 'rr', slice: 20 }); finished(p, 0, 1)
  })
  it('memory-hierarchy-times', () => { const p = scene('memory-hierarchy-times'); for (let i = 1; i <= 24; i++) p.set({ at: i }); p.set({ pattern: 'order', at: 13 }).set({ pattern: 'random' }).set({ last: '32' }); finished(p); for (let i = 0; i <= 24; i++) p.set({ at: i }); finished(p, 0, 1) })
  it('does not trip over settings from a file', () => {
    const p = scene('cpu-scheduling-lab').set({ at: 999.6, slice: 2.4, 'A-needs': 1e9, rule: 'chance' }); expect(p.last).toMatchObject({ rule: 'fcfs', slice: 2, ended: true, total: 20 })
    expect(scene('address-translation').set({ asks: '99999r <b> 12x 4100', at: 500 }).last).toMatchObject({ asked: 1, end: 'found', real: 5 * 4096 + 12 })
    expect(scene('page-replacement').set({ pages: '__proto__', frames: 3.2, at: 12 }).last).toMatchObject({ textbook: true, faults: 9 })
    expect(checkConfig('system', { scene: 'walk', set: { at: [1] } })).toBeDefined(); expect(checkConfig('system', { scene: 'walk' })).toBeDefined()
  })
})

describe('files from outside', () => {
  it('are refused when anything in them is wrong', () => {
    const file = (change: object) => JSON.stringify({ format: 'substrate-lab', version: 1, name: 'x', lab: 'electronics', experiment: 'bench', sim: 'circuit', config: { board: { items: [{ id: 'R1', kind: 'resistor', x: 0, y: 0 }], wires: [] } }, ...change })
    expect(readFile(file({}))).toHaveProperty('file')
    const bad = (board: object) => file({ config: { board: { items: [], wires: [], ...board } } })
    for (const t of ['', 'no json', '[]', '{}', file({ version: 9 }), file({ sim: 'magic' }), file({ config: null }), file({ config: {} }), bad({ items: [{ id: 'R1', kind: 'bomb', x: 0, y: 0 }] }), bad({ items: [{ id: 'R1', kind: '__proto__', x: 0, y: 0 }] }), bad({ items: [{ id: 'R1', kind: 'resistor', x: 0, y: 0, set: { ohms: 'many' } }] }), bad({ items: [{ id: 'R1', kind: 'resistor', x: 0, y: 0, set: { ohms: -5 } }] }), bad({ items: [{ id: 'R1', kind: 'resistor', x: NaN, y: 0 }] }), bad({ items: [{ id: '<img>', kind: 'resistor', x: 0, y: 0 }] }), bad({ items: [{ id: 'R1', kind: 'resistor', x: 0, y: 0 }], wires: [['R1.a', 'R2.b']] }), bad({ items: [{ id: 'R1', kind: 'resistor', x: 0, y: 0 }], wires: [['R1.a', 'R1.zz']] }), file({ sim: 'robot', config: { code: 'x', world: 'moon', balance: 100, knobs: {} } }), file({ sim: 'network', config: { board: { items: [], wires: [] }, action: { do: 'hack', from: 'x', to: 'y' } } })]) expect(readFile(t), t.slice(0, 160)).toHaveProperty('wrong')
    expect(getWorld('moon').id).toBe('open')
  })
})
