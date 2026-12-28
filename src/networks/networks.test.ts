import { describe, expect, it } from 'vitest'
import { abbreviations, getLesson, getTerm, getTopic, loadLesson, loadScenario, shortFormsIn, type Diagram } from '@/content'
import { sources } from '@/content/sources'
import { crossings } from '@/components/lesson/crossings'
import { readLink } from '@/components/lesson/links'
import { resolves } from '@/engineering/links'
import { ipText, parseCidr, subnet } from '@/lib/ip'
import { search } from '@/lib/search'
import { experiments, getExperiment } from '@/labs/experiments'
import { getVisualization } from '@/visualizations'
import { faults, networkAreaIds, networkAreas, networkProjects, networkTableList, networkTools, protocolList, type Fault, type NetworkProject } from '.'
import { loadFault } from './faults'
import { loadNetworkProject } from './projects'
import { protocols } from './protocols'
import { networkReferences } from './references'
import { networkTables } from './tables'
import { networkToolPages } from './tools'

const built = (await Promise.all(networkProjects.map((p) => loadNetworkProject(p.id)))) as NetworkProject[]
const cases = (await Promise.all(faults.map((f) => loadFault(f.id)))) as Fault[]
const shown = (x: unknown) => JSON.stringify(x, (k, v) => (['id', 'code', 'output', 'command', 'url', 'to', 'topic', 'topics', 'source', 'references', 'reference', 'language', 'see', 'lab', 'lesson', 'title'].includes(k) ? undefined : v)).replace(/`[^`]+`/g, '')
const unexplained = (x: unknown) => shortFormsIn(shown(x)).filter((f) => !abbreviations[f])
const terms = (x: unknown) => [...JSON.stringify(x).matchAll(/\[\[([a-z][^\]|]*)/g)].map(([, t]) => t)
const sound = (d: Diagram, where: string) => {
  const cells = Object.values(d.nodes).map((n) => `${n[1]},${n[2]}`)
  expect(new Set(cells).size, `${where}: two boxes in one place`).toBe(cells.length); expect(Math.max(...Object.values(d.nodes).map((n) => n[1])), where).toBeLessThanOrEqual(3)
  for (const l of d.links) { const { from, to } = readLink(l); expect(d.nodes[from] && d.nodes[to], `${where}: ${l}`).toBeTruthy() }
  expect(crossings(d), where).toEqual([])
}

describe('the twenty-six areas', () => {
  it('are those of the plan, and every item leads to a page that exists', () => {
    expect(networkAreas.map((a) => a.id)).toEqual(networkAreaIds); expect(networkAreaIds).toHaveLength(26)
    for (const a of networkAreas) { for (const [name, href] of a.syllabus.flatMap((x) => x.items)) expect(resolves(href), `${a.id}, ${name}: ${href}`).toBe(true); for (const p of a.practice) expect(resolves(p.to), `${a.id}: ${p.to}`).toBe(true); for (const id of a.lessons) expect(getLesson(id), id).toBeTruthy(); for (const t of a.topics) expect(getTopic(t), `${a.id}: ${t}`).toBeTruthy(); expect(unexplained(a), a.id).toEqual([]) }
  })
  it('use all lessons of this phase, and cover each subject broadly', () => {
    const used = new Set(networkAreas.flatMap((a) => a.lessons)); expect(used.size).toBeGreaterThanOrEqual(37)
    for (const a of networkAreas) expect(a.syllabus.flatMap((x) => x.items).length, a.id).toBeGreaterThanOrEqual(9)
    expect(new Set(networkAreas.map((a) => a.level)).size).toBe(4)
  })
  it('say in the lesson what the syllabus promises', async () => {
    // A word from each promise has to appear in the lesson it leads to.
    const words: Record<string, string[]> = {
      'how-routing-works': ['administrative distance', 'default route', 'inter-VLAN'], 'tcp-in-depth': ['slow start', 'TIME-WAIT', 'window scal', 'MSS', 'congestion'], 'how-dns-works': ['registrar', 'DNSSEC', 'split', 'zone transfer', 'delegat'], 'bgp-and-global-routing': ['iBGP', 'RPKI', 'leak', 'hijack', 'AS path'],
      ipv6: ['SLAAC', 'dual', 'unique local', 'multicast'], 'ipv4-addresses': ['169.254', '127.0.0', 'multicast', 'class'], 'wifi-security-and-troubleshooting': ['RADIUS', 'management frames', 'evil twin', 'WPA3'], 'cloud-networks': ['autoscal', 'serverless', 'zone', 'security group'], 'distributed-systems': ['Raft', 'quorum', 'CAP', 'queue', 'service discovery', 'circuit breaker'],
      'software-defined-networks': ['OpenFlow', 'MPLS', 'EVPN', 'segment routing', 'slic', 'RDMA', 'NFV', 'service mesh', '5G'], 'network-automation': ['Ansible', 'Netmiko', 'NAPALM', 'NETCONF', 'YAML', 'idempoten'], 'vpn-and-tunnels': ['kill switch', 'SOCKS', 'Tor', 'split', 'SSH'], 'data-centre-networks': ['generator', 'oversubscription', 'east', 'disaster'], 'home-network': ['bridge mode', 'mesh', 'double', 'ONT'],
      'network-attacks-and-defences': ['lateral', 'zero trust', 'spoof', 'access control', 'distributed'], 'cdn-and-streaming': ['HLS', 'DASH', 'transcod', 'origin', 'invalidat'], 'industrial-networks': ['Modbus', 'OPC UA', 'time-sensitive', 'zone', 'EtherCAT'], 'tls-and-certificates': ['OCSP', 'transparency', 'forward secrecy', 'mutual', 'intermediate'], 'how-websites-work': ['GraphQL', 'REST', 'reverse proxy', 'gateway'],
    }
    for (const [id, list] of Object.entries(words)) { const text = JSON.stringify(await loadLesson(id)).toLowerCase(); for (const w of list) expect(text.includes(w.toLowerCase()), `${id} says nothing about “${w}”`).toBe(true) }
  })
})
describe('protocols, tables and tools', () => {
  it('describe every protocol of the catalogue on the same pattern', () => {
    expect(protocols.map((p) => p.id)).toEqual(protocolList.map((p) => p.id)); expect(new Set(protocols.map((p) => p.id)).size).toBe(protocols.length)
    for (const p of protocols) { expect(p.how.length, p.id).toBeGreaterThanOrEqual(3); expect(p.parts.length, p.id).toBeGreaterThanOrEqual(3); for (const t of [p.when, p.security, p.trouble]) expect(t.length, p.id).toBeGreaterThan(40); expect(p.references.length, p.id).toBeGreaterThan(0); expect(getTopic(p.topic), p.id).toBeTruthy(); if (p.lesson) expect(getLesson(p.lesson), p.id).toBeTruthy(); if (p.see) expect(resolves(p.see), `${p.id}: ${p.see}`).toBe(true); for (const t of terms(p)) expect(getTerm(t), `${p.id}: ${t}`).toBeTruthy(); expect(unexplained(p), p.id).toEqual([]) }
  })
  it('include all protocols that were asked for', () => { for (const id of ['http', 'websocket', 'server-sent-events', 'dns', 'dhcp', 'arp', 'icmp', 'ntp', 'ssh', 'ftp', 'sftp', 'smtp', 'imap', 'pop3', 'snmp', 'ldap', 'smb', 'nfs', 'mqtt', 'coap', 'rtsp', 'rtp', 'sip', 'encrypted-dns', 'rip', 'ospf', 'is-is', 'eigrp', 'bgp', 'wireguard', 'ipsec', 'openvpn', 'gre', 'socks']) expect(protocolList.some((p) => p.id === id), id).toBe(true) })
  it('have full rows, a source and a topic in every table', () => {
    expect(networkTables.map((t) => t.id)).toEqual(networkTableList.map((t) => t.id))
    for (const t of networkTables) { for (const r of t.rows) expect(r, `${t.id}: ${r[0]}`).toHaveLength(t.head.length); expect(networkTableList.find((x) => x.id === t.id)!.words, t.id).toBe(t.rows.map((r) => r[0]).join(' ')); expect(t.references.length, t.id).toBeGreaterThan(0); expect(getTopic(t.topic), t.id).toBeTruthy(); expect(t.note.length, t.id).toBeGreaterThan(40); expect(unexplained([t.head, t.rows, t.note, t.name]), t.id).toEqual([]) }
  })
  it('explain the eighteen tools, with commands that only look', () => {
    expect(networkToolPages.map((t) => t.id)).toEqual(networkTools.map((t) => t.id)); expect(networkTools).toHaveLength(18)
    for (const t of networkToolPages) { for (const x of [t.read, t.mistake, t.output]) expect(x.length, t.id).toBeGreaterThan(20); expect(t.command.length, t.id).toBeGreaterThan(3); expect(t.command, t.id).not.toMatch(/\brm\b|\bdel(ete)?\b|--script|flush|\/release/); expect(getTopic(t.topic), t.id).toBeTruthy(); expect(unexplained(t), t.id).toEqual([]) }
    for (const id of ['nmap', 'tcpdump', 'wireshark']) expect(networkToolPages.find((t) => t.id === id)!.care, id).toBeTruthy()
  })
})
describe('finding faults', () => {
  it('has nine cases, each with one cause, tests of different worth, and a way to the answer', () => {
    expect(cases).toHaveLength(9)
    for (const [i, f] of cases.entries()) {
      expect(f?.id, faults[i].id).toBe(faults[i].id); expect([f.title, f.report, f.topic], f.id).toEqual([faults[i].title, faults[i].report, faults[i].topic])
      expect(f.tests.length, f.id).toBeGreaterThanOrEqual(5); expect(new Set(f.tests.map((t) => t.id)).size, f.id).toBe(f.tests.length); expect(f.causes.filter((c) => c.right), f.id).toHaveLength(1); expect(f.causes.length, f.id).toBeGreaterThanOrEqual(4); expect(f.path.length, f.id).toBeGreaterThanOrEqual(3); expect(f.tests.some((t) => t.helps === 'much'), f.id).toBe(true)
      sound(f.diagram, f.id); if (f.lab) expect(resolves(f.lab), f.id).toBe(true); expect(getTopic(f.topic), f.id).toBeTruthy(); expect(unexplained(f), f.id).toEqual([])
    }
  })
  it('does not always hide the cause in the same place', () => { expect(new Set(cases.map((f) => f.causes.findIndex((c) => c.right))).size).toBeGreaterThan(1) })
})
describe('the projects', () => {
  it('are the twenty-two that were asked for, each with every part of a full page', () => {
    expect(['beginner', 'intermediate', 'advanced'].map((l) => networkProjects.filter((p) => p.level === l).length)).toEqual([5, 8, 9])
    for (const [i, p] of built.entries()) {
      expect(p?.id, networkProjects[i].id).toBe(networkProjects[i].id)
      for (const [name, list, least] of [['prerequisites', p.prerequisites, 3], ['setup', p.setup, 1], ['requirements', p.requirements, 3], ['steps', p.steps, 4], ['explanation', p.explanation, 2], ['tests', p.tests, 3], ['real', p.real, 2], ['improvements', p.improvements, 3], ['references', p.references, 1]] as const) expect(list.length, `${p.id} ${name}`).toBeGreaterThanOrEqual(least)
      for (const text of [p.objective, p.result, p.checked]) expect(text.length, p.id).toBeGreaterThan(40)
      for (const s of p.steps) for (const n of s.code?.notes ?? []) expect(n.line, `${p.id}: ${s.title}`).toBeLessThanOrEqual(s.code!.code.split('\n').length)
      sound(p.architecture, p.id); for (const x of p.prerequisites) expect(resolves(x.to), `${p.id}: ${x.to}`).toBe(true); for (const t of terms(p)) expect(getTerm(t), `${p.id}: ${t}`).toBeTruthy(); expect(unexplained(p), p.id).toEqual([])
      for (const t of networkProjects[i].topics) expect(getTopic(t), `${p.id}: ${t}`).toBeTruthy(); if (networkProjects[i].see) expect(resolves(networkProjects[i].see!), p.id).toBe(true)
    }
  })
  it('stay on this computer, and hold no keys', () => {
    for (const p of built) { const code = p.steps.map((s) => s.code?.code ?? '').join('\n'); expect(code, p.id).not.toMatch(/PrivateKey\s*=\s*[A-Za-z0-9+/]{40}|BEGIN [A-Z ]*PRIVATE KEY|SOCK_RAW|scapy|0\.0\.0\.0['"],/); expect(code, p.id).not.toMatch(/\b(eval|exec)\(/) }
  })
})
describe('what was asked for in the lab', () => {
  it('has all thirty experiments', () => {
    const thirty = ['simple-lan', 'switch-forwarding', 'vlans', 'spanning-tree', 'ip-addressing', 'subnetting', 'ipv6-addressing', 'arp-resolution', 'dhcp-assignment', 'dns-resolution', 'router-forwarding', 'longest-prefix', 'nat-gateway', 'tcp-handshake', 'tcp-or-udp', 'udp-messages', 'http-requests', 'tls-exchange', 'wifi-network', 'interference', 'home-network', 'firewall-rules', 'vpn-tunnel', 'multi-router', 'bgp-announcements', 'data-centre-fabric', 'load-balancing', 'mqtt-messaging', 'loss-and-latency', 'broken-network']
    expect(thirty).toHaveLength(30); for (const id of thirty) expect(getExperiment(id), id).toBeTruthy(); expect(experiments).toHaveLength(117)
  })
  it('has all drawings', () => { for (const id of ['encapsulation', 'media-signals', 'spanning-tree', 'tcp-connection', 'quic-and-tcp', 'dns-lookup', 'tls-handshake', 'website-request', 'home-topology', 'vpn-packet', 'bgp-paths', 'global-journey', 'streaming-journey', 'spine-leaf', 'wifi-coverage', 'smart-home-network', 'rack-explorer']) expect(getVisualization(id), id).toBeTruthy() })
  it('tells six systems the way an engineer sees them', async () => {
    for (const id of ['open-a-website', 'smartwatch-day', 'streaming-video', 'enterprise-network', 'cloud-service', 'vpn-access']) { const x = (await loadScenario(id))!.network!; for (const list of [x.devices, x.protocols]) { expect(list.length, id).toBeGreaterThanOrEqual(4); for (const y of list) if (y.to) expect(resolves(y.to), `${id}: ${y.to}`).toBe(true) } expect(x.boundaries.length, id).toBeGreaterThanOrEqual(2); expect(x.failures.length, id).toBeGreaterThanOrEqual(4); expect(x.troubleshooting.length, id).toBeGreaterThanOrEqual(4) }
  })
})
it('uses only addresses that are private or kept for examples', () => {
  // Real ones that everybody knows are named on purpose, as public name servers or as text. 128.0.0.0/1 is half of all addresses.
  const known = /^(8\.8\.8\.8|8\.8\.4\.4|1\.1\.1\.1|1\.0\.0\.1|9\.9\.9\.9|0\.0\.0\.0|255\.|224\.|239\.|127\.|128\.0\.0\.0$|169\.254\.|1\.2\.3\.|2\.5\.|5\.0\.)/, fine = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '100.64.0.0/10', '192.0.2.0/24', '198.51.100.0/24', '203.0.113.0/24', '198.18.0.0/15'].map((x) => { const c = parseCidr(x)!; return subnet(c.ip, c.bits) }), odd = new Set<string>()
  for (const [ip] of JSON.stringify([built, cases, networkToolPages, protocols]).matchAll(/(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/g)) { const c = parseCidr(`${ip}/32`); if (c && !known.test(ip) && !fine.some((n) => c.ip >= n.network && c.ip <= n.broadcast)) odd.add(ipText(c.ip)) }
  expect([...odd]).toEqual([])
})
it('lists each document once', () => { const all = networkReferences.flatMap((g) => g.items.map((x) => x.source)); for (const id of all) expect(Object.hasOwn(sources, id), id).toBe(true); expect(new Set(all).size).toBe(all.length); expect(unexplained(networkReferences)).toEqual([]) })
describe('search', () => {
  it.each([['subnet calculator', 'page-calculator'], ['ospf', 'protocol-ospf'], ['port 443', 'protocol-http'], ['traceroute', 'nettool-traceroute'], ['spanning tree', 'visual-spanning-tree'], ['no internet', 'fault-no-internet'], ['what is bgp', 'term-bgp'], ['vpn', 'lesson-vpn-and-tunnels'], ['how does dns work', 'lesson-how-dns-works'], ['load balancer', 'term-load-balancer'], ['balance the load', 'experiment-load-balancing'], ['wi-fi 7', 'nettable-wifi-generations'], ['ipv6', 'lesson-ipv6'], ['firewall policy', 'project-firewall-policy']])('“%s” finds %s', (query, id) => { expect(search(query).slice(0, 10).map((e) => e.id)).toContain(id) })
})
