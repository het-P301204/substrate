/** Works through an experiment without a screen, the way the benches do it. Used by the tests. */
import { Circuit, type Meter } from '../circuit-simulator/circuit'
import { assemble, power, step as cpuStep, type Cpu } from '../cpu-simulator/cpu'
import { assemble as assembleRiscv, power as powerRiscv, step as riscvStep, type Riscv } from '../riscv/riscv'
import { Logic } from '../digital-logic/logic'
import type { Board, Settings, SimId, Value, Wire } from '../engine/types'
import { getScene as getSecurity } from '../hardware-security/scenes'
import { Recorder, SQUARES, type ScopeSetup } from '../instruments/scope'
import { measure, type Sample } from '../instruments/waveforms'
import { Iot } from '../iot/iot'
import { Micro } from '../microcontroller/micro'
import { Network, type Action } from '../networking/network'
import { Robot } from '../robotics/robot'
import { getScene as getDefence } from '../defence/scenes'
import { getScene as getInternet } from '../internet/scenes'
import { getScene as getSystem, measure as measureSystem } from '../system/scenes'
import { getScene as getWireless, withDefaults } from '../wireless/scenes'
import type { Configs, Experiment, Readings } from './types'

/** Ticks steps exactly as the experiment page does: in order, and challenges only after the last step. */
export class Player<S extends SimId> {
  done: number[] = []
  tried: number[] = []
  config: Configs[S]
  last?: Readings[S]
  constructor(public e: Experiment, start?: Configs[S]) { this.config = structuredClone(start ?? (e.start as Configs[S])) }
  report(r: Readings[S]) {
    this.last = r
    for (;;) { const n = this.e.steps.findIndex((_, i) => !this.done.includes(i)); if (n < 0 || !this.e.steps[n].when?.(r as never, this.config as never)) break; this.done.push(n) }
    if (this.done.length === this.e.steps.length) this.e.challenges.forEach((x, n) => { if (!this.tried.includes(n) && x.when?.(r as never, this.config as never)) this.tried.push(n) })
  }
}
type HasBoard = 'circuit' | 'micro' | 'logic' | 'network' | 'iot'
abstract class BoardPlayer<S extends HasBoard> extends Player<S> {
  protected get board() { return this.config.board }
  protected put(board: Board) { this.config = { ...this.config, board }; this.edited() }
  protected abstract edited(): void
  set(id: string, set: Settings) { this.put({ ...this.board, items: this.board.items.map((i) => (i.id === id ? { ...i, set: { ...i.set, ...set } } : i)) }); return this }
  wire(...wires: string[]) { this.put({ ...this.board, wires: [...this.board.wires, ...wires.map((w) => w.split(' ') as Wire)] }); return this }
  cut(...ends: string[]) { this.put({ ...this.board, wires: this.board.wires.filter((w) => !ends.some((e) => (e.includes(' ') ? w.join(' ') === e : w.some((x) => x === e || x.startsWith(`${e}.`))))) }); return this }
  add(id: string, kind: string, set?: Settings) { this.put({ ...this.board, items: [...this.board.items, { id, kind, x: 0, y: 0, ...(set ? { set } : {}) }] }); return this }
  drop(id: string) { this.put({ items: this.board.items.filter((i) => i.id !== id), wires: this.board.wires.filter((w) => !w.some((e) => e.startsWith(`${id}.`))) }); return this }
  load(config: Configs[S]) { this.config = structuredClone(config); this.edited(); return this }
}

export class CircuitPlayer extends BoardPlayer<'circuit'> {
  private on = false
  private circuit = new Circuit(this.board)
  private recorder = new Recorder()
  private probe: Sample[] = []
  private get meterNow(): Meter { return this.config.meter ?? { mode: 'volts' } }
  private get scopeNow(): ScopeSetup { return this.config.scope ?? { time: 1e-3, volts: [2, 2] } }
  protected edited() {
    if (this.circuit.board !== this.board) this.circuit.edit(this.board)
    this.circuit.setMeter(this.meterNow)
    if (!this.on) { this.circuit.reset(); this.recorder.clear(); this.probe = []; this.circuit.settle(false) } else if (!this.circuit.moving) this.circuit.settle()
    this.show()
  }
  private show() {
    const r = this.circuit.read(this.on), m = this.on && this.circuit.moving ? measure(this.probe) : undefined
    if (r.meter?.value !== undefined && m && ['volts', 'ac', 'amps'].includes(this.meterNow.mode)) r.meter.value = this.meterNow.mode === 'ac' ? m.ac : m.mean
    this.report({ ...r, scope: this.on ? this.recorder.read(this.scopeNow) : undefined, meterMode: this.meterNow.mode })
  }
  power(on = true) { this.on = on; this.edited(); return this }
  meter(mode: Meter['mode'], red: string, black: string) { this.config = { ...this.config, meter: { mode, red, black } }; this.edited(); return this }
  scope(change: Partial<ScopeSetup>) { this.config = { ...this.config, scope: { ...this.scopeNow, ...change } }; this.edited(); return this }
  /** Lets a moving circuit run, with the same steps as on the bench. */
  run(screens: number) {
    const { time, one, two } = this.scopeNow, span = time * SQUARES.across, c = this.circuit
    const dt = Math.min(span / 800, 1e-3, c.fastest ? 1 / (c.fastest * 120) : Infinity)
    for (let n = 0, count = Math.ceil((span * screens) / dt); n < count; n++) {
      c.advance(dt)
      this.recorder.add(c.time, one ? c.volts(one) : 0, two ? c.volts(two) : 0, span * 2.2)
      if (c.meter.red && c.meter.black) { this.probe.push({ t: c.time, v: c.meter.mode === 'amps' ? c.solution!.into['#meter']?.[0] ?? 0 : c.volts(c.meter.red) - c.volts(c.meter.black) }); if (this.probe.length > 3000) this.probe.splice(0, 600) }
      if (n % 40 === 0) this.show()
    }
    this.show()
    return this
  }
}
export class LogicPlayer extends BoardPlayer<'logic'> {
  private logic = new Logic(this.board)
  protected edited() {
    const was = this.logic.board, now = this.board
    if (was.wires === now.wires && was.items.length === now.items.length) this.logic.flip(now); else this.logic.edit(now)
    this.report(this.logic.read())
  }
  flip(ids: Record<string, 0 | 1>) { for (const [id, on] of Object.entries(ids)) this.set(id, { on: !!on }); return this }
  beat(count: number) { for (let n = 0; n < count * 2; n++) { this.logic.step(); this.report(this.logic.read()) } return this }
  clear() { this.logic.reset(); this.report(this.logic.read()); return this }
}
export class CpuPlayer extends Player<'cpu'> {
  private cpu: Cpu = power([])
  private put(c: Cpu) { this.cpu = c; const { faults, words } = assemble(this.config.code); this.report({ ...c, faults: faults.length, words: words.length }) }
  code(text: string | ((old: string) => string)) { this.config = { code: typeof text === 'string' ? text : text(this.config.code) }; const { faults, words } = assemble(this.config.code); if (faults.length) throw new Error(`Line ${faults[0].line}: ${faults[0].text}`); this.put(power(words)); return this }
  run(stages = 3000) { for (let n = 0; n < stages && !this.cpu.halted; n++) this.put(cpuStep(this.cpu)); return this }
  start() { return this.code(this.config.code) }
}
export class RiscvPlayer extends Player<'riscv'> {
  private cpu: Riscv = powerRiscv({ rows: [], data: [] })
  private put(c: Riscv) { this.cpu = c; const { faults, rows } = assembleRiscv(this.config.code); this.report({ ...c, faults: faults.length, words: rows.length }) }
  code(text: string | ((old: string) => string)) { this.config = { code: typeof text === 'string' ? text : text(this.config.code) }; const built = assembleRiscv(this.config.code); if (built.faults.length) throw new Error(`Line ${built.faults[0].line}: ${built.faults[0].text}`); this.put(powerRiscv(built)); return this }
  run(most = 3000) { for (let n = 0; n < most && !this.cpu.halted; n++) this.put(riscvStep({ ...this.cpu, paused: false })); return this }
  start() { return this.code(this.config.code) }
}
export class MicroPlayer extends BoardPlayer<'micro'> {
  private micro = new Micro(this.board, this.config.code)
  private running = false
  protected edited() { this.micro.edit(this.board); this.show() }
  private show() { this.report({ ...this.micro.read(), running: this.running }) }
  code(text: string | ((old: string) => string)) { this.config = { ...this.config, code: typeof text === 'string' ? text : text(this.config.code) }; return this }
  /** Presses Run, which starts the program from the beginning. */
  start(seconds: number) { this.micro = new Micro(this.board, this.config.code); const { fault } = this.micro.read(); if (fault) throw new Error(`Line ${fault.line}: ${fault.text}`); return this.run(seconds) }
  run(seconds: number) { this.running = true; for (let n = 0; n < seconds * 50; n++) { this.micro.advance(0.02); if (n % 4 === 0) this.show() } this.show(); return this }
  pause() { this.running = false; this.show(); return this }
  line() { this.running = false; this.micro.stepLine(); this.show(); return this }
}
export class NetworkPlayer extends BoardPlayer<'network'> {
  private net = new Network(this.board)
  protected edited() { this.net.edit(this.board); this.report(this.net.read()) }
  send(action: Partial<Action> = {}, lose?: number) { const next = action.do ? action : { ...this.config.action, ...action }; this.config = { ...this.config, action: next as Action, lose }; this.report(this.net.run(this.config.action, lose)); return this }
  forget() { this.net.forget(); this.report(this.net.read()); return this }
}
export class IotPlayer extends BoardPlayer<'iot'> {
  private iot = new Iot(this.board)
  protected edited() { this.iot.edit(this.board); this.report(this.iot.read()) }
  run(seconds: number) { for (let n = 0; n < seconds * 10; n++) { this.iot.advance(100); this.report(this.iot.read()) } return this }
  internet(on: boolean) { this.iot.setInternet(on); this.report(this.iot.read()); return this }
  send(from: string, topic: string, text: string) { this.iot.publish(from, topic, text); return this.run(1) }
}
export class RobotPlayer extends Player<'robot'> {
  private best = { laps: 0, bumps: 0 }
  code(text: string | ((old: string) => string)) { this.config = { ...this.config, code: typeof text === 'string' ? text : text(this.config.code) }; return this }
  set(change: Partial<Configs['robot']>) { this.config = { ...this.config, ...change }; return this }
  knobs(values: Record<string, number>) { this.config = { ...this.config, knobs: Object.fromEntries(Object.entries(this.config.knobs).map(([k, x]) => [k, { ...x, value: values[k] ?? x.value }])) }; return this }
  start(seconds: number) {
    const robot = new Robot(this.config)
    if (robot.read().fault) throw new Error(robot.read().fault!.text)
    for (let n = 0; n < seconds * 10; n++) { robot.advance(0.1); const r = robot.read(); this.best = { laps: Math.max(this.best.laps, r.laps), bumps: r.bumps }; this.report({ ...r, running: true, best: this.best }) }
    return this
  }
}
export class ScenePlayer extends Player<'wireless' | 'internet' | 'security' | 'defence' | 'system'> {
  set(set: Record<string, Value>) {
    this.config = { ...this.config, set: { ...this.config.set, ...set } }
    if (this.e.sim === 'internet') { const s = getInternet(this.config.scene); this.report({ ...s.read(withDefaults(s.props, this.config.set)), scene: s.id }) }
    else if (this.e.sim === 'defence') { const s = getDefence(this.config.scene); this.report({ ...s.read(withDefaults(s.props, this.config.set)), scene: s.id }) }
    else if (this.e.sim === 'system') { const s = getSystem(this.config.scene); this.report({ ...measureSystem(s, withDefaults(s.props, this.config.set)), scene: s.id }) }
    else if (this.e.sim === 'wireless') { const s = getWireless(this.config.scene); this.report({ ...s.read(withDefaults(s.props, this.config.set)), scene: s.id }) }
    else { const s = getSecurity(this.config.scene); this.report({ ...s.read({ ...this.config.set, ...withDefaults(s.props, this.config.set), chosen: this.config.set.chosen ?? '' }), scene: s.id }) }
    return this
  }
}
