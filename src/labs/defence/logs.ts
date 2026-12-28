/** Logs, recordings and clocks. Everything here happened to nobody. */
const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`
export { clock }

/* ---- A Windows security log ---- */
export interface Entry { at: number; id: 4624 | 4625 | 4634 | 4672 | 4720 | 4732 | 1102; account: string; from: string; type?: 2 | 3 | 5 | 10; host: string; text: string }
export const eventIds: Record<Entry['id'], string> = { 4624: 'A sign-in succeeded', 4625: 'A sign-in failed', 4634: 'Signed out', 4672: 'A sign-in with special rights', 4720: 'An account was created', 4732: 'Somebody was added to a local group', 1102: 'The log was cleared' }
export const signInTypes: Record<number, string> = { 2: 'at the keyboard', 3: 'over the network', 5: 'by a service', 10: 'by remote desktop' }
export const STRANGER = '10.20.5.77'
const staff = ['baker1', 'baker2', 'counter1', 'counter2', 'counter3', 'office1', 'office2', 'office3', 'manager', 'driver1', 'driver2', 'training']
export const securityLog: Entry[] = (() => {
  const list: Entry[] = [], add = (at: number, id: Entry['id'], account: string, from: string, host: string, type?: Entry['type'], text = '') => list.push({ at, id, account, from, host, type, text: text || eventIds[id] })
  for (const h of [2, 8, 14]) add(h * 60, 4624, 'svc-backup', 'this computer', 'SRV-FILES', 5)
  ;[['baker1', 'PC-BAKE1', 305], ['counter1', 'PC-SHOP1', 412], ['office1', 'PC-OFFICE1', 478], ['office2', 'PC-OFFICE2', 484], ['manager', 'PC-OFFICE4', 512], ['baker2', 'PC-BAKE1', 330], ['driver1', 'PC-YARD', 400]].forEach(([a, pc, t]) => add(Number(t), 4624, String(a), 'this computer', String(pc), 2))
  // Somebody who came back from a holiday.
  ;[417, 417.5, 418, 419].forEach((t) => add(t, 4625, 'counter2', 'this computer', 'PC-SHOP2', 2, 'A sign-in failed: wrong password')); add(421, 4624, 'counter2', 'this computer', 'PC-SHOP2', 2)
  // One try for every account, then a long pause, then the next round.
  ;[730, 765].forEach((t) => staff.forEach((a, i) => add(t + i * 1.5, 4625, a, STRANGER, 'SRV-FILES', 3, 'A sign-in failed: wrong password')))
  add(790, 4624, 'office3', STRANGER, 'SRV-FILES', 3); add(796, 4624, 'office3', STRANGER, 'SRV-FILES', 10); add(796, 4672, 'office3', STRANGER, 'SRV-FILES')
  add(799, 4720, 'support2', STRANGER, 'SRV-FILES', undefined, 'office3 created the account support2'); add(800, 4732, 'support2', STRANGER, 'SRV-FILES', undefined, 'support2 was added to Administrators'); add(812, 1102, 'office3', STRANGER, 'SRV-FILES')
  ;[['baker1', 'PC-BAKE1', 780], ['counter1', 'PC-SHOP1', 835], ['office1', 'PC-OFFICE1', 1020], ['office2', 'PC-OFFICE2', 1024], ['manager', 'PC-OFFICE4', 1090], ['counter2', 'PC-SHOP2', 1110], ['baker2', 'PC-BAKE1', 771], ['driver1', 'PC-YARD', 410]].forEach(([a, pc, t]) => add(Number(t), 4634, String(a), 'this computer', String(pc)))
  ;[525, 610, 700, 870, 930].forEach((t, i) => add(t, 4624, ['office1', 'office2', 'manager', 'office1', 'office2'][i], ['10.20.1.11', '10.20.1.12', '10.20.1.14', '10.20.1.11', '10.20.1.12'][i], 'SRV-FILES', 3))
  add(655, 4625, 'manager', '10.20.1.14', 'SRV-FILES', 3, 'A sign-in failed: wrong password'); add(656, 4624, 'manager', '10.20.1.14', 'SRV-FILES', 3)
  return list.sort((a, b) => a.at - b.at)
})()
export const filterLog = (id: string, from: string) => securityLog.filter((e) => (id === 'all' || e.id === Number(id)) && (from === 'all' || (from === 'stranger' ? e.from === STRANGER : from === 'local' ? e.from === 'this computer' : e.from !== STRANGER && e.from !== 'this computer')))
/** Failed sign-ins by place: how many, for how many accounts. Many tries for one account and one try for many accounts look quite different. */
export const failures = () => [...new Set(securityLog.filter((e) => e.id === 4625).map((e) => `${e.from}|${e.host}`))].map((key) => { const [from, host] = key.split('|'), list = securityLog.filter((e) => e.id === 4625 && e.from === from && e.host === host); return { from, host, tries: list.length, accounts: new Set(list.map((e) => e.account)).size, minutes: Math.round(list.at(-1)!.at - list[0].at) } })

/* ---- A prepared recording ---- */
export interface Packet { t: number; from: string; to: string; proto: 'TCP' | 'DNS' | 'TLS' | 'NTP' | 'HTTP'; info: string; bytes: number; flag?: 'SYN' | 'SYN, ACK' | 'RST' }
const net = (n: number) => `192.168.10.${n}`
export const hosts: Record<string, string> = { [net(21)]: 'office PC', [net(22)]: 'office PC', [net(23)]: 'counter PC', [net(24)]: 'training PC', [net(31)]: 'camera', [net(5)]: 'file server', [net(53)]: 'name server', [net(9)]: 'printer' }
export const recording: Packet[] = (() => {
  const p: Packet[] = [], add = (t: number, from: string, to: string, proto: Packet['proto'], info: string, bytes: number, flag?: Packet['flag']) => p.push({ t, from, to, proto, info, bytes, flag })
  add(2, net(21), net(53), 'DNS', 'A www.example.com?', 75); add(2.02, net(53), net(21), 'DNS', 'www.example.com is 203.0.113.80', 91); add(2.05, net(21), '203.0.113.80', 'TLS', 'Client Hello, www.example.com', 571); add(2.09, '203.0.113.80', net(21), 'TLS', 'Server Hello', 1440); add(2.4, net(21), '203.0.113.80', 'TLS', 'Application data', 812)
  add(14, net(22), net(9), 'TCP', 'to port 9100, print job', 1460); add(31, net(31), net(53), 'NTP', 'What time is it?', 90); add(31.01, net(53), net(31), 'NTP', 'The time', 90)
  // The training computer knocks at many doors within half a second.
  ;[21, 22, 23, 80, 139, 443, 445, 3389].forEach((port, i) => { const open = port === 445 || port === 80; add(70 + i * 0.06, net(24), net(5), 'TCP', `to port ${port}`, 60, 'SYN'); if (i % 3 === 0 || open) add(70.01 + i * 0.06, net(5), net(24), 'TCP', `from port ${port}`, 60, open ? 'SYN, ACK' : 'RST') })
  // The camera says the same thing every minute, to the same stranger.
  for (let i = 0; i < 6; i++) add(12 + i * 60, net(31), '198.51.100.66', 'TLS', 'Application data', 312)
  // The counter computer asks for names that no human being would type.
  ;['mzxw6ytboi4dknrq', 'gezdgnbvgy3tqojq', 'nbswy3dpeb3w64tm', 'orsxg5bamfrggzdf'].forEach((x, i) => add(95 + i * 23, net(23), net(53), 'DNS', `TXT ${x}.t.example.net?`, 98))
  add(120, net(23), net(5), 'TCP', 'to port 445, reads price-list.csv', 1210); add(150, net(22), net(53), 'DNS', 'A shop.northwind.example?', 84); add(150.02, net(53), net(22), 'DNS', 'shop.northwind.example is 192.0.2.20', 100); add(150.1, net(22), '192.0.2.20', 'HTTP', 'GET /orders', 420)
  add(210, net(21), net(9), 'TCP', 'to port 9100, print job', 1460); add(265, net(21), net(5), 'TCP', 'to port 445, writes orders.csv', 1460)
  add(48, net(22), net(53), 'NTP', 'What time is it?', 90); add(48.01, net(53), net(22), 'NTP', 'The time', 90); add(181, net(21), net(53), 'DNS', 'A www.example.org?', 75); add(181.02, net(53), net(21), 'DNS', 'www.example.org is 203.0.113.81', 91); add(281, net(24), net(9), 'TCP', 'to port 9100, print job', 1460)
  return p.sort((a, b) => a.t - b.t)
})()
export const filterPackets = (proto: string, host: string) => recording.filter((p) => (proto === 'all' || (proto === 'SYN' ? p.flag === 'SYN' : p.proto === proto)) && (host === 'all' || p.from === host || p.to === host))
/** One line for each pair: how much, to how many ports, and how evenly. */
export function conversations(list = recording) {
  const keys = [...new Set(list.map((p) => `${p.from} ${p.to}`))]
  return keys.map((k) => {
    const [from, to] = k.split(' '), own = list.filter((p) => p.from === from && p.to === to), gaps = own.slice(1).map((p, i) => p.t - own[i].t), mean = gaps.reduce((a, b) => a + b, 0) / (gaps.length || 1)
    const ports = new Set(own.map((p) => /to port (\d+)/.exec(p.info)?.[1]).filter(Boolean)).size
    return { from, to, packets: own.length, bytes: own.reduce((a, p) => a + p.bytes, 0), ports, every: gaps.length >= 3 ? mean : undefined, even: gaps.length >= 3 && gaps.every((g) => Math.abs(g - mean) < mean * 0.05), same: own.length > 2 && own.every((p) => p.bytes === own[0].bytes) }
  }).sort((a, b) => b.packets - a.packets)
}
export const found = { scanner: net(24), names: net(23), beat: net(31) }

/* ---- One alarm, five sources ---- */
export type SourceId = 'signin' | 'factor' | 'calendar' | 'mail' | 'endpoint'
export const sourceNames: Record<SourceId, string> = { signin: 'Sign-in log', factor: 'Second factor', calendar: 'Calendar', mail: 'Mailbox log', endpoint: 'Computer' }
export interface Alarm { id: string; title: string; text: string; logs: Record<SourceId, string>; real: boolean; reach: 'none' | 'mailbox'; story: string }
export const alarms: Alarm[] = [
  { id: 'sales', title: 'Sign-in from an unusual country: sales1', text: '10:41, sales1 signed in from Portugal. The last sign-in was at 10:02 in the bakery.', real: false, reach: 'none',
    logs: { signin: '10:02  sales1  office network      laptop SALES-LT1   ok\n10:41  sales1  Lisbon, Portugal    phone SALES-PH1    ok', factor: '10:41  request sent to SALES-PH1, the phone that is known since 2024\n10:41  approved with a fingerprint, first request', calendar: 'Mon to Wed   sales1: food fair in Lisbon', mail: '10:43  3 mails read, 1 answered to a known supplier', endpoint: 'SALES-LT1   connected through the company VPN since 08:55\n            so its address is that of the office' },
    story: 'The colleague is at a fair. The laptop uses the tunnel and seems to be in the bakery. The phone does not, and is in Lisbon. Both are right.' },
  { id: 'office', title: 'Sign-in from an unusual country: office2', text: '23:41, office2 signed in from Brazil. The last sign-in was at 17:04 in the bakery.', real: true, reach: 'mailbox',
    logs: { signin: '17:04  office2  office network      PC-OFFICE2          ok\n23:41  office2  Recife, Brazil      unknown browser     ok', factor: '23:22 to 23:40  nine requests, all refused\n23:41  approved, tenth request', calendar: 'Tue   office2: 8 to 17, bakery\nWed   office2: 8 to 17, bakery', mail: '23:46  new rule: mails with “invoice” go to the folder Archive\n23:52  61 mails opened\n23:58  1 mail sent to a customer: “our bank account has changed”', endpoint: 'PC-OFFICE2   switched off since 17:06, no warnings' },
    story: 'Somebody knew the password, and asked for the second factor until a tired person pressed “yes”. Then they looked for invoices, and hid the answers from the owner of the mailbox.' },
]
export const answers = { real: { sales: 'no', office: 'yes' }, reach: 'mailbox', first: 'sessions' }

/* ---- Three clocks ---- */
export type Machine = 'laptop' | 'server' | 'firewall'
export const machines: Record<Machine, string> = { laptop: 'Laptop', server: 'File server', firewall: 'Firewall' }
/** Minutes that the clock of each machine is behind the real time. */
export const behind: Record<Machine, number> = { laptop: 0, server: 7, firewall: 60 }
const happened: [real: number, machine: Machine, text: string, pair?: string][] = [
  [552, 'laptop', 'A mail with an attachment is opened'], [554, 'laptop', 'The program “offer viewer” starts for the first time'], [555, 'laptop', 'Connection to 198.51.100.66 begins', 'outside'], [555, 'firewall', 'Laptop connects to 198.51.100.66', 'outside'],
  [571, 'laptop', 'Connects to the file server as office3', 'server'], [571, 'server', 'office3 signs in from the laptop', 'server'], [573, 'server', '1,900 files are read within five minutes'], [580, 'firewall', 'Laptop sends 2.1 GB to 198.51.100.66'],
  [605, 'server', 'The first files are renamed'], [606, 'server', 'Alarm: many files renamed'], [612, 'laptop', 'The laptop is taken off the network'],
]
export const evidence = happened.map(([real, machine, text, pair], n) => ({ n, real, machine, text, pair, written: real - behind[machine] }))
/** Events with the corrections of the learner, in the order that follows from them. */
export function timeline(server: number, firewall: number) {
  const add: Record<Machine, number> = { laptop: 0, server, firewall }, list = evidence.map((e) => ({ ...e, shown: e.written + add[e.machine] })).sort((a, b) => a.shown - b.shown || a.n - b.n)
  const pairs = ['outside', 'server'].map((p) => { const [a, b] = evidence.filter((e) => e.pair === p).map((e) => e.written + add[e.machine]); return { pair: p, apart: Math.abs(a - b) } })
  return { list, pairs, right: server === behind.server && firewall === behind.firewall }
}
export const unnoticed = 606 - 552
