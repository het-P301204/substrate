import { itemOf, pinOf, settings, wireId } from '../engine/board'
import type { Board, Item, Problem } from '../engine/types'
import { broadcastOf, inRange, ipText, maskBits, networkOf, parseIp, readNames, readRoutes, readRules, sameNetwork, type Route } from './address'
import { isHost, networkKinds } from './parts'

export type Proto = 'ICMP' | 'UDP' | 'TCP'
export interface Packet { id: number; src: string; dst: string; ttl: number; proto: Proto; /** For ICMP this is the identifier of the ping. */ sport: number; dport: number; flags?: string; seq?: number; ack?: number; text: string; data?: Record<string, string> }
export interface Arp { op: 'request' | 'reply'; fromIp: string; fromMac: string; askIp: string }
export interface Frame { src: string; dst: string; /** The number on the tag. Only on trunks. */ vlan?: number; arp?: Arp; ip?: Packet }
/** What spanning tree decided for a port. A closed port neither learns nor forwards. */
export type PortRole = 'root' | 'designated' | 'closed'
export interface Event {
  kind: 'travel' | 'decide' | 'drop' | 'done'
  /** Where it happens, or where the frame arrives. */
  at: string
  from?: string
  wire?: string
  text: string
  frame?: Frame
}
export interface Outcome { ok: boolean; text: string }
export type Action =
  | { do: 'ping'; from: string; to: string }
  | { do: 'web'; from: string; to: string; /** Stop once the connection stands. */ only?: 'handshake'; port?: number }
  | { do: 'udp'; from: string; to: string; count?: number; port?: number }
  | { do: 'dns'; from: string; to: string }
  | { do: 'dhcp'; from: string }
export interface NetworkReading {
  events: Event[]
  outcome?: Outcome
  action?: Action
  /** Tables of every device, for the inspector. */
  tables: Record<string, { mac?: string; address?: string; arp?: [string, string][]; macs?: [mac: string, port: string][]; ports?: [port: string, role: string][]; nat?: [inside: string, outside: string][]; leases?: [string, string][] }>
  problems: Problem[]
}

const ALL = 'ff:ff:ff:ff:ff:ff'
const MOST = 500
interface Face { port: string; ip?: number; bits: number; mac: string }
interface Lease { ip: string; mask: string; gateway: string; dns: string }
interface Tcp { peer: string; sport: number; dport: number; seq: number; ack: number; state: 'sent' | 'open' | 'asked' | 'closing' | 'closed'; last?: Packet; tries: number }
interface State {
  arp: Map<string, string>
  /** MAC addresses that a switch has seen, by VLAN and address. */
  macs: Map<string, string>
  waiting: Map<string, Packet[]>
  lease?: Lease
  leases: Map<string, string>
  nat: { proto: Proto; ip: string; port: number; public: number; to: string }[]
  /** Conversations that a firewall has let through. */
  known: Set<string>
  tcp?: Tcp
}
/** 10.0.0.02 and 10.0.0.2 are the same address. */
const tidy = (text: string) => { const n = parseIp(text); return n === undefined ? text.trim() : ipText(n) }
const talk = (p: Packet) => `${p.proto} ${p.src}:${p.sport} ${p.dst}:${p.dport}`
const talkBack = (p: Packet) => `${p.proto} ${p.dst}:${p.dport} ${p.src}:${p.sport}`
export const portName = (p: string) =>
  ({ eth: 'its network port', up: 'the cable', lan: 'the home side', wan: 'the internet side', in: 'the inside', out: 'the outside' })[p] ?? (p[0] === 'w' ? `radio link ${p[1]}` : `port ${p[1]}`)

/** Which ports between switches stay open. The switch with the lowest priority, then the lowest address, becomes the root. Every other switch keeps its shortest way to it, and one side of each remaining link is closed. All links count the same, and all VLANs share one tree. */
export function spanningTree(board: Board, mac: (id: string) => string): Record<string, PortRole> {
  const on = (item: Item) => item.kind === 'switch' && (settings(item, networkKinds.switch).stp as unknown) === true
  const switches = board.items.filter(on), roles: Record<string, PortRole> = {}
  if (!switches.length) return roles
  const name = new Map(switches.map((i) => [i.id, `${String(settings(i, networkKinds.switch).prio).padStart(5, '0')} ${mac(i.id)}`]))
  const links = board.wires.filter((w) => name.has(itemOf(w[0])) && name.has(itemOf(w[1]))).map(([a, b]) => ({ a, b }))
  const from = (id: string) => links.flatMap(({ a, b }) => (itemOf(a) === id ? [{ mine: a, theirs: b }] : itemOf(b) === id ? [{ mine: b, theirs: a }] : []))
  // The offer of a switch: root, distance, own name. The smaller one is the better one.
  const best = new Map(switches.map((i) => [i.id, { root: name.get(i.id)!, cost: 0, port: '' }]))
  const less = (x: (string | number)[], y: (string | number)[]) => { for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i]; return false }
  for (let round = 0; round < switches.length; round++) for (const { id } of switches) {
    let chosen = { root: name.get(id)!, cost: 0, port: '', key: [name.get(id)!, 0, '', '', ''] as (string | number)[] }
    for (const { mine, theirs } of from(id)) { const other = best.get(itemOf(theirs))!, key = [other.root, other.cost + 1, name.get(itemOf(theirs))!, pinOf(theirs), pinOf(mine)]; if (less(key, chosen.key)) chosen = { root: other.root, cost: other.cost + 1, port: mine, key } }
    best.set(id, { root: chosen.root, cost: chosen.cost, port: chosen.port })
  }
  for (const { a, b } of links) {
    const side = (end: string) => { const x = best.get(itemOf(end))!; return [x.cost, name.get(itemOf(end))!, pinOf(end)] }
    for (const [mine, theirs] of [[a, b], [b, a]]) roles[mine] = best.get(itemOf(mine))!.port === mine ? 'root' : less(side(mine), side(theirs)) ? 'designated' : 'closed'
  }
  return roles
}

/** A small network with ideal cables. Every frame is followed from port to port, and every decision is written down. */
export class Network {
  private state = new Map<string, State>()
  private macs = new Map<string, string>()
  private queue: { to: string; port: string; frame: Frame }[] = []
  private events: Event[] = []
  private ids = 1
  private outcome?: Outcome
  private then?: (dns: string | undefined) => void
  private storm = false
  private lose?: number
  private sent = 0
  private action?: Action
  private roles: Record<string, PortRole> = {}

  constructor(public board: Board) { this.number(); this.roles = spanningTree(board, (id) => this.macs.get(`${id}.p1`)!) }
  private number() { for (const item of this.board.items) for (const pin of networkKinds[item.kind].pins) { const key = `${item.id}.${pin.id}`; if (!this.macs.has(key)) this.macs.set(key, `02:00:00:00:00:${(this.macs.size + 1).toString(16).padStart(2, '0')}`) } }
  /** A changed board keeps what devices have learnt, unless their settings changed. */
  edit(board: Board) {
    const before = new Map(this.board.items.map((i) => [i.id, JSON.stringify(i.set)]))
    const moved = JSON.stringify(board.wires) !== JSON.stringify(this.board.wires)
    this.board = board
    if (moved || board.items.length !== before.size) this.state.clear()
    else for (const i of board.items) if (before.get(i.id) !== JSON.stringify(i.set)) { this.state.clear(); break }
    this.number()
    this.roles = spanningTree(board, (id) => this.macs.get(`${id}.p1`)!)
    this.events = []; this.outcome = undefined; this.action = undefined
  }
  /** Devices forget everything they have learnt. */
  forget() { this.state.clear(); this.events = []; this.outcome = undefined; this.action = undefined }

  private of(id: string): State {
    if (!this.state.has(id)) this.state.set(id, { arp: new Map(), macs: new Map(), waiting: new Map(), leases: new Map(), nat: [], known: new Set() })
    return this.state.get(id)!
  }
  private item = (id: string) => this.board.items.find((i) => i.id === id)!
  private set(item: Item) { return settings(item, networkKinds[item.kind]) as Record<string, string> }
  /** Settings of a computer, with what DHCP gave it. */
  config(item: Item) {
    const s = this.set(item), lease = (s.auto as unknown) === true ? this.of(item.id).lease ?? { ip: '', mask: '255.255.255.0', gateway: '', dns: '' } : undefined
    return lease ?? { ip: tidy(s.ip), mask: s.mask, gateway: tidy(s.gateway), dns: tidy(s.dns) }
  }
  private faces(item: Item): Face[] {
    const face = (port: string, ip: string, mask: string): Face => ({ port, ip: parseIp(ip), bits: maskBits(mask) ?? 24, mac: this.macs.get(`${item.id}.${port}`)! })
    const s = this.set(item)
    if (isHost(item.kind)) { const c = this.config(item); return [face('eth', c.ip, c.mask)] }
    if (item.kind === 'router') return [1, 2, 3].map((n) => face(`p${n}`, s[`ip${n}`], s[`mask${n}`]))
    if (item.kind === 'gateway') return [face('lan', s.ip1, s.mask1), face('wan', s.ip2, s.mask2)]
    return []
  }
  private routes(item: Item): Route[] {
    const s = this.set(item)
    if (item.kind === 'router') return readRoutes(s.routes).routes
    const next = parseIp(isHost(item.kind) ? this.config(item).gateway : s.up)
    return next === undefined ? [] : [{ network: 0, bits: 0, via: next }]
  }
  private far(id: string, port: string) {
    const wire = this.board.wires.find((w) => w.includes(`${id}.${port}`))
    if (!wire) return
    const other = wire[0] === `${id}.${port}` ? wire[1] : wire[0]
    return { id: itemOf(other), port: pinOf(other), wire: wireId(wire) }
  }

  /* ---- Moving frames ---- */

  private note(kind: Event['kind'], at: string, text: string, frame?: Frame) { this.events.push({ kind, at, text, frame: frame && structuredClone(frame) }) }
  private put(id: string, port: string, frame: Frame, text: string) {
    const far = this.far(id, port)
    if (!far) { this.note('drop', id, `Nothing is plugged into ${portName(port)} of ${id}, so the frame goes nowhere.`, frame); return }
    if (this.events.length > MOST) { this.storm = true; return }
    if (frame.ip && ++this.sent === this.lose) { this.events.push({ kind: 'drop', at: far.id, from: id, wire: far.wire, text: `This frame is lost on the way from ${id} to ${far.id}. Nobody is told.`, frame: structuredClone(frame) }); return }
    this.events.push({ kind: 'travel', at: far.id, from: id, wire: far.wire, text, frame: structuredClone(frame) })
    this.queue.push({ to: far.id, port: far.port, frame })
  }
  private receive(id: string, port: string, frame: Frame) {
    const item = this.item(id)
    if (item.kind === 'switch' || item.kind === 'ap') return this.bridge(item, port, frame)
    if (item.kind === 'firewall') return this.filter(item, port, frame)
    if (frame.vlan !== undefined) { this.note('drop', id, `The frame carries a tag for VLAN ${frame.vlan}. ${id} does not expect tags, and drops it. A trunk is meant for another switch.`, frame); return }
    const face = this.faces(item).find((f) => f.port === port)!
    if (frame.dst !== face.mac && frame.dst !== ALL) { this.note('decide', id, `${id} sees that the frame is for another MAC address, and ignores it.`, frame); return }
    if (frame.arp) this.answer(item, face, frame.arp)
    else if (frame.ip) this.packet(item, face, frame.ip, frame)
  }
  private bridge(item: Item, port: string, frame: Frame) {
    const { macs } = this.of(item.id), s = this.set(item)
    const vlan = (p: string) => (item.kind === 'switch' ? Number(s[`v${p[1]}`]) : 1)
    const role = (p: string) => this.roles[`${item.id}.${p}`]
    if (role(port) === 'closed') { this.note('decide', item.id, `Spanning tree has closed ${portName(port)} of ${item.id}. The frame ends here, and that is what breaks the ring.`, frame); return }
    if (vlan(port) !== 0 && frame.vlan !== undefined) { this.note('drop', item.id, `${portName(port)} of ${item.id} belongs to one VLAN and expects no tags. This frame carries one, so it is dropped. Both ends of a trunk must be trunks.`, frame); return }
    // A trunk takes the number from the tag. Without a tag, the frame counts as VLAN 1.
    const here = vlan(port) || (frame.vlan ?? 1), key = (mac: string) => `${here} ${mac}`
    const learnt = macs.get(key(frame.src)) !== port
    macs.set(key(frame.src), port)
    const marked = (p: string): Frame => { const { vlan: _, ...bare } = frame; return item.kind === 'switch' && vlan(p) === 0 ? { ...bare, vlan: here } : bare }
    const where = frame.dst === ALL ? undefined : macs.get(key(frame.dst))
    const start = learnt ? `${item.id} learns that ${frame.src} lives on ${portName(port)}. ` : ''
    if (where === port) { this.note('decide', item.id, `${start}The destination is on the same port, so there is nothing to do.`, frame); return }
    if (where) { this.note('decide', item.id, `${start}It knows ${frame.dst}, so the frame leaves through ${portName(where)} only${vlan(where) === 0 ? `, with a tag for VLAN ${here}` : ''}.`, frame); this.put(item.id, where, marked(where), `${item.id} forwards the frame.`); return }
    const others = networkKinds[item.kind].pins.map((p) => p.id).filter((p) => p !== port && (vlan(p) === here || vlan(p) === 0) && role(p) !== 'closed' && this.far(item.id, p))
    const hidden = networkKinds[item.kind].pins.some((p) => p.id !== port && vlan(p.id) !== 0 && vlan(p.id) !== here && this.far(item.id, p.id))
    const why = frame.dst === ALL ? 'This is a broadcast' : `It does not know ${frame.dst} yet`
    this.note(others.length ? 'decide' : 'drop', item.id, `${start}${why}, so the frame goes out of every other connected port${hidden ? ` in VLAN ${here}. Ports in other VLANs never see it` : ''}.${others.length ? '' : ' There is none.'}`, frame)
    for (const p of others) this.put(item.id, p, marked(p), `${item.id} floods the frame.`)
  }
  private filter(item: Item, port: string, frame: Frame) {
    const out = port === 'in' ? 'out' : 'in', p = frame.ip
    if (!p) { this.note('decide', item.id, `${item.id} lets ARP pass, since it only asks for addresses.`, frame); this.put(item.id, out, frame, `${item.id} passes it on.`); return }
    const { known } = this.of(item.id)
    if (known.has(talkBack(p)) || known.has(talk(p))) { this.note('decide', item.id, `${item.id} recognises a conversation that it already allowed, so it lets the packet pass.`, frame); this.put(item.id, out, frame, `${item.id} passes it on.`); return }
    const { rules } = readRules(this.set(item).rules)
    const src = parseIp(p.src)!, dst = parseIp(p.dst)!
    const rule = rules.find((r) => (r.proto === 'any' || r.proto === p.proto.toLowerCase()) && (r.port === undefined || r.port === p.dport) && (!r.from || inRange(src, r.from)) && (!r.to || inRange(dst, r.to)))
    if (rule?.allow) { known.add(talk(p)); this.note('decide', item.id, `Rule ${rules.indexOf(rule) + 1}, “${rule.text}”, fits. ${item.id} lets the packet pass, and remembers the conversation so that answers can come back.`, frame); this.put(item.id, out, frame, `${item.id} passes it on.`) }
    else this.note('drop', item.id, `${rule ? `Rule ${rules.indexOf(rule) + 1}, “${rule.text}”, fits` : 'No rule fits, and what is not allowed is refused'}. ${item.id} drops the packet without telling anyone.`, frame)
  }

  /* ---- Addresses ---- */

  private answer(item: Item, face: Face, arp: Arp) {
    const state = this.of(item.id), mine = face.ip !== undefined && ipText(face.ip) === arp.askIp
    if (arp.op === 'request') {
      if (!mine) { this.note('decide', item.id, `${item.id} is asked about ${arp.askIp}. That is not its address, so it stays silent.`); return }
      state.arp.set(arp.fromIp, arp.fromMac)
      const frame: Frame = { src: face.mac, dst: arp.fromMac, arp: { op: 'reply', fromIp: arp.askIp, fromMac: face.mac, askIp: arp.fromIp } }
      this.note('decide', item.id, `${item.id} owns ${arp.askIp}, so it answers with its MAC address. It also notes who asked.`)
      this.put(item.id, face.port, frame, `ARP reply: ${arp.askIp} is at ${face.mac}.`)
      return
    }
    state.arp.set(arp.fromIp, arp.fromMac)
    const packets = state.waiting.get(arp.fromIp) ?? []
    state.waiting.delete(arp.fromIp)
    this.note('decide', item.id, `${item.id} stores in its ARP table that ${arp.fromIp} is at ${arp.fromMac}.${packets.length ? ' Now the waiting packet can leave.' : ''}`)
    for (const p of packets) this.wrap(item, face, arp.fromIp, p)
  }
  private wrap(item: Item, face: Face, next: string, p: Packet) {
    const mac = this.of(item.id).arp.get(next)
    if (mac) { this.put(item.id, face.port, { src: face.mac, dst: mac, ip: p }, describe(p)); return }
    const waiting = this.of(item.id).waiting
    if (waiting.has(next)) { waiting.get(next)!.push(p); return }
    waiting.set(next, [p])
    this.note('decide', item.id, `${item.id} must send to ${next}, and does not know its MAC address yet. It asks everyone on this network.`)
    this.put(item.id, face.port, { src: face.mac, dst: ALL, arp: { op: 'request', fromIp: ipText(face.ip!), fromMac: face.mac, askIp: next } }, `ARP request: who has ${next}?`)
  }
  /** Chooses the way for a packet: a network this device is part of, or else the most exact route. */
  private route(item: Item, p: Packet): boolean {
    const dst = parseIp(p.dst)!, faces = this.faces(item).filter((f) => f.ip !== undefined)
    const direct = faces.filter((f) => sameNetwork(f.ip!, dst, f.bits)).sort((a, b) => b.bits - a.bits)[0]
    if (direct) {
      this.note('decide', item.id, isHost(item.kind) ? `${item.id} compares ${p.dst} with its own address and mask. Both are in ${ipText(networkOf(direct.ip!, direct.bits))}/${direct.bits}, so it can deliver directly.` : `${item.id} is part of ${ipText(networkOf(direct.ip!, direct.bits))}/${direct.bits} itself, so it delivers through ${portName(direct.port)}.`, { src: '', dst: '', ip: p })
      this.wrap(item, direct, p.dst, p)
      return true
    }
    const best = this.routes(item).filter((r) => inRange(dst, r)).sort((a, b) => b.bits - a.bits)[0]
    const face = best && faces.find((f) => sameNetwork(f.ip!, best.via, f.bits))
    if (!best || !face) {
      const why = isHost(item.kind) ? (best ? `its default gateway ${ipText(best.via)} is not in its own network` : 'it has no default gateway') : best ? `the next router ${ipText(best.via)} is in no network that it is part of` : 'its routing table has no entry for it'
      this.note('drop', item.id, `${p.dst} is in another network, and ${why}. ${item.id} cannot send the packet.`, { src: '', dst: '', ip: p })
      this.outcome ??= { ok: false, text: `${item.id} had no way to reach ${p.dst}: ${why}.` }
      return false
    }
    this.note('decide', item.id, isHost(item.kind) ? `${item.id} compares ${p.dst} with its own address and mask. It is in another network, so the packet goes to the default gateway, ${ipText(best.via)}.` : `The best match in the routing table is ${ipText(best.network)}/${best.bits}, so ${item.id} sends the packet to ${ipText(best.via)} through ${portName(face.port)}.`, { src: '', dst: '', ip: p })
    this.wrap(item, face, ipText(best.via), p)
    return true
  }

  /* ---- Packets ---- */

  private packet(item: Item, face: Face, p: Packet, frame: Frame) {
    const mine = this.faces(item).some((f) => f.ip !== undefined && ipText(f.ip) === p.dst)
    if (item.kind === 'gateway' && face.port === 'wan' && mine) {
      const entry = this.of(item.id).nat.find((n) => n.proto === p.proto && n.public === p.dport && n.to === `${p.src}:${p.proto === 'ICMP' ? 0 : p.sport}`)
      if (entry) {
        this.note('decide', item.id, `${item.id} finds ${ipText(face.ip!)}:${p.dport} in its table, and puts back the private address ${entry.ip}:${entry.port}.`, frame)
        this.pass(item, { ...p, dst: entry.ip, dport: entry.port })
        return
      }
      if (p.proto !== 'ICMP') { this.note('drop', item.id, `Nobody inside started this conversation, so ${item.id} has no entry for port ${p.dport}. It does not know who the packet is for, and drops it.`, frame); return }
    }
    if (mine || p.dst === '255.255.255.255') return this.deliver(item, face, p)
    if (isHost(item.kind)) { this.note('drop', item.id, `${item.id} is not ${p.dst}, and computers do not forward. It drops the packet.`, frame); return }
    if (item.kind === 'gateway' && face.port === 'lan' && !this.faces(item).some((f) => f.port === 'lan' && f.ip !== undefined && sameNetwork(f.ip, parseIp(p.dst)!, f.bits))) {
      const wan = this.faces(item)[1]
      if (wan.ip === undefined) { this.note('drop', item.id, `${item.id} has no public address yet, so it cannot send anything to the internet.`, frame); return }
      const { nat } = this.of(item.id), to = `${p.dst}:${p.proto === 'ICMP' ? 0 : p.dport}`
      let entry = nat.find((n) => n.proto === p.proto && n.ip === p.src && n.port === p.sport && n.to === to)
      if (!entry) { entry = { proto: p.proto, ip: p.src, port: p.sport, public: 40001 + nat.length, to }; nat.push(entry) }
      this.note('decide', item.id, `${item.id} replaces the private address ${p.src}:${p.sport} with its public one, ${ipText(wan.ip)}:${entry.public}, and writes the pair down.`, frame)
      this.pass(item, { ...p, src: ipText(wan.ip), sport: entry.public, ...(p.proto === 'ICMP' ? { dport: entry.public } : {}) })
      return
    }
    this.pass(item, p)
  }
  private pass(item: Item, p: Packet) {
    if (p.ttl <= 1) { this.note('drop', item.id, `The time to live has reached 0, so ${item.id} drops the packet. Without this limit, packets could circle for ever.`, { src: '', dst: '', ip: p }); return }
    this.route(item, { ...p, ttl: p.ttl - 1 })
  }
  private send(item: Item, p: Omit<Packet, 'id' | 'ttl' | 'src'> & { src?: string }) {
    const face = this.faces(item)[0]
    const src = p.src ?? (face.ip === undefined ? '' : ipText(face.ip))
    if (!src) { this.note('drop', item.id, `${item.id} has no IP address yet, so it cannot send this.`); this.outcome ??= { ok: false, text: `${item.id} has no IP address.` }; return }
    const packet: Packet = { ...p, id: this.ids++, ttl: 64, src }
    if (packet.dst === src) { this.outcome ??= { ok: true, text: `${item.id} is talking to itself. That never leaves the computer.` }; return }
    this.route(item, packet)
    return packet
  }
  private deliver(item: Item, face: Face, p: Packet) {
    const back = { dst: p.src, src: p.dst, sport: p.dport, dport: p.sport, proto: p.proto }
    const s = this.set(item)
    if (p.proto === 'ICMP') {
      if (p.text === 'echo request') { this.note('decide', item.id, `${item.id} receives the ping, and answers.`); this.send(item, { ...back, text: 'echo reply' }) }
      else { this.note('done', item.id, `The answer is back. ${p.src} can be reached.`); this.outcome ??= { ok: true, text: `${p.src} answered. The way there and the way back both work.` } }
      return
    }
    if (p.proto === 'UDP') {
      if (p.dport === 67) return this.lend(item, face, p)
      if (p.dport === 68) return this.leased(item, face, p)
      if (p.dport === 53 && p.data?.ask) {
        const names = item.kind === 'server' ? readNames(s.names) : {}
        const asked = p.data.ask.toLowerCase(), found = Object.hasOwn(names, asked) ? tidy(names[asked]) : undefined
        if (item.kind !== 'server' || !s.names.trim()) { this.note('drop', item.id, `${item.id} runs no DNS server, so nobody answers on port 53.`); return }
        this.note('decide', item.id, found ? `${item.id} looks up ${p.data.ask}, and finds ${found}.` : `${item.id} does not know the name ${p.data.ask}, and says so.`)
        this.send(item, { ...back, text: found ? `answer: ${p.data.ask} is ${found}` : `answer: no such name`, data: { answer: found ?? '', ask: p.data.ask } })
        return
      }
      if (p.data?.answer !== undefined) {
        this.note('done', item.id, p.data.answer ? `${item.id} now knows that ${p.data.ask} is ${p.data.answer}.` : `There is no address for ${p.data.ask}.`)
        const then = this.then; this.then = undefined
        if (then) then(p.data.answer || undefined)
        return
      }
      if (item.kind === 'server' && (s.log as unknown) && p.dport === 5000) { this.received++; this.note('done', item.id, `${item.id} hands “${p.text}” to its log service. It sends nothing back.`) }
      else this.note('drop', item.id, `No program on ${item.id} listens on UDP port ${p.dport}. (A real computer would usually say so with an ICMP message.)`)
      return
    }
    this.tcp(item, p)
  }
  private received = 0

  /* ---- TCP ---- */

  private say(item: Item, c: Tcp, flags: string, text: string, length = 0) {
    const p = this.send(item, { dst: c.peer, proto: 'TCP', sport: c.sport, dport: c.dport, flags, seq: c.seq, ack: flags.includes('ACK') ? c.ack : undefined, text })
    // SYN and FIN each count as one byte. Anything that counts must be confirmed, or it is sent again.
    const counts = length + (/SYN|FIN/.test(flags) ? 1 : 0)
    c.seq += counts
    if (counts) { c.last = p; c.tries = 0 }
  }
  private tcp(item: Item, p: Packet) {
    const state = this.of(item.id), s = this.set(item)
    const c = state.tcp
    if (p.flags === 'SYN') {
      if (item.kind !== 'server' || !(s.web as unknown) || p.dport !== 80) { this.note('decide', item.id, `No program on ${item.id} listens on TCP port ${p.dport}, so it refuses with RST.`); this.send(item, { dst: p.src, proto: 'TCP', sport: p.dport, dport: p.sport, flags: 'RST, ACK', seq: 0, ack: p.seq! + 1, text: 'refused' }); return }
      const open: Tcp = { peer: p.src, sport: p.dport, dport: p.sport, seq: 5000, ack: p.seq! + 1, state: 'sent', tries: 0 }
      state.tcp = open
      this.note('decide', item.id, `${item.id} listens on port 80. It confirms number ${p.seq} by answering ${open.ack}, and offers its own starting number.`)
      this.say(item, open, 'SYN, ACK', 'open, and yours is confirmed')
      return
    }
    if (!c || c.peer !== p.src || c.dport !== p.sport || c.sport !== p.dport) { this.note('drop', item.id, `${item.id} knows no such connection.`); return }
    if (p.flags!.includes('RST')) { c.state = 'closed'; c.last = undefined; this.note('done', item.id, 'The connection is refused.'); this.outcome ??= { ok: false, text: `${p.src} was reached, and refused: no program listens on port ${p.sport}.` }; return }
    if (p.seq! < c.ack && p.text) { this.note('decide', item.id, `${item.id} has this part already, so it only confirms it again.`); this.say(item, c, 'ACK', ''); return }
    if (p.ack === c.seq) c.last = undefined
    if (p.flags === 'SYN, ACK') {
      c.ack = p.seq! + 1; c.state = 'open'
      this.note('decide', item.id, `${item.id} sees its own number confirmed, and confirms ${p.seq} with ${c.ack}. From its side the connection is open.`)
      this.say(item, c, 'ACK', '')
      if (this.action?.do === 'web' && this.action.only) return
      const ask = 'GET / HTTP/1.1'
      c.state = 'asked'
      this.say(item, c, 'PSH, ACK', ask, ask.length)
      return
    }
    if (p.flags === 'ACK') {
      if (c.state === 'sent') { c.state = 'open'; this.note('done', item.id, `Both sides have confirmed each other’s number. The connection is open.`); if (this.action?.do === 'web' && this.action.only) this.outcome ??= { ok: true, text: 'Three messages, and both sides know that the other can hear them.' } }
      else if (c.state === 'closing') { c.state = 'closed'; this.note('done', item.id, 'The connection is closed on both sides.'); this.outcome ??= { ok: true, text: 'The page arrived, and the connection was closed properly.' } }
      return
    }
    if (p.flags === 'PSH, ACK') {
      c.ack = p.seq! + p.text.length
      if (item.kind === 'server') {
        const page = 'HTTP/1.1 200 OK'
        c.state = 'open'
        this.note('decide', item.id, `${item.id} received ${p.text.length} bytes, confirms them with ${c.ack}, and sends the page.`)
        this.say(item, c, 'PSH, ACK', page, page.length)
      } else {
        this.note('decide', item.id, `${item.id} has the page. It confirms with ${c.ack}, and has nothing more to ask, so it closes.`)
        c.state = 'closing'
        this.say(item, c, 'FIN, ACK', 'closing')
      }
      return
    }
    if (p.flags === 'FIN, ACK') {
      c.ack = p.seq! + 1
      if (item.kind === 'server') { this.note('decide', item.id, `${item.id} agrees, and closes its side too.`); c.state = 'closing'; this.say(item, c, 'FIN, ACK', 'closing too') }
      else { this.note('decide', item.id, `${item.id} confirms the last message.`); c.state = 'closed'; this.say(item, c, 'ACK', '') }
    }
  }

  /* ---- DHCP ---- */

  private lend(item: Item, face: Face, p: Packet) {
    const s = this.set(item)
    if (!(item.kind === 'router' || item.kind === 'gateway') || !(s.dhcp as unknown) || face.port !== (item.kind === 'router' ? 'p1' : 'lan') || face.ip === undefined) { this.note('decide', item.id, `${item.id} gives out no addresses here, so it stays silent.`); return }
    const { leases } = this.of(item.id), mac = p.data!.mac
    if (!leases.has(mac)) {
      const used = new Set([...leases.values(), ...this.board.items.flatMap((i) => this.faces(i).flatMap((f) => (f.ip === undefined ? [] : [ipText(f.ip)])))])
      // The usual range starts at 100. A smaller network starts in its middle.
      const size = broadcastOf(face.ip, face.bits) - networkOf(face.ip, face.bits)
      let next = networkOf(face.ip, face.bits) + (size > 200 ? 100 : Math.max(1, Math.floor(size / 2)))
      while (used.has(ipText(next)) && next < broadcastOf(face.ip, face.bits)) next++
      if (next >= broadcastOf(face.ip, face.bits)) { this.note('drop', item.id, `${item.id} has no free address left in this network.`); return }
      leases.set(mac, ipText(next))
    }
    const ip = leases.get(mac)!, first = p.data!.step === 'discover'
    this.note('decide', item.id, first ? `${item.id} picks a free address, ${ip}, and offers it.` : `${item.id} writes down that ${ip} now belongs to ${mac}, and confirms.`)
    const reply: Packet = { id: this.ids++, src: ipText(face.ip), dst: '255.255.255.255', ttl: 64, proto: 'UDP', sport: 67, dport: 68, text: first ? `DHCP offer: ${ip}` : `DHCP acknowledge: ${ip} is yours`, data: { step: first ? 'offer' : 'ack', mac, ip, mask: s.mask1, gateway: ipText(face.ip), dns: s.dns.trim() } }
    this.put(item.id, face.port, { src: face.mac, dst: mac, ip: reply }, describe(reply))
  }
  private ask(item: Item, step: 'discover' | 'request', ip?: string) {
    const face = this.faces(item)[0]
    const p: Packet = { id: this.ids++, src: '0.0.0.0', dst: '255.255.255.255', ttl: 64, proto: 'UDP', sport: 68, dport: 67, text: step === 'discover' ? 'DHCP discover: is there a server?' : `DHCP request: I would like ${ip}`, data: { step, mac: face.mac, ...(ip ? { ip } : {}) } }
    this.put(item.id, face.port, { src: face.mac, dst: ALL, ip: p }, describe(p))
  }
  private leased(item: Item, face: Face, p: Packet) {
    if (p.data!.mac !== face.mac) return
    if (p.data!.step === 'offer') { this.note('decide', item.id, `${item.id} accepts the offer. It asks aloud, so that any other server knows its offer is not needed.`); this.ask(item, 'request', p.data!.ip); return }
    const { ip, mask, gateway, dns } = p.data!
    this.of(item.id).lease = { ip, mask, gateway, dns }
    this.note('done', item.id, `${item.id} now uses ${ip}, with mask ${mask} and gateway ${gateway}${dns ? `, and asks ${dns} for names` : ''}.`)
    this.outcome ??= { ok: true, text: `${item.id} received ${ip} without anyone typing it in.` }
  }

  /* ---- Running ---- */

  /** Does one thing, and follows it to the end. `lose` drops that IP frame, counted from 1. */
  run(action: Action, lose?: number): NetworkReading {
    this.events = []; this.outcome = undefined; this.queue = []; this.storm = false; this.sent = 0; this.lose = lose; this.received = 0; this.then = undefined; this.action = action
    for (const s of this.state.values()) { s.waiting.clear(); s.tcp = undefined }
    const from = this.board.items.find((i) => i.id === action.from)
    if (!from || !isHost(from.kind)) { this.outcome = { ok: false, text: 'Choose a computer to start from.' }; return this.read() }
    if (action.do === 'dhcp') {
      this.of(from.id).lease = undefined
      if ((this.set(from).auto as unknown) !== true) this.outcome = { ok: false, text: `${from.id} is set to a fixed address. Switch on “Get an address by DHCP” first.` }
      else { this.note('decide', from.id, `${from.id} has no address yet. It calls out to everyone on this network.`); this.ask(from, 'discover') }
    } else {
      const go = (ip: string) => this.start(from, action, ip)
      const other = this.board.items.find((i) => i.id === action.to)
      const direct = action.do !== 'dns' && (parseIp(action.to) !== undefined ? action.to.trim() : other && (isHost(other.kind) ? this.config(other).ip : this.set(other).ip1))
      if (direct) go(direct)
      else if (action.do !== 'dns' && other) this.outcome = { ok: false, text: `${other.id} has no IP address, so nothing can be sent to it.` }
      else this.resolve(from, action.to, (ip) => { if (!ip) this.outcome ??= { ok: false, text: `No address is known for ${action.to}.` }; else if (action.do === 'dns') this.outcome ??= { ok: true, text: `${action.to} is ${ip}.` }; else go(ip) })
    }
    for (let quiet = 0; quiet < 4; quiet++) {
      while (this.queue.length && !this.storm) { const next = this.queue.shift()!; this.receive(next.to, next.port, next.frame) }
      if (this.storm || !this.idle()) break
    }
    if (this.storm) this.outcome = { ok: false, text: 'The frames never stop. Somewhere the switches form a ring, and every broadcast circles round it and multiplies. Real switches avoid this with the spanning tree protocol. Switch on spanning tree in every switch of the ring, or remove one cable.' }
    if (action.do === 'udp' && !this.outcome) { const count = action.count ?? 1; this.outcome = { ok: this.received === count, text: `${from.id} sent ${count}, and ${this.received} arrived. ${from.id} itself cannot tell: UDP gives no answer.` } }
    this.outcome ??= { ok: false, text: 'No answer came back. Follow the last step to see where it ended.' }
    return this.read()
  }
  private start(from: Item, action: Action, address: string) {
    const ip = tidy(address)
    if (action.do === 'ping') this.send(from, { dst: ip, proto: 'ICMP', sport: 1, dport: 1, text: 'echo request' })
    if (action.do === 'udp') for (let n = 1; n <= (action.count ?? 1); n++) this.send(from, { dst: ip, proto: 'UDP', sport: 50000, dport: action.port ?? 5000, text: `message ${n}` })
    if (action.do === 'web') {
      const c: Tcp = { peer: ip, sport: 50000, dport: action.port ?? 80, seq: 1000, ack: 0, state: 'sent', tries: 0 }
      this.of(from.id).tcp = c
      this.say(from, c, 'SYN', 'may I connect?')
    }
  }
  private resolve(from: Item, name: string, then: (ip: string | undefined) => void) {
    const { dns } = this.config(from)
    if (!dns) { this.outcome = { ok: false, text: `${from.id} has no DNS server, so it cannot turn “${name}” into an address.` }; return }
    this.then = then
    this.note('decide', from.id, `“${name}” is a name, and packets need an address. ${from.id} asks its DNS server, ${dns}.`)
    this.send(from, { dst: dns, proto: 'UDP', sport: 50001, dport: 53, text: `question: where is ${name}?`, data: { ask: name } })
  }
  /** Nothing moves any more. Someone may still be waiting for an answer that never came. */
  private idle(): boolean {
    let again = false
    for (const item of this.board.items) {
      const state = this.of(item.id)
      for (const [ip, packets] of state.waiting) { this.note('drop', item.id, `Nobody answered for ${ip}, so ${item.id} gives up on ${packets.length === 1 ? 'the packet' : `${packets.length} packets`}.`); this.outcome ??= { ok: false, text: `Nobody on the network of ${item.id} has the address ${ip}.` } }
      state.waiting.clear()
      const c = state.tcp
      if (c?.last && c.state !== 'closed') {
        if (c.tries++ > 1) { this.note('drop', item.id, `${item.id} has tried several times, and gives up.`); this.outcome ??= { ok: false, text: `${item.id} sent the same message several times, and never heard back.` }; c.state = 'closed'; continue }
        this.note('decide', item.id, `No confirmation arrived in time, so ${item.id} sends the same message again.`)
        this.route(item, { ...c.last, id: this.ids++ })
        again = true
      }
    }
    return again
  }

  read(): NetworkReading {
    const problems: Problem[] = []
    const owners = new Map<string, string>()
    const tables: NetworkReading['tables'] = {}
    for (const item of this.board.items) {
      const s = this.of(item.id), faces = this.faces(item)
      for (const f of faces) {
        if (f.ip === undefined) continue
        const ip = ipText(f.ip), other = owners.get(ip)
        if (other) problems.push({ level: 'error', at: item.id, text: `${other} and ${item.id} both use ${ip}. Every address may exist only once.` })
        owners.set(ip, item.id)
        if (f.bits < 31 && (networkOf(f.ip, f.bits) === f.ip || broadcastOf(f.ip, f.bits) === f.ip)) problems.push({ level: 'warn', at: item.id, text: `${ip} on ${item.id} is the ${networkOf(f.ip, f.bits) === f.ip ? 'name of the whole network' : 'broadcast address'}, not an address for a device.` })
      }
      for (const prop of networkKinds[item.kind].props) if (prop.type === 'text' && prop.check) { const wrong = prop.check(String(this.set(item)[prop.key])); if (wrong) problems.push({ level: 'warn', at: item.id, text: `${item.id}, ${prop.name.toLowerCase()}: ${wrong}` }) }
      const c = isHost(item.kind) ? this.config(item) : undefined
      tables[item.id] = {
        mac: faces[0]?.mac, address: c ? c.ip || undefined : faces.filter((f) => f.ip !== undefined).map((f) => ipText(f.ip!)).join(', ') || undefined,
        arp: faces.length ? [...s.arp] : undefined,
        macs: item.kind === 'switch' || item.kind === 'ap' ? [...s.macs].map(([key, port]) => [key.split(' ')[1], portName(port)]) : undefined,
        ports: Object.entries(this.roles).filter(([key]) => itemOf(key) === item.id).map(([key, role]) => [portName(pinOf(key)), role === 'root' ? 'root port, the way to the root' : role === 'closed' ? 'closed' : 'open']),
        nat: item.kind === 'gateway' ? s.nat.map((n) => [`${n.ip}:${n.port}`, `${this.set(item).ip2}:${n.public}`]) : undefined,
        leases: item.kind === 'gateway' || item.kind === 'router' ? [...s.leases] : undefined,
      }
    }
    return { events: this.events, outcome: this.outcome, action: this.action, tables, problems }
  }
}

const describe = (p: Packet) => (p.proto === 'TCP' ? `TCP ${p.flags}${p.text ? `: ${p.text}` : ''}${/[.?!]$/.test(p.text) ? '' : '.'}` : p.proto === 'ICMP' ? `Ping, ${p.text}.` : `${p.text[0].toUpperCase()}${p.text.slice(1)}${/[.?!]$/.test(p.text) ? '' : '.'}`)
