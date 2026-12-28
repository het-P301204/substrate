import { describe, expect, it } from 'vitest'
import type { Board, Settings } from '../engine/types'
import { broadcastOf, ipText, maskBits, networkOf, parseIp, readRoutes, readRules } from './address'
import { Network, type Action } from './network'

const board = (items: Record<string, [kind: string, set?: Settings]>, ...wires: string[]): Board => ({ items: Object.entries(items).map(([id, [kind, set]]) => ({ id, kind, x: 0, y: 0, set })), wires: wires.map((w) => w.split(' ') as [string, string]) })
const pc = (ip: string, more: Settings = {}): [string, Settings] => ['pc', { ip, ...more }]
const lan = (set: Settings = {}) => board({ PC1: pc('192.168.1.10'), PC2: pc('192.168.1.20'), PC3: pc('192.168.1.30'), SW1: ['switch', set] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'PC3.eth SW1.p3')
const routed = (set: Settings = {}) => board({ PC1: pc('10.0.1.10', { gateway: '10.0.1.1' }), SRV1: ['server', { ip: '10.0.2.10', gateway: '10.0.2.1' }], RT1: ['router', { ip1: '10.0.1.1', ip2: '10.0.2.1', ...set }] }, 'PC1.eth RT1.p1', 'RT1.p2 SRV1.eth')
/** Home network, gateway, and two servers on the internet. */
const home = (extra: Record<string, [string, Settings?]> = {}, ...wires: string[]) => board({
  PC1: ['pc', { auto: true }], LAP1: ['laptop', { auto: true }], SW1: ['switch'], GW1: ['gateway', { ip1: '192.168.1.1', ip2: '203.0.113.7', up: '203.0.113.1', dns: '198.51.100.53' }], RT1: ['router', { ip1: '203.0.113.1', ip2: '198.51.100.1' }], SW2: ['switch'],
  SRV1: ['server', { ip: '198.51.100.10', gateway: '198.51.100.1' }], SRV2: ['server', { ip: '198.51.100.53', gateway: '198.51.100.1', names: 'www.example.com 198.51.100.10' }], ...extra,
}, 'PC1.eth SW1.p1', 'LAP1.eth SW1.p2', 'SW1.p4 GW1.lan', 'GW1.wan RT1.p1', 'RT1.p2 SW2.p1', 'SW2.p2 SRV1.eth', 'SW2.p3 SRV2.eth', ...wires)
const go = (b: Board, ...actions: Action[]) => { const n = new Network(b); let r = n.read(); for (const a of actions) r = n.run(a); return { ...r, n } }
const travels = (r: { events: { kind: string; from?: string; at: string }[] }) => r.events.filter((e) => e.kind === 'travel').map((e) => `${e.from}>${e.at}`)

describe('addresses', () => {
  it('splits networks correctly', () => {
    expect(maskBits('255.255.255.192')).toBe(26); expect(maskBits('255.0.255.0')).toBeUndefined(); expect(maskBits('0.0.0.0')).toBe(0); expect(maskBits('255.255.255.255')).toBe(32)
    const ip = parseIp('192.168.1.130')!
    expect(ipText(networkOf(ip, 26))).toBe('192.168.1.128'); expect(ipText(broadcastOf(ip, 26))).toBe('192.168.1.191')
    for (const bad of ['1.2.3', '1.2.3.256', 'a.b.c.d', '1.2.3.4.5', '']) expect(parseIp(bad)).toBeUndefined()
    expect(readRoutes('10.0.0.0/8 via 1.2.3.4\nnonsense').wrong).toContain('nonsense'); expect(readRules('allow icmp port 3').wrong).toContain('ports')
  })
})

describe('one network', () => {
  it('asks for a MAC address first, then delivers, and remembers', () => {
    const first = go(lan(), { do: 'ping', from: 'PC1', to: 'PC2' })
    expect(first.outcome!.ok).toBe(true)
    // The ARP request is flooded to both others. Everything after that takes one path.
    expect(travels(first)).toEqual(['PC1>SW1', 'SW1>PC2', 'SW1>PC3', 'PC2>SW1', 'SW1>PC1', 'PC1>SW1', 'SW1>PC2', 'PC2>SW1', 'SW1>PC1'])
    expect(first.tables.PC1.arp![0][0]).toBe('192.168.1.20'); expect(first.tables.SW1.macs).toHaveLength(2)
    expect(travels(first.n.run({ do: 'ping', from: 'PC1', to: 'PC2' }))).toEqual(['PC1>SW1', 'SW1>PC2', 'PC2>SW1', 'SW1>PC1'])
  })
  it('says why nothing arrives', () => {
    expect(go(lan(), { do: 'ping', from: 'PC1', to: '192.168.1.99' }).outcome).toMatchObject({ ok: false, text: expect.stringContaining('192.168.1.99') })
    expect(go(lan(), { do: 'ping', from: 'PC1', to: '8.8.8.8' }).outcome!.text).toContain('no default gateway')
    expect(go(board({ PC1: pc('10.0.0.1'), PC2: pc('10.0.0.2') }), { do: 'ping', from: 'PC1', to: 'PC2' }).events.some((e) => e.text.includes('Nothing is plugged'))).toBe(true)
    expect(go(board({ PC1: pc('10.0.0.1'), PC2: pc('10.0.0.1') })).problems[0].text).toContain('both use')
  })
  it('keeps VLANs apart', () => {
    expect(go(lan({ v1: 10, v2: 20, v3: 10 }), { do: 'ping', from: 'PC1', to: 'PC2' }).outcome!.ok).toBe(false)
    expect(go(lan({ v1: 10, v2: 20, v3: 10 }), { do: 'ping', from: 'PC1', to: 'PC3' }).outcome!.ok).toBe(true)
  })
  it('notices a ring of switches', () => {
    expect(go(board({ PC1: pc('10.0.0.1'), PC2: pc('10.0.0.2'), SW1: ['switch'], SW2: ['switch'] }, 'PC1.eth SW1.p1', 'PC2.eth SW2.p1', 'SW1.p2 SW2.p2', 'SW1.p3 SW2.p3'), { do: 'ping', from: 'PC1', to: 'PC2' }).outcome!.text).toContain('ring')
  })
})

describe('trunks and spanning tree', () => {
  const two = (a: Settings, z: Settings) => board({ PC1: pc('10.0.0.1'), PC2: pc('10.0.0.2'), PC3: pc('10.0.0.3'), SW1: ['switch', a], SW2: ['switch', z] }, 'PC1.eth SW1.p1', 'PC2.eth SW2.p1', 'PC3.eth SW2.p2', 'SW1.p6 SW2.p6')
  it('carries several VLANs over one cable, with a tag only there', () => {
    const r = go(two({ v1: 10, v6: 0 }, { v1: 10, v2: 20, v6: 0 }), { do: 'ping', from: 'PC1', to: 'PC2' })
    expect(r.outcome!.ok).toBe(true)
    for (const e of r.events) if (e.kind === 'travel') expect(e.frame!.vlan, `${e.from}>${e.at}`).toBe(e.from!.startsWith('SW') && e.at.startsWith('SW') ? 10 : undefined)
    expect(r.n.run({ do: 'ping', from: 'PC1', to: 'PC3' }).outcome!.ok).toBe(false)
  })
  it('drops tags where nobody expects them', () => {
    expect(go(two({ v1: 10, v6: 0 }, { v1: 10, v6: 10 }), { do: 'ping', from: 'PC1', to: 'PC2' }).events.some((e) => e.kind === 'drop' && e.text.includes('Both ends'))).toBe(true)
    expect(go(lan({ v1: 1, v2: 0 }), { do: 'ping', from: 'PC1', to: 'PC2' }).outcome!.ok).toBe(false)
  })
  const ring = (more: Record<string, Settings> = {}) => { const s = (id: string): [string, Settings] => ['switch', { stp: true, ...more[id] }]; return board({ SW1: s('SW1'), SW2: s('SW2'), SW3: s('SW3'), PC1: pc('10.0.0.1'), PC2: pc('10.0.0.2') }, 'SW1.p2 SW2.p2', 'SW2.p3 SW3.p3', 'SW3.p4 SW1.p4', 'PC1.eth SW2.p1', 'PC2.eth SW3.p1') }
  it('closes exactly one port of a ring, far from the root', () => {
    const closed = (b: Board) => Object.entries(go(b).tables).flatMap(([id, t]) => (t.ports ?? []).filter((p) => p[1] === 'closed').map((p) => `${id} ${p[0]}`))
    expect(closed(ring())).toEqual(['SW3 port 3']); expect(closed(ring({ SW3: { prio: 4096 } }))).toEqual(['SW2 port 2'])
    expect(go(ring(), { do: 'ping', from: 'PC1', to: 'PC2' }).outcome!.ok).toBe(true)
    expect(go(ring({ SW1: { stp: false }, SW2: { stp: false }, SW3: { stp: false } }), { do: 'ping', from: 'PC1', to: 'PC2' }).outcome!.text).toContain('ring')
  })
  it('closes one end of a cable that leads back into the same switch', () => {
    const r = go(board({ PC1: pc('10.0.0.1'), PC2: pc('10.0.0.2'), SW1: ['switch', { stp: true }] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'SW1.p4 SW1.p5'), { do: 'ping', from: 'PC1', to: 'PC2' })
    expect(r.outcome!.ok).toBe(true); expect(r.tables.SW1.ports).toEqual([['port 4', 'open'], ['port 5', 'closed']])
  })
  it('opens the closed port when another cable of the ring is cut, and closes one of two parallel cables', () => {
    const b = ring(); expect(go({ ...b, wires: b.wires.filter((w) => w[0] !== 'SW3.p4') }, { do: 'ping', from: 'PC1', to: 'PC2' }).outcome!.ok).toBe(true)
    const pair = go(board({ PC1: pc('10.0.0.1'), PC2: pc('10.0.0.2'), SW1: ['switch', { stp: true }], SW2: ['switch', { stp: true }] }, 'PC1.eth SW1.p1', 'PC2.eth SW2.p1', 'SW1.p2 SW2.p2', 'SW1.p3 SW2.p3'), { do: 'ping', from: 'PC1', to: 'PC2' })
    expect(pair.outcome!.ok).toBe(true); expect(pair.tables.SW2.ports!.map((p) => p[1])).toEqual(['root port, the way to the root', 'closed'])
  })
})

describe('routing', () => {
  it('changes MAC addresses at every hop, keeps IP addresses, and lowers the time to live', () => {
    const r = go(routed(), { do: 'ping', from: 'PC1', to: 'SRV1' })
    expect(r.outcome!.ok).toBe(true)
    const [a, b] = r.events.filter((e) => e.kind === 'travel' && e.frame?.ip?.text === 'echo request').map((e) => e.frame!)
    expect(a.ip!.src).toBe('10.0.1.10'); expect(b.ip!.src).toBe('10.0.1.10'); expect(a.src).not.toBe(b.src); expect(a.dst).not.toBe(b.dst); expect([a.ip!.ttl, b.ip!.ttl]).toEqual([64, 63])
  })
  it('uses the most exact route, and needs a way back', () => {
    const three = (back: string) => board({ PC1: pc('10.0.1.10', { gateway: '10.0.1.1' }), PC2: pc('10.0.3.10', { gateway: '10.0.3.1' }), RT1: ['router', { ip1: '10.0.1.1', ip2: '10.0.2.1', routes: '10.0.0.0/8 via 10.0.2.99\n10.0.3.0/24 via 10.0.2.2' }], RT2: ['router', { ip1: '10.0.2.2', ip2: '10.0.3.1', routes: back }] }, 'PC1.eth RT1.p1', 'RT1.p2 RT2.p1', 'RT2.p2 PC2.eth')
    expect(go(three('10.0.1.0/24 via 10.0.2.1'), { do: 'ping', from: 'PC1', to: 'PC2' }).outcome!.ok).toBe(true)
    const oneWay = go(three(''), { do: 'ping', from: 'PC1', to: 'PC2' })
    expect(oneWay.outcome!.ok).toBe(false); expect(oneWay.events.some((e) => e.kind === 'drop' && e.at === 'RT2')).toBe(true)
  })
  it('stops packets that circle', () => {
    const r = go(board({ PC1: pc('10.0.1.10', { gateway: '10.0.1.1' }), RT1: ['router', { ip1: '10.0.1.1', ip2: '10.0.2.1', routes: '0.0.0.0/0 via 10.0.2.2' }], RT2: ['router', { ip1: '10.0.2.2', routes: '0.0.0.0/0 via 10.0.2.1' }] }, 'PC1.eth RT1.p1', 'RT1.p2 RT2.p1'), { do: 'ping', from: 'PC1', to: '9.9.9.9' })
    expect(r.events.some((e) => e.text.includes('time to live'))).toBe(true)
  })
})

describe('TCP and UDP', () => {
  it('opens a connection with three messages, whose numbers fit', () => {
    const r = go(routed(), { do: 'web', from: 'PC1', to: 'SRV1', only: 'handshake' })
    const sent = r.events.filter((e) => e.kind === 'travel' && e.at === 'RT1' && e.frame?.ip).map((e) => { const p = e.frame!.ip!; return [p.flags, p.seq, p.ack] })
    expect(sent).toEqual([['SYN', 1000, undefined], ['SYN, ACK', 5000, 1001], ['ACK', 1001, 5001]]); expect(r.outcome!.ok).toBe(true)
  })
  it('fetches a page and closes, also when any single message is lost', () => {
    const clean = go(routed(), { do: 'web', from: 'PC1', to: 'SRV1' })
    expect(clean.outcome!.ok).toBe(true)
    for (let lose = 1; lose <= 14; lose++) expect(new Network(routed()).run({ do: 'web', from: 'PC1', to: 'SRV1' }, lose).outcome, `loses frame ${lose}`).toMatchObject({ ok: true })
  })
  it('refuses a closed port, and gives up on a silent one', () => {
    expect(go(routed(), { do: 'web', from: 'PC1', to: 'SRV1', port: 22 }).outcome!.text).toContain('refused')
    const walled = board({ PC1: pc('10.0.0.1'), SRV1: ['server', { ip: '10.0.0.2' }], FW1: ['firewall', { rules: 'allow icmp' }] }, 'PC1.eth FW1.in', 'FW1.out SRV1.eth')
    expect(go(walled, { do: 'web', from: 'PC1', to: 'SRV1' }).outcome!.text).toContain('never heard back')
  })
  it('UDP loses a message without noticing', () => {
    expect(go(routed(), { do: 'udp', from: 'PC1', to: 'SRV1', count: 3 }).outcome!.text).toContain('3 arrived')
    expect(new Network(routed()).run({ do: 'udp', from: 'PC1', to: 'SRV1', count: 3 }, 2).outcome!.text).toContain('2 arrived')
  })
})

describe('services', () => {
  it('DHCP gives every computer its own address, and the same one again', () => {
    const r = go(home(), { do: 'dhcp', from: 'PC1' })
    expect(r.outcome!.text).toContain('192.168.1.100')
    expect(r.events.filter((e) => e.kind === 'travel' && e.at === 'GW1' || e.from === 'GW1').map((e) => e.frame!.ip!.data!.step)).toEqual(['discover', 'offer', 'request', 'ack'])
    expect(r.n.run({ do: 'dhcp', from: 'LAP1' }).outcome!.text).toContain('192.168.1.101'); expect(r.n.run({ do: 'dhcp', from: 'PC1' }).outcome!.text).toContain('192.168.1.100')
  })
  it('DNS and NAT work together to open a page by name', () => {
    const r = go(home(), { do: 'dhcp', from: 'PC1' }, { do: 'web', from: 'PC1', to: 'www.example.com' })
    expect(r.outcome).toMatchObject({ ok: true })
    const outside = r.events.filter((e) => e.kind === 'travel' && e.from === 'GW1' && e.at === 'RT1' && e.frame?.ip).map((e) => e.frame!.ip!.src)
    expect(new Set(outside)).toEqual(new Set(['203.0.113.7'])); expect(r.tables.GW1.nat!.length).toBeGreaterThanOrEqual(2)
    expect(go(home(), { do: 'dhcp', from: 'PC1' }, { do: 'dns', from: 'PC1', to: 'nowhere.test' }).outcome!.ok).toBe(false)
  })
  it('NAT keeps two computers apart that use the same port, and lets nobody in uninvited', () => {
    const r = go(home(), { do: 'dhcp', from: 'PC1' }, { do: 'dhcp', from: 'LAP1' }, { do: 'web', from: 'PC1', to: 'SRV1' }, { do: 'web', from: 'LAP1', to: 'SRV1' })
    expect(r.outcome!.ok).toBe(true); expect(new Set(r.tables.GW1.nat!.map((n) => n[1])).size).toBe(2)
    const inward = r.n.run({ do: 'web', from: 'SRV1', to: '203.0.113.7' })
    expect(inward.outcome!.ok).toBe(false); expect(inward.events.some((e) => e.kind === 'drop' && e.at === 'GW1')).toBe(true)
    expect(r.n.run({ do: 'ping', from: 'PC1', to: 'SRV1' }).outcome!.ok).toBe(true)
  })
  it('a firewall applies the first fitting rule, and remembers conversations', () => {
    const walled = (rules: string) => board({ PC1: pc('10.0.0.1'), PC2: pc('10.0.0.9'), SW1: ['switch'], SRV1: ['server', { ip: '10.0.0.2' }], FW1: ['firewall', { rules }] }, 'PC1.eth SW1.p1', 'PC2.eth SW1.p2', 'SW1.p4 FW1.in', 'FW1.out SRV1.eth')
    const web: Action = { do: 'web', from: 'PC1', to: 'SRV1' }, ping: Action = { do: 'ping', from: 'PC1', to: 'SRV1' }
    expect(go(walled('allow tcp port 80'), web).outcome!.ok).toBe(true); expect(go(walled('allow tcp port 80'), ping).outcome!.ok).toBe(false)
    expect(go(walled('deny tcp port 80\nallow any'), web).outcome!.ok).toBe(false); expect(go(walled('allow any\ndeny tcp port 80'), web).outcome!.ok).toBe(true)
    expect(go(walled('allow icmp from 10.0.0.9'), ping).outcome!.ok).toBe(false); expect(go(walled('allow icmp from 10.0.0.9'), { ...ping, from: 'PC2' }).outcome!.ok).toBe(true)
    // An answer may come back, but the server cannot start a conversation of its own.
    expect(go(walled('allow icmp from 10.0.0.1'), { do: 'ping', from: 'SRV1', to: 'PC1' }).outcome!.ok).toBe(false)
  })
  it('gives the same result every time', () => {
    const run = () => JSON.stringify(go(home(), { do: 'dhcp', from: 'PC1' }, { do: 'web', from: 'PC1', to: 'www.example.com' }).events)
    expect(run()).toBe(run())
  })
})
