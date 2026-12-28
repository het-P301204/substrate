import { eui64, long6, parse6, prefix6, short6, special6 } from '@/lib/ip'
import type { Prop, Settings } from '../engine/types'
import { announce, type BgpSetup } from './bgp'
import { deliver, line, type LineSetup, type SendSetup } from './line'
import { balance, fabric, vpn, type BalanceSetup, type FabricSetup, type VpnSetup } from './services'
import { http, tls, type HttpSetup, type TlsSetup } from './web'
import { cover, layouts, type Band, type Layout } from './wifi'

const number = (key: string, name: string, unit: string, value: number, min: number, max: number, step?: number, log?: boolean): Prop => ({ key, name, type: 'number', unit, value, min, max, step, log })
const choice = (key: string, name: string, value: string, options: [string, string][]): Prop => ({ key, name, type: 'choice', value, options })
const toggle = (key: string, name: string, value: boolean): Prop => ({ key, name, type: 'toggle', value })
const text = (key: string, name: string, value: string, hint: string, check?: (t: string) => string | undefined): Prop => ({ key, name, type: 'text', value, hint, check })
export type Metrics = Record<string, number | string | boolean>
export interface Scene { id: string; name: string; props: Prop[]; /** What is calculated, and what is left out. */ formula: string; read: (v: Settings) => Metrics }

export const httpOf = (v: Settings) => http(v as unknown as HttpSetup)
export const tlsOf = (v: Settings) => tls(v as unknown as TlsSetup)
export const sendOf = (v: Settings) => deliver(v as unknown as SendSetup)
export const lineOf = (v: Settings) => line(v as unknown as LineSetup)
export const vpnOf = (v: Settings) => vpn(v as unknown as VpnSetup)
export const balanceOf = (v: Settings) => balance(v as unknown as BalanceSetup)
export const bgpOf = (v: Settings) => announce(v as unknown as BgpSetup)
export const fabricOf = (v: Settings) => { const f = v as unknown as FabricSetup; return fabric({ ...f, deadSpines: Math.min(f.deadSpines, f.spines) }) }
/** 2.4 GHz has no room for channels wider than 40 MHz. */
export const wifiOf = (v: Settings) => {
  const band = v.band as Band, aps = layouts[v.layout as Layout], width = Math.min(Number(v.width), band === '2.4' ? 40 : 160), c = cover({ aps, band, width, dbm: v.dbm as number, same: v.same as boolean })
  // An access point that passes everything on by the same radio says every word twice.
  const half = (v.mesh as boolean) && aps.length > 1, rooms = c.rooms.map((r) => ({ ...r, mbit: half && r.ap !== 0 ? r.mbit / 2 : r.mbit }))
  return { ...c, aps, width, rooms, slowest: Math.min(...rooms.map((r) => r.mbit)), isolated: v.guests === 'own' }
}
export const prefixes: Record<string, string> = { home: '2001:db8:a:1::', office: '2001:db8:a:2::', private: 'fd12:3456:789a:1::' }
/** One steady end for each network. */
const steady: Record<string, number[]> = { home: [0x3c5f, 0x91a2, 0x7de4, 0x08b6], office: [0x5b07, 0xe41d, 0x26fa, 0xc913], private: [0x9ad2, 0x1f68, 0xb035, 0x74ce] }
export function v6Of(v: Settings) {
  const prefix = parse6(prefixes[v.prefix as string])!, made = eui64(String(v.mac)), how = v.how as string
  // Random numbers would be different every time. These are fixed, so that you can compare.
  const end = how === 'mac' ? made : how === 'stable' ? steady[v.prefix as string] : [0xa41c, 0x6e07, 0xd35b, 0x92f8]
  const tail = how === 'mac' ? made : [0x7a11, 0x02c4, 0xe95d, 0x4b30], link = tail && [0xfe80, 0, 0, 0, ...tail]
  const full = v.router && end ? [...prefix.slice(0, 4), ...end] : undefined
  const task = parse6(tasks[v.task as string])!, typed = String(v.typed).trim(), read = parse6(typed)
  const same = !!read && long6(read) === long6(task), best = typed === short6(task)
  return { prefix, link, full, task, typed, read, same, best, reveals: how === 'mac', kind: full && special6(full)!.name, network: full && short6(prefix6(full, 64)) }
}
export const tasks: Record<string, string> = { one: '2001:0db8:0000:0000:0000:0000:0000:0010', two: '2001:0db8:0000:0000:0008:0000:0000:417a', three: 'fe80:0000:0000:0000:0200:5eff:fe00:5301' }

export const scenes: Scene[] = [
  { id: 'http', name: 'HTTP requests', formula: 'The server is a function with five pages. Headers and status codes follow the standard. 2,000 bytes stand for the pictures of a page, and real browsers send many more headers.',
    props: [choice('method', 'Method', 'GET', [['GET', 'GET'], ['HEAD', 'HEAD'], ['POST', 'POST'], ['DELETE', 'DELETE']]), choice('path', 'Path', '/', [['/', '/'], ['/news', '/news'], ['/old-news', '/old-news'], ['/comments', '/comments'], ['/account', '/account'], ['/nothing', '/nothing']]), choice('visit', 'When you ask', 'first', [['first', 'For the first time'], ['soon', 'Again, 10 seconds later'], ['later', 'Again, 5 minutes later'], ['changed', 'Later, and the page has changed']]), toggle('signedIn', 'Signed in, with a cookie', false), toggle('broken', 'The program behind the server is down', false)],
    read: (v) => { const r = httpOf(v); return { status: r.status, from: r.from, bytes: r.bytes, method: v.method, path: v.path, visit: v.visit, signedIn: v.signedIn } } },
  { id: 'tls', name: 'A TLS handshake', formula: 'The secret is a real Diffie-Hellman calculation with the prime 467, which is ridiculously small. Real ones have at least 2,048 bits, or use elliptic curves. Names, authorities and dates are invented, and no real key is used.',
    props: [choice('cert', 'The certificate', 'good', [['good', 'In order'], ['expired', 'Expired'], ['name', 'For another name'], ['unknown', 'From an unknown authority'], ['gap', 'Intermediate is missing']]), number('a', 'The browser’s secret number', '', 6, 2, 60, 1), number('b', 'The server’s secret number', '', 15, 2, 60, 1), choice('version', 'Version', '1.3', [['1.3', 'TLS 1.3'], ['1.2', 'TLS 1.2']])],
    read: (v) => { const r = tlsOf(v); return { ok: r.ok, failed: r.failed, secret: r.secret, trips: r.trips, cert: v.cert, a: v.a, b: v.b, version: v.version, hidden: r.messages.some((m) => m.name === 'Certificate' && m.secret) } } },
  { id: 'send', name: 'TCP or UDP', formula: 'One parcel leaves every 20 ms. TCP repeats a lost one after about one more round trip, and after a longer pause if it is lost again. A call plays each piece 150 ms after it was spoken. Both protocols meet the same losses.',
    props: [choice('proto', 'Protocol', 'tcp', [['tcp', 'TCP'], ['udp', 'UDP']]), choice('use', 'What is sent', 'file', [['file', 'A file'], ['call', 'A call']]), number('loss', 'Loss', '%', 5, 0, 30, 1), number('delay', 'Delay, one way', 'ms', 40, 5, 200, 5), number('luck', 'Luck of the day', '', 2, 1, 9, 1)],
    read: (v) => { const r = sendOf(v); return { proto: v.proto, use: v.use, loss: v.loss, delay: v.delay, luck: v.luck, fine: r.fine, late: r.late, missing: r.missing, repeats: r.repeats, worst: r.worst, good: r.good } } },
  { id: 'line', name: 'Loss, delay and a full buffer', formula: 'Light covers 200 km of fibre in a millisecond, and 4 ms are added for equipment. The limit by loss is the estimate of Mathis for classic congestion control. Newer methods, such as CUBIC and BBR, do better on long lines.',
    props: [number('km', 'Distance to the server', 'km', 50, 10, 15000, 10, true), number('mbit', 'Bandwidth', 'Mbit/s', 100, 1, 1000, 1, true), number('loss', 'Loss', '%', 0, 0, 5, 0.1), toggle('busy', 'Somebody uploads a large file', false), number('buffer', 'Buffer in the router', 'ms', 400, 0, 1000, 10), toggle('scaling', 'Large windows allowed', true), number('megabytes', 'Size of the download', 'MB', 100, 1, 1000, 1, true)],
    read: (v) => { const r = lineOf(v); return { km: v.km, mbit: v.mbit, loss: v.loss, busy: v.busy, buffer: v.buffer, scaling: v.scaling, rtt: r.rtt, queue: r.queue, rate: r.rate, limit: r.limit, file: r.file, page: r.page, call: r.call, use: r.use } } },
  { id: 'v6', name: 'IPv6 addresses', formula: 'The address from the hardware address follows the old rule, with ff:fe in the middle and one bit turned over. The “random” ones are fixed here, so that you can compare them. The check for double addresses is left out.',
    props: [toggle('router', 'A router announces a prefix', false), choice('prefix', 'Announced prefix', 'home', [['home', '2001:db8:a:1::/64'], ['office', '2001:db8:a:2::/64'], ['private', 'fd12:3456:789a:1::/64']]), choice('how', 'The device chooses the end', 'mac', [['mac', 'From its hardware address'], ['stable', 'Random, one for each network'], ['temporary', 'Random, new every day']]), text('mac', 'Hardware address', '00:00:5e:00:53:01', '00:00:5e:00:53:01', (t) => (eui64(t) ? undefined : 'Six pairs of digits, separated by colons.')), choice('task', 'An address to shorten', 'one', [['one', 'First'], ['two', 'Second'], ['three', 'Third']]), text('typed', 'Your short form', '', '2001:db8::1', (t) => (!t.trim() || parse6(t) ? undefined : 'This is not an IPv6 address.'))],
    read: (v) => { const r = v6Of(v); return { router: v.router, prefix: v.prefix, how: v.how, address: r.full ? short6(r.full) : '', link: r.link ? short6(r.link) : '', reveals: r.reveals, task: v.task, same: r.same, best: r.best, kind: r.kind ?? '' } } },
  { id: 'wifi', name: 'A Wi-Fi network', formula: 'Signal = power − loss at one metre − 28 dB for every tenfold distance − walls. Speed is estimated from signal, noise and channel width, for a device with two antennas. Furniture, people and neighbours are left out.',
    props: [choice('layout', 'Access points', 'corner', [['corner', 'One, where the line enters'], ['middle', 'One, in the middle'], ['two', 'Two'], ['three', 'Three']]), choice('band', 'Band', '5', [['2.4', '2.4 GHz'], ['5', '5 GHz'], ['6', '6 GHz']]), choice('width', 'Channel width', '80', [['20', '20 MHz'], ['40', '40 MHz'], ['80', '80 MHz'], ['160', '160 MHz']]), number('dbm', 'Transmit power', 'dBm', 20, 5, 23, 1), toggle('same', 'All on the same channel', true), toggle('mesh', 'Joined by radio, not by cable', true), choice('guests', 'Guests', 'same', [['same', 'Use the same network'], ['own', 'Have a network of their own']])],
    read: (v) => { const r = wifiOf(v); return { layout: v.layout, band: v.band, width: r.width, dbm: v.dbm, same: v.same, mesh: v.mesh, share: r.share, worst: r.worst.dbm, worstRoom: r.worst.name, slowest: r.slowest, isolated: r.isolated } } },
  { id: 'vpn', name: 'A VPN tunnel', formula: 'Who can see what follows from which layer is encrypted, and where. Traffic patterns, cookies and everything your own computer tells are left out, and they can say a lot.',
    props: [choice('tunnel', 'Tunnel', 'none', [['none', 'None'], ['full', 'For everything'], ['split', 'Only for the office']]), choice('site', 'You open', 'plain', [['web', 'A website with HTTPS'], ['plain', 'An old website without'], ['office', 'A server in the office']]), choice('names', 'Names are asked', 'outside', [['inside', 'Through the tunnel'], ['outside', 'At the café’s name server']]), toggle('broken', 'The tunnel breaks', false), toggle('guard', 'Kill switch', false)],
    read: (v) => { const r = vpnOf(v); return { tunnel: v.tunnel, site: v.site, names: v.names, broken: v.broken, guard: v.guard, inside: r.inside, reached: r.reached, leak: r.leak, blocked: r.blocked, cafe: r.views[0].content, gate: r.views[1].content, safe: r.protectedFromCafe } } },
  { id: 'balance', name: 'A load balancer', formula: 'Ten requests a second for 90 seconds. Each server works on four at once. A server is taken off the list after some failed checks in a row, and comes back after two good ones. Connections, memory and the database are left out.',
    props: [toggle('crash', 'Server B stops for 40 seconds', false), choice('rule', 'Who is next?', 'turns', [['turns', 'Take turns'], ['least', 'Fewest open requests'], ['client', 'Each visitor keeps a server']]), number('every', 'Check every', 's', 10, 1, 30, 1), number('fails', 'Give up after failed checks', '', 3, 1, 5, 1), toggle('retry', 'Try another server after an error', false), toggle('slow', 'Server C is slow', false)],
    read: (v) => { const r = balanceOf(v); return { crash: v.crash, rule: v.rule, every: v.every, fails: v.fails, retry: v.retry, slow: v.slow, errors: r.errors, repaired: r.repaired, noticed: r.noticed ?? -1, wait: r.wait, a: r.servers[0].done, b: r.servers[1].done, c: r.servers[2].done } } },
  { id: 'bgp', name: 'Announcements between networks', formula: 'Seven invented networks. Customers come before peers, peers before providers, and then the shorter path wins. Real networks have many more reasons, and thousands of neighbours.',
    props: [toggle('peering', 'Coast and Valley exchange traffic', false), toggle('leak', 'Small passes on everything it hears', false), choice('hijack', 'Small announces what is not its own', 'none', [['none', 'No'], ['same', 'The same prefix'], ['part', 'A more precise part of it']]), choice('check', 'Who checks origins (RPKI)', 'nobody', [['nobody', 'Nobody'], ['large', 'North and South'], ['all', 'Everyone']]), toggle('filter', 'North and South filter what Small may announce', false)],
    read: (v) => { const r = bgpOf(v); return { peering: v.peering, leak: v.leak, hijack: v.hijack, check: v.check, filter: v.filter, way: r.home.way.join(' '), end: r.home.end, misled: r.misled, detour: r.detour } } },
  { id: 'fabric', name: 'A data centre network', formula: 'Every leaf is joined to every spine by one cable. Oversubscription is the capacity towards the servers divided by the capacity towards the spines. Traffic is assumed to spread evenly, which real networks only approach.',
    props: [number('leaves', 'Leaf switches', '', 4, 2, 8, 1), number('spines', 'Spine switches', '', 2, 1, 6, 1), number('servers', 'Servers on each leaf', '', 40, 8, 48, 1), choice('port', 'Speed of a server', '25', [['10', '10 Gbit/s'], ['25', '25 Gbit/s'], ['100', '100 Gbit/s']]), choice('uplink', 'Speed of an uplink', '100', [['40', '40 Gbit/s'], ['100', '100 Gbit/s'], ['400', '400 Gbit/s']]), number('deadSpines', 'Spines that fail', '', 0, 0, 6, 1), toggle('deadLeaf', 'One leaf fails', false), toggle('twoLeaves', 'Each server is joined to two leaves', false)],
    read: (v) => { const r = fabricOf({ ...v, port: Number(v.port), uplink: Number(v.uplink) }); return { leaves: v.leaves, spines: v.spines, servers: v.servers, port: v.port, uplink: v.uplink, deadSpines: Math.min(Number(v.deadSpines), Number(v.spines)), deadLeaf: v.deadLeaf, twoLeaves: v.twoLeaves, ratio: Number.isFinite(r.ratio) ? r.ratio : 999, before: r.before, cables: r.cables, lost: r.lost, reach: r.reach, total: r.total } } },
]
export const getScene = (id: string) => scenes.find((x) => x.id === id) ?? scenes[0]
