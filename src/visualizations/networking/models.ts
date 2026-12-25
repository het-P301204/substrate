import type { Board, Settings } from '@/labs/engine/types'
import { inRange, ipText, maskOf, networkOf, broadcastOf, parseIp, parseRange, sameNetwork } from '@/labs/networking/address'
import { Network, type Action, type Event, type Frame as Wrapped } from '@/labs/networking/network'
import { tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import type { DataFlow, Frame, Tone } from '../types'

/* ---- Real runs of the network simulator from the lab ---- */

const board = (items: Record<string, [kind: string, set?: Settings]>, ...wires: string[]): Board => ({ items: Object.entries(items).map(([id, [kind, set]]) => ({ id, kind, x: 0, y: 0, ...(set ? { set } : {}) })), wires: wires.map((w) => w.split(' ') as [string, string]) })
export const lanBoard = board({ PC1: ['pc', { ip: '192.168.1.10' }], PC2: ['pc', { ip: '192.168.1.20' }], PC3: ['pc', { ip: '192.168.1.30' }], SW1: ['switch'] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'PC3.eth SW1.p3')
export const homeBoard = board({
  PC1: ['pc', { auto: true }], SW1: ['switch'], GW1: ['gateway', { ip1: '192.168.1.1', ip2: '203.0.113.7', up: '203.0.113.1', dns: '198.51.100.53' }], RT1: ['router', { ip1: '203.0.113.1', ip2: '198.51.100.1' }], SW2: ['switch'],
  SRV1: ['server', { ip: '198.51.100.10', gateway: '198.51.100.1' }], SRV2: ['server', { ip: '198.51.100.53', gateway: '198.51.100.1', names: 'www.example.com 198.51.100.10' }],
}, 'PC1.eth SW1.p1', 'SW1.p4 GW1.lan', 'GW1.wan RT1.p1', 'RT1.p2 SW2.p1', 'SW2.p2 SRV1.eth', 'SW2.p3 SRV2.eth')

export interface Travel extends SystemState { frame?: Wrapped; ok?: boolean }
const label = (f: Wrapped): [string, Tone] => {
  if (f.arp) return f.arp.op === 'request' ? ['who has?', 'violet'] : ['I have it', 'mint']
  const p = f.ip!
  if (p.proto === 'ICMP') return /reply/.test(p.text) ? ['reply', 'mint'] : ['ping', 'cyan']
  if (p.proto === 'TCP') return [p.data || /HTTP|GET|200/.test(p.text) ? p.text.split(' ').slice(0, 2).join(' ').slice(0, 14) : p.flags ?? 'TCP', 'cyan']
  if ([67, 68].includes(p.dport)) return [(p.text.match(/[A-Z]{4,}/) ?? ['DHCP'])[0].toLowerCase(), 'amber']
  if (p.dport === 53) return ['name?', 'violet']
  return p.sport === 53 ? ['address', 'mint'] : ['data', 'cyan']
}
/** What the devices are called in these drawings, at the beginning of a sentence. */
const called: Record<string, string> = { PC1: 'Computer 1', PC2: 'Computer 2', PC3: 'Computer 3', SW1: 'The switch', SW2: 'The switch near the servers', GW1: 'The home router', RT1: 'The router of the provider', SRV1: 'The web server', SRV2: 'The DNS server' }
const named = (text: string, alone: boolean, who?: string) => {
  const full = who && text.startsWith('It knows') ? text.replace('It', who) : text
  return full.replace(/\b[A-Z]{2,3}\d\b/g, (id, at: number) => { const name = alone && id === 'PC1' ? 'The computer' : called[id]; return !name ? id : at === 0 || /[.?!] $/.test(full.slice(0, at)) ? name : name[0].toLowerCase() + name.slice(1) })
}
/** Every journey over a cable becomes one moment, with the decisions that led to it. Frames that leave a switch at the same time travel together. */
export function follow(on: Board, actions: Action[], shown: number, until?: RegExp): Frame<Travel>[] {
  const net = new Network(on), alone = !on.items.some((i) => i.id === 'PC2')
  let events: Event[] = [], ok: boolean | undefined, end = ''
  actions.forEach((a, n) => { const r = net.run(a); if (n >= actions.length - shown) { events = [...events, ...r.events]; ok = r.outcome?.ok; end = r.outcome?.text ?? '' } })
  const stop = until ? events.findIndex((e) => until.test(e.text)) : -1
  if (stop >= 0) { end = events[stop].text; events = events.slice(0, stop) }
  const frames: Frame<Travel>[] = []
  let why: string[] = []
  for (let i = 0; i < events.length; i++) {
    const e = events[i], together = [e]
    if (e.kind === 'decide' || e.kind === 'done') { why.push(e.text); continue }
    while (events[i + 1]?.kind === 'travel' && events[i + 1].from === e.from && events[i + 1].at !== e.at) together.push(events[++i])
    const flows = together.flatMap((x): DataFlow[] => { if (!x.from || !x.frame) return []; const [text, tone] = label(x.frame); return [{ from: x.from, to: x.at, label: text, tone, lost: x.kind === 'drop' }] })
    // The last two reasons are the ones that matter for this frame.
    frames.push({ text: named(why.length ? why.slice(-2).join(' ') : e.text, alone, e.from), lit: [...new Set(together.flatMap((x) => [x.at, ...(x.from ? [x.from] : [])]))], state: { flows, values: {}, off: [], run: frames.length, frame: e.frame } })
    why = []
  }
  frames.push({ text: named(end, alone), lit: [], state: { flows: [], values: {}, off: [], run: frames.length, ok } })
  return frames
}
export type Service = 'dhcp' | 'dns' | 'web'
export const homeRun = (what: Service) => what === 'dhcp' ? follow(homeBoard, [{ do: 'dhcp', from: 'PC1' }], 1) : what === 'dns' ? follow(homeBoard, [{ do: 'dhcp', from: 'PC1' }, { do: 'dns', from: 'PC1', to: 'www.example.com' }], 1) : follow(homeBoard, [{ do: 'dhcp', from: 'PC1' }, { do: 'ping', from: 'PC1', to: '198.51.100.10' }, { do: 'web', from: 'PC1', to: '198.51.100.10' }], 1, /has the page/)
export const lanRun = (again: boolean) => follow(lanBoard, again ? [{ do: 'ping', from: 'PC1', to: 'PC2' }, { do: 'ping', from: 'PC1', to: 'PC2' }] : [{ do: 'ping', from: 'PC1', to: 'PC2' }], 1)

/* ---- One router and its table ---- */

export const table = [
  { range: '10.0.1.0/24', out: 'port 1', next: 'direct' }, { range: '10.0.2.0/24', out: 'port 2', next: 'direct' }, { range: '10.0.0.0/16', out: 'port 2', next: '10.0.2.9' }, { range: '0.0.0.0/0', out: 'port 3', next: '203.0.113.1' },
].map((r) => ({ ...r, ...parseRange(r.range)! }))
export const targets: [string, string][] = [['10.0.2.20', '10.0.2.20, next door'], ['10.0.7.5', '10.0.7.5, another office'], ['198.51.100.10', '198.51.100.10, on the internet'], ['10.0.1.77', '10.0.1.77, back where it came from']]
export interface Forward { stage: 'arrive' | 'open' | 'ttl' | 'look' | 'choose' | 'wrap' | 'leave' | 'expired'; to: string; ttl: number; /** Rows looked at so far. */ row: number; fits: number[]; best?: number; mac?: [string, string] }
/** Every rule that fits is collected, and the most exact one wins. */
export function forward(to: string, ttl: number): Frame<Forward>[] {
  const ip = parseIp(to)!, fits = table.flatMap((r, n) => (inRange(ip, r) ? [n] : [])), best = fits.reduce((a, b) => (table[b].bits > table[a].bits ? b : a), fits[0]), base = { to, ttl, row: -1, fits: [] as number[] }
  const frames: Frame<Forward>[] = [
    { text: 'A frame arrives at port 1. It is addressed to the router’s own MAC address, so the router takes it in.', lit: ['in'], state: { ...base, stage: 'arrive', mac: ['PC', 'router, port 1'] } },
    { text: `The router throws the outer wrapping away and looks at the packet inside. It wants to go to ${to}.`, lit: ['packet'], state: { ...base, stage: 'open' } },
  ]
  if (ttl <= 1) return [...frames, { text: 'The time to live would reach 0. The router drops the packet and tells the sender. This keeps packets from circling for ever.', lit: ['packet'], state: { ...base, ttl: 0, stage: 'expired' } }]
  frames.push({ text: `The time to live goes down by one, from ${ttl} to ${ttl - 1}.`, lit: ['packet'], state: { ...base, ttl: ttl - 1, stage: 'ttl' } })
  const seen: number[] = []
  table.forEach((r, n) => { const hit = inRange(ip, r); if (hit) seen.push(n); frames.push({ text: `${r.range}: ${r.bits === 0 ? 'this row fits every address. It is the default route.' : hit ? `the first ${r.bits} bits are the same, so this row fits.` : `the first ${r.bits} bits differ, so this row does not fit.`}`, lit: ['table'], state: { ...base, ttl: ttl - 1, stage: 'look', row: n, fits: [...seen] } }) })
  const r = table[best]
  frames.push({ text: fits.length > 1 ? `${fits.length} rows fit. The most exact one wins: ${r.range}, with ${r.bits} matching bits.` : `Only ${r.range} fits.`, lit: ['table'], state: { ...base, ttl: ttl - 1, stage: 'choose', row: best, fits, best } })
  const next = r.next === 'direct' ? to : r.next
  frames.push({ text: `The packet gets a new wrapping for the next stretch, addressed to the MAC address of ${next}. The IP addresses inside stay as they were.`, lit: ['packet', 'out'], state: { ...base, ttl: ttl - 1, stage: 'wrap', row: best, fits, best, mac: [`router, ${r.out}`, next] } })
  frames.push({ text: `It leaves through ${r.out}. The router forgets it at once: it keeps no memory of single packets.`, lit: ['out'], state: { ...base, ttl: ttl - 1, stage: 'leave', row: best, fits, best, mac: [`router, ${r.out}`, next] } })
  return frames
}

/* ---- TCP and UDP ---- */

export type Loss = 'none' | 'syn' | 'synack' | 'ack'
export interface Message { from: 'client' | 'server'; name: string; detail: string; lost?: boolean; at: number; tone: Tone }
export interface Ladder { messages: Message[]; client: string; server: string; done: boolean }
export const CLIENT_START = 1000
export const SERVER_START = 5000
/** Three messages open a connection. A lost one is sent again after a second. */
export function handshake(proto: 'tcp' | 'udp', loss: Loss): Frame<Ladder>[] {
  const frames: Frame<Ladder>[] = [], messages: Message[] = []
  let client = 'closed', server = 'listening', at = 0
  const snap = (text: string, lit: string[], done = false) => frames.push({ text, lit, state: { messages: [...messages], client, server, done } })
  const send = (from: Message['from'], name: string, detail: string, tone: Tone, lost = false) => { messages.push({ from, name, detail, lost, at: at++, tone }) }
  if (proto === 'udp') {
    client = 'ready'; server = 'ready'
    snap('UDP has no opening. The client may send at any moment.', ['client', 'server'])
    send('client', 'data 1', 'nothing agreed before', 'cyan'); snap('The first message carries data at once. That saves a whole round trip.', ['messages'])
    send('client', 'data 2', loss === 'none' ? 'no reply is due' : 'lost on the way', 'cyan', loss !== 'none'); snap(loss === 'none' ? 'The second one follows. Nobody confirms anything.' : 'The second one is lost. The client does not find out, and does not send it again.', ['messages'])
    send('client', 'data 3', 'no order is promised', 'cyan'); snap('The third one follows. If a program needs to know what arrived, it has to take care of that itself.', ['messages'], true)
    return frames
  }
  const syn = `seq ${CLIENT_START}`, both = `seq ${SERVER_START}, ack ${CLIENT_START + 1}`, ack = `ack ${SERVER_START + 1}`
  snap('The server listens on a port. The client wants to talk to it.', ['client', 'server'])
  if (loss === 'syn') { send('client', 'SYN', syn, 'violet', true); client = 'SYN sent'; snap('The client sends SYN, and it gets lost.', ['messages', 'client']); at++; snap('No answer. After about a second the client assumes that it was lost.', ['client']) }
  send('client', 'SYN', syn, 'violet'); client = 'SYN sent'; snap(`SYN: “I would like to talk. My numbering starts at ${CLIENT_START}.”`, ['messages', 'client'])
  if (loss === 'synack') { send('server', 'SYN-ACK', both, 'mint', true); server = 'SYN received'; snap('The server answers, and the answer gets lost.', ['messages', 'server']); at++; snap('Neither side has what it needs. After about a second the message is sent again.', ['server', 'client']) }
  send('server', 'SYN-ACK', both, 'mint'); server = 'SYN received'; client = 'connected'; snap(`SYN-ACK: “I have ${CLIENT_START}, and expect ${CLIENT_START + 1} next. My numbering starts at ${SERVER_START}.” The client now knows that both directions work.`, ['messages', 'server'])
  if (loss === 'ack') { send('client', 'ACK', ack, 'cyan', true); snap('The client confirms, and considers the connection open. But this message gets lost.', ['messages', 'client']); at++; snap('The server does not know that yet. It could repeat its SYN-ACK, but the first data usually arrives sooner.', ['server']) }
  else { send('client', 'ACK', ack, 'cyan'); server = 'connected'; snap(`ACK: “I expect ${SERVER_START + 1} next.” Now the server knows it too. The connection is open.`, ['messages', 'client', 'server']) }
  send('client', 'data', `seq ${CLIENT_START + 1}, ${ack}`, 'cyan'); server = 'connected'
  snap(loss === 'ack' ? `The first data also carries “ack ${SERVER_START + 1}”. That is enough: the server counts the connection as open.` : 'Now data can flow. Each byte has a number, so gaps are noticed and order can be restored.', ['messages'], true)
  return frames
}

/* ---- A page from the internet ---- */

export interface Trip { cached: boolean; open: boolean; dhcp?: boolean }
/** From a tap to a page. A cached name or an open connection leaves whole parts out. */
export function journey({ cached, open }: Trip): Frame<SystemState>[] {
  const out = (a: string, tone: string) => [[`${tone}phone>ap: ${a}`], [`${tone}ap>router: ${a}`], [`${tone}router>isp: ${a}`]], moments: Moment[] = [{ text: 'You tap a link. The phone knows a name, www.example.com, and needs an address to send anything.', at: ['phone'], values: { phone: 'name known' } }]
  const skip = open ? 'A connection to this server is still open from before, so neither the name nor a new connection is needed.' : ''
  if (open) moments.push({ text: skip, at: ['phone', 'server'], values: { phone: 'connected' } })
  else {
    if (cached) moments.push({ text: 'The phone looked this name up a moment ago and still remembers the address. No question needs to go out.', at: ['phone'], values: { phone: 'address known' } })
    else {
      const [a, b, c] = out('name?', 'violet ')
      moments.push({ text: 'The question “which address has www.example.com?” goes through the air to the access point.', flows: a }, { text: 'The access point passes it on to the router. In many homes both are in the same box.', flows: b }, { text: 'The router replaces the private address of the phone with its own public one, and sends the packet to the provider.', flows: c }, { text: 'The provider forwards it to a DNS server.', flows: ['violet isp>dns: name?'] }, { text: 'The DNS server knows the answer, or asks other servers for it. The address travels back.', flows: ['mint dns>isp: address'], values: { dns: '198.51.100.10' } }, { text: 'Back through provider, router and access point. Now the phone knows where to go.', flows: ['mint isp>router: address', 'mint router>ap: address', 'mint ap>phone: address'], values: { phone: 'address known' } })
    }
    moments.push({ text: 'The phone opens a connection: SYN goes out to the server itself. DNS has done its part, and is not on this way.', flows: ['phone>ap: SYN', 'ap>router: SYN', 'router>isp: SYN', 'isp>core: SYN', 'core>server: SYN'] }, { text: 'The server answers. Then both agree on keys, so that nobody on the way can read what follows.', flows: ['mint server>core: keys', 'mint core>isp: keys', 'mint isp>router: keys', 'mint router>ap: keys', 'mint ap>phone: keys'], values: { phone: 'connected', server: 'connected' } })
  }
  const [a, b, c] = out('GET', '')
  moments.push({ text: 'The phone asks for the page. Everything but the addresses is encrypted.', flows: a, values: { phone: 'waiting' } }, { text: 'Access point and router pass it on. They see where it goes, not what it says.', flows: b }, { text: 'Out to the provider.', flows: c }, { text: 'Router after router hands it on. Each one knows only the next step.', flows: ['isp>core: GET'] }, { text: 'It arrives. The server reads the request and puts the page together.', flows: ['core>server: GET'], values: { server: 'working' } }, { text: 'The page comes back in many packets. They may even take different ways.', flows: ['mint server>core: page', 'mint core>isp: page'], values: { server: 'done' } }, { text: 'The router remembers which device asked, and sends the packets to the phone.', flows: ['mint isp>router: page', 'mint router>ap: page', 'mint ap>phone: page'], values: { phone: 'page' } })
  return tell(moments)
}

/* ---- Firewall ---- */

export interface Guard { stage: 'come' | 'known' | 'rules' | 'pass' | 'stop'; rule: number; from: string; to: string; port: number; known: string[]; way: 'in' | 'out' }
export type Case = 'out' | 'answer' | 'uninvited' | 'web'
const cases: Record<Case, { from: string; to: string; port: number; way: 'in' | 'out'; what: string }> = {
  out: { from: 'your computer', to: 'a website', port: 443, way: 'out', what: 'You open a website. The packet wants to leave.' }, answer: { from: 'the website', to: 'your computer', port: 443, way: 'in', what: 'The website answers. A packet from outside wants to come in.' },
  uninvited: { from: 'a stranger', to: 'your computer', port: 23, way: 'in', what: 'A stranger on the internet tries port 23. Such knocking happens all day long.' }, web: { from: 'a visitor', to: 'your web server', port: 443, way: 'in', what: 'A visitor wants to see the website that you run at home.' },
}
export function guard(which: Case, openWeb: boolean): Frame<Guard>[] {
  const c = cases[which], known = which === 'answer' ? ['your computer ↔ the website'] : [], rules = [c.way === 'out', openWeb && c.way === 'in' && c.port === 443 && which === 'web', true]
  const at = (text: string, stage: Guard['stage'], lit: string[], rule = -1, list = known): Frame<Guard> => ({ text, lit, state: { stage, rule, known: list, ...c } })
  const frames = [at(c.what, 'come', [c.way === 'in' ? 'outside' : 'inside', 'packet'])]
  frames.push(at(which === 'answer' ? 'The firewall first looks at its list of conversations. This one was started from inside, so it is let through without looking at any rule.' : 'The firewall first looks at its list of conversations. This packet does not belong to any of them.', 'known', ['memory']))
  if (which === 'answer') return [...frames, at('The answer passes. You never had to open anything for it.', 'pass', ['inside', 'packet'])]
  const first = rules.indexOf(true), what = ['Rule 1: allow everything that goes out.', 'Rule 2: allow port 443 to the web server.', 'Rule 3: block everything else.']
  for (let n = 0; n <= first; n++) if (n !== 1 || openWeb) frames.push(at(`${what[n]} ${n === first ? 'It fits.' : 'It does not fit, so on to the next.'}`, 'rules', ['rules'], n))
  if (first === 2) return [...frames, at('The packet is dropped. The sender gets no reply, and learns nothing.', 'stop', ['packet'], 2)]
  return [...frames, at(`The packet passes, and the firewall notes the conversation, so that the answers can come ${c.way === 'out' ? 'in' : 'out'} too.`, 'pass', ['packet', 'memory'], first, [`${c.to} ↔ ${c.from}`])]
}

/* ---- Addresses ---- */

export function addressing(last: number, other: number, bits: number) {
  const ip = parseIp(`192.168.1.${last}`)!, second = parseIp(`192.168.1.${other}`)!, network = networkOf(ip, bits), broadcast = broadcastOf(ip, bits)
  return { ip, second, bits, network, broadcast, mask: maskOf(bits), hosts: Math.max(0, 2 ** (32 - bits) - 2), same: sameNetwork(ip, second, bits), text: { ip: ipText(ip), second: ipText(second), network: ipText(network), broadcast: ipText(broadcast), mask: ipText(maskOf(bits)) } }
}
export type Addressing = ReturnType<typeof addressing>
