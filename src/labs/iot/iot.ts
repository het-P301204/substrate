import { itemOf, settings, wireId } from '../engine/board'
import type { Board, Item, Problem } from '../engine/types'
import { dice } from '../microcontroller/basics'
import { iotKinds, isActuator, sensorNames, techs } from './parts'

/** MQTT topic filters: + stands for one level. # stands for the level before it and everything below. */
export function matches(filter: string, topic: string) {
  const f = filter.trim().split('/'), t = topic.split('/')
  for (let n = 0; n < f.length; n++) {
    if (f[n] === '#') return true
    if (n >= t.length || (f[n] !== '+' && f[n] !== t[n])) return false
  }
  return f.length === t.length
}

interface Message { id: number; topic: string; payload: string; qos: 0 | 1; born: number; /** Hubs it has passed, so that it never circles. */ seen: string[]; from: string }
export interface IotEvent { t: number; at: string; from?: string; wire?: string; kind: 'read' | 'hop' | 'hub' | 'store' | 'show' | 'rule' | 'act' | 'lost' | 'kept'; text: string; /** What the data looks like at this point. */ form: string; topic?: string; id: number }
export interface IotReading {
  time: number
  internet: boolean
  /** When the internet was last switched on or off. */
  since: number
  events: IotEvent[]
  /** What each actuator is doing. */
  acts: Record<string, string>
  apps: Record<string, Record<string, string>>
  rows: Record<string, { t: number; topic: string; value: string }[]>
  /** Latest value of every topic, as each hub remembers it. */
  hubs: Record<string, { last: Record<string, string>; kept: number }>
  sent: number
  lost: number
  /** Milliseconds from measurement to effect, for the last action of each actuator. */
  delays: Record<string, number>
  problems: Problem[]
}
const isHub = (kind: string) => kind === 'gateway' || kind === 'cloud'
const INTERNET_MS = 40

/** Messages travel over the drawn links, one hop at a time, on a clock of their own. */
export class Iot {
  time = 0
  internet = true
  private since = 0
  private queue: { t: number; run: () => void }[] = []
  private events: IotEvent[] = []
  private acts: Record<string, string> = {}
  private apps: Record<string, Record<string, string>> = {}
  private rows: IotReading['rows'] = {}
  private last: Record<string, Record<string, string>> = {}
  private kept: { hub: string; to: string; wire: string; message: Message }[] = []
  private rules: Record<string, boolean> = {}
  private seenValue: Record<string, unknown> = {}
  private next: Record<string, number> = {}
  private delays: Record<string, number> = {}
  private ids = 1
  private sent = 0
  private lost = 0
  private chance = dice(3)
  private passed = new Set<string>()

  constructor(public board: Board) {}

  private item = (id: string) => this.board.items.find((i) => i.id === id)!
  private set(item: Item) { return settings(item, iotKinds[item.kind]) as Record<string, any> }
  private near(id: string) { return this.board.wires.flatMap((w) => { const [a, b] = w.map(itemOf); return a === id ? [{ id: b, wire: wireId(w) }] : b === id ? [{ id: a, wire: wireId(w) }] : [] }).filter((n) => n.id !== id) }
  private after(ms: number, run: () => void) { this.queue.push({ t: this.time + ms, run }); this.queue.sort((a, b) => a.t - b.t) }
  private say(e: Omit<IotEvent, 't'>) { this.events.push({ ...e, t: this.time }); if (this.events.length > 300) this.events.splice(0, 100) }

  edit(board: Board) {
    this.board = board
    // Sensors that report changes do so at once.
    for (const item of board.items) if (item.kind === 'motion' || item.kind === 'door') {
      const value = this.set(item).value as unknown
      if (this.seenValue[item.id] !== undefined && this.seenValue[item.id] !== value) for (const n of this.near(item.id)) if (this.item(n.id).kind === 'device') this.measure(item, this.item(n.id), n.wire)
      this.seenValue[item.id] = value
    }
  }
  setInternet(on: boolean) {
    if (on !== this.internet) this.since = this.time
    this.internet = on
    if (!on) return
    const waiting = this.kept
    this.kept = []
    for (const k of waiting) if (this.board.wires.some((w) => wireId(w) === k.wire)) this.hop(k.message, k.hub, k.to, k.wire)
  }

  /** Moves the clock forward, doing everything that falls due on the way. */
  advance(ms: number) {
    const until = this.time + ms
    for (let guard = 0; guard < 3000; guard++) {
      const devices = this.board.items.filter((i) => i.kind === 'device')
      const due = devices.map((d) => ({ d, t: this.next[d.id] ??= this.time + 300 })).sort((a, b) => a.t - b.t)[0]
      const first = this.queue[0]
      const t = Math.min(due?.t ?? Infinity, first?.t ?? Infinity)
      if (t > until) break
      this.time = t
      if (first && first.t === t) { this.queue.shift(); first.run(); continue }
      this.next[due.d.id] = t + this.set(due.d).every * 1000
      for (const n of this.near(due.d.id)) if (this.item(n.id).kind in sensorNames) this.measure(this.item(n.id), due.d, n.wire)
    }
    this.time = until
  }

  private measure(sensor: Item, device: Item, wire: string) {
    const [name, unit] = sensorNames[sensor.kind], raw = this.set(sensor).value as number | boolean
    const value = typeof raw === 'boolean' ? (sensor.kind === 'door' ? (raw ? 'open' : 'closed') : raw ? 'on' : 'off') : String(raw)
    this.seenValue[sensor.id] = raw
    const s = this.set(device)
    const message: Message = { id: this.ids++, topic: `${s.topic.trim()}/${name}`, payload: value, qos: s.qos === '1' ? 1 : 0, born: this.time, seen: [], from: device.id }
    this.say({ at: device.id, from: sensor.id, wire, kind: 'read', id: message.id, topic: message.topic, text: `${device.id} reads ${sensor.id}: ${value}${unit ? ` ${unit}` : ''}.`, form: unit ? `a voltage that means ${value} ${unit}` : `a contact that is ${value}` })
    this.sent++
    // Its own actuators need no network at all.
    this.leave(message, device.id, sensor.id)
  }

  /** A device or a radio passes the message on to every neighbour it could matter to. */
  private leave(m: Message, at: string, from?: string) {
    // In a mesh of radios a message can come round again. Each part passes it on once, and once more after a hub has answered.
    const mark = `${m.id} ${at} ${m.seen.join()}`
    if (this.passed.has(mark)) return
    if (this.passed.size > 4000) this.passed.clear()
    this.passed.add(mark)
    const ways = this.near(at).filter((n) => n.id !== from && n.id !== m.from && this.useful(m, n.id, at))
    for (const n of ways) this.hop(m, at, n.id, n.wire)
    if (!ways.length && this.item(at).kind === 'device' && at === m.from) { this.lost++; this.say({ at, kind: 'lost', id: m.id, topic: m.topic, text: `${at} has no way to send this on. It needs a wireless module, and something that listens.`, form: `${m.topic} = ${m.payload}` }) }
  }
  /** Does this neighbour lead to a hub, or to an actuator that listens to the topic? */
  private useful(m: Message, to: string, from: string): boolean {
    const kind = this.item(to).kind
    if (isHub(kind)) return !m.seen.includes(to)
    if (isActuator(kind)) return this.item(from).kind === 'device' && matches(this.set(this.item(to)).topic, m.topic)
    if (kind === 'radio' || kind === 'device') return this.leads(m, to, from, kind === 'device')
    return false
  }
  /** Looks for a way to a hub or to a listening actuator. `down` means that the way already passed a device, so that hubs no longer count. */
  private leads(m: Message, start: string, before: string, down: boolean): boolean {
    const seen = new Set([before, start]), queue: [string, boolean][] = [[start, down]]
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [at, below] = next
      for (const n of this.near(at)) {
        if (seen.has(n.id)) continue
        const kind = this.item(n.id).kind
        if (isHub(kind)) { if (!below && !m.seen.length) return true }
        else if (isActuator(kind)) { if (this.item(at).kind === 'device' && matches(this.set(this.item(n.id)).topic, m.topic)) return true }
        else if (kind === 'radio' || kind === 'device') { seen.add(n.id); queue.push([n.id, below || kind === 'device']) }
      }
    }
    return false
  }

  private hop(m: Message, from: string, to: string, wire: string, tries = 0) {
    const a = this.item(from), b = this.item(to)
    if (!a || !b) return
    const online = a.kind === 'cloud' || b.kind === 'cloud'
    const form = `${m.topic}\n${m.payload}`
    if (online && isHub(a.kind) && isHub(b.kind) && !this.internet) {
      // A hub with a broker of its own can hold confirmed messages until the line is back.
      if (a.kind === 'gateway' && this.set(a).broker && m.qos === 1 && this.kept.length < 200) { this.kept.push({ hub: from, to, wire, message: m }); this.say({ at: from, kind: 'kept', id: m.id, topic: m.topic, text: `The internet is down. ${from} keeps the message, to send it later.`, form }) }
      else { this.lost++; this.say({ at: from, kind: 'lost', id: m.id, topic: m.topic, text: `The internet is down, so the message cannot reach ${to}.`, form }) }
      return
    }
    if (online && !this.internet && b.kind !== 'db' && a.kind !== 'db' && [a.kind, b.kind].some((k) => k === 'radio' || k === 'device')) { this.lost++; this.say({ at: from, kind: 'lost', id: m.id, topic: m.topic, text: `The internet is down, so ${to} cannot be reached.`, form }); return }
    const radio = a.kind === 'radio' ? a : undefined
    const ms = radio ? techs[this.set(radio).tech].ms : online && (isHub(a.kind) && isHub(b.kind) || [a.kind, b.kind].some((k) => k === 'app' || k === 'radio')) ? INTERNET_MS : 2
    if (radio && this.chance() * 100 < this.set(radio).loss) {
      if (m.qos === 1 && tries < 8) { this.say({ at: from, kind: 'lost', id: m.id, topic: m.topic, text: `The radio message from ${from} is lost. No confirmation comes back, so it is sent again.`, form }); this.after(ms + 250, () => this.hop(m, from, to, wire, tries + 1)); return }
      this.lost++
      this.say({ at: from, kind: 'lost', id: m.id, topic: m.topic, text: `The radio message from ${from} is lost${m.qos === 1 ? ' again, and it gives up' : ', and nobody notices'}.`, form })
      return
    }
    this.after(ms, () => { if (this.board.items.includes(this.item(to))) this.arrive(m, from, to, wire) })
  }

  private arrive(m: Message, from: string, to: string, wire: string) {
    const item = this.item(to), s = this.set(item), kind = item.kind
    const base = { at: to, from, wire, id: m.id, topic: m.topic }
    if (kind === 'radio') { this.say({ ...base, kind: 'hop', text: `${to} carries it by ${techs[s.tech].name}.`, form: 'a short radio packet that holds the topic and the value' }); this.leave(m, to, from); return }
    if (kind === 'device') { this.say({ ...base, kind: 'hop', text: `${to} receives ${m.topic}.`, form: `${m.topic} = ${m.payload}` }); this.leave(m, to, from); return }
    if (isActuator(kind)) {
      const before = this.acts[to]
      this.acts[to] = m.payload; this.delays[to] = this.time - m.born
      this.say({ ...base, kind: 'act', text: `${to} is told “${m.payload}”${before === m.payload ? ', which it already was' : ''}. That is ${this.time - m.born} ms after it all began.`, form: 'a voltage that switches it' })
      return
    }
    if (kind === 'db') { (this.rows[to] ??= []).push({ t: this.time, topic: m.topic, value: m.payload }); if (this.rows[to].length > 400) this.rows[to].shift(); this.say({ ...base, kind: 'store', text: `${to} stores it as a row.`, form: `${(this.time / 1000).toFixed(1)} s | ${m.topic} | ${m.payload}` }); return }
    if (kind === 'app') { (this.apps[to] ??= {})[m.topic] = m.payload; this.say({ ...base, kind: 'show', text: `${to} shows it, ${this.time - m.born} ms after the measurement.`, form: m.payload }); return }
    if (kind === 'rule') return this.judge(item, m, from, wire)
    if (isHub(kind)) return this.broker(item, m, from, wire)
  }
  private broker(hub: Item, m: Message, from: string | undefined, wire?: string) {
    const works = hub.kind === 'cloud' || Boolean(this.set(hub).broker)
    const seen = [...m.seen, hub.id], on = { ...m, seen }
    const ways = this.near(hub.id).filter((n) => {
      if (n.id === from) return false
      const other = this.item(n.id), s = this.set(other)
      if (isHub(other.kind)) return !seen.includes(n.id)
      if (!works) return this.item(from ?? hub.id).kind === 'cloud' && (other.kind === 'radio' || other.kind === 'device') && this.leads(on, n.id, hub.id, other.kind === 'device')
      if (other.kind === 'db' || other.kind === 'app' || other.kind === 'rule') return matches(s.filter, m.topic)
      return (other.kind === 'radio' || other.kind === 'device') && this.leads(on, n.id, hub.id, other.kind === 'device')
    })
    if (works) (this.last[hub.id] ??= {})[m.topic] = m.payload
    // The same way back is allowed when a device behind it listens, such as a lamp on the radio that brought the message.
    const back = from && works && ['radio'].includes(this.item(from).kind) && this.leads(on, from, hub.id, false) ? this.near(hub.id).filter((n) => n.id === from) : []
    const all = [...ways, ...back]
    this.say({ at: hub.id, from, wire, id: m.id, topic: m.topic, kind: 'hub', form: `PUBLISH ${m.topic}\n${m.payload}\nQoS ${m.qos}`, text: works ? `The broker in ${hub.id} looks up who subscribed to ${m.topic}: ${all.length ? all.map((n) => n.id).join(', ') : 'nobody'}.` : all.length ? `${hub.id} has no broker of its own. It only passes the message on to ${all.map((n) => n.id).join(', ')}.` : `${hub.id} has no broker of its own, and nothing to pass the message on to.` })
    for (const n of all) this.hop(on, hub.id, n.id, n.wire)
  }
  private judge(item: Item, m: Message, from: string, wire: string) {
    const s = this.set(item), value = Number(m.payload), limit = Number(s.limit)
    const both = Number.isFinite(value) && Number.isFinite(limit) && m.payload.trim() !== '' && s.limit.trim() !== ''
    const yes = s.when === '=' ? (both ? value === limit : m.payload === s.limit.trim()) : both && (s.when === '>' ? value > limit : value < limit)
    const was = this.rules[item.id]
    this.rules[item.id] = yes
    const said = `${m.payload} is ${yes ? '' : 'not '}${{ '>': 'above', '<': 'below', '=': 'equal to' }[s.when as '>']} ${s.limit}`
    const send = yes === was ? undefined : yes ? s.yes.trim() : was === undefined ? undefined : s.no.trim()
    this.say({ at: item.id, from, wire, id: m.id, topic: m.topic, kind: 'rule', text: send ? `${item.id}: ${said}. It sends “${send}” to ${s.topic}.` : `${item.id}: ${said}. ${yes === was ? 'That is nothing new, so it stays quiet.' : 'Nothing to do.'}`, form: `if ${m.topic} ${s.when} ${s.limit}` })
    if (send) this.after(1, () => this.publish(item.id, s.topic.trim(), send, m.born))
  }
  /** Sends a message from an app or a rule to the hub it is connected to. */
  publish(from: string, topic: string, payload: string, born = this.time) {
    const hubs = this.near(from).filter((n) => isHub(this.item(n.id).kind))
    const m: Message = { id: this.ids++, topic, payload: payload.slice(0, 60), qos: 1, born, seen: [], from }
    this.sent++
    if (!hubs.length) { this.lost++; this.say({ at: from, kind: 'lost', id: m.id, topic, text: `${from} is not connected to a hub or a cloud broker.`, form: `${topic} = ${payload}` }); return }
    for (const n of hubs) this.hop(m, from, n.id, n.wire)
  }

  read(): IotReading {
    const problems: Problem[] = []
    for (const item of this.board.items) {
      const near = this.near(item.id).map((n) => this.item(n.id).kind)
      for (const p of iotKinds[item.kind].props) if (p.type === 'text' && p.check) { const wrong = p.check(String(this.set(item)[p.key])); if (wrong) problems.push({ level: 'warn', at: item.id, text: `${item.id}: ${wrong}` }) }
      if ((item.kind in sensorNames || isActuator(item.kind)) && !near.includes('device')) problems.push({ level: 'info', at: item.id, text: `${item.id} needs a microcontroller beside it. ${isActuator(item.kind) ? 'Something has to receive the command and move it.' : 'A sensor only gives a signal, and cannot send a message.'}` })
      if (item.kind === 'device' && !near.some((k) => k === 'radio' || isHub(k))) problems.push({ level: 'info', at: item.id, text: `${item.id} has no way out. Connect a wireless module to it.` })
      if ((item.kind === 'db' || item.kind === 'app' || item.kind === 'rule') && !near.some(isHub)) problems.push({ level: 'info', at: item.id, text: `${item.id} is not connected to a hub or a cloud broker.` })
      if (item.kind === 'gateway' && !this.set(item).broker && near.some((k) => k === 'db' || k === 'app' || k === 'rule')) problems.push({ level: 'warn', at: item.id, text: `${item.id} has services connected, and no broker to serve them. Switch on “Runs its own broker”.` })
    }
    const hubs = Object.fromEntries(this.board.items.filter((i) => isHub(i.kind)).map((i) => [i.id, { last: { ...this.last[i.id] }, kept: this.kept.filter((k) => k.hub === i.id).length }]))
    return { time: this.time, internet: this.internet, since: this.since, events: [...this.events], acts: { ...this.acts }, apps: structuredClone(this.apps), rows: Object.fromEntries(Object.entries(this.rows).map(([k, v]) => [k, [...v]])), hubs, sent: this.sent, lost: this.lost, delays: { ...this.delays }, problems }
  }
}
