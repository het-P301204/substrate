/** Addresses as numbers. IPv4 is an ordinary number, IPv6 a list of eight groups of 16 bits. Every function is pure, and says nothing when the text is not an address. */
import { broadcastOf, ipText, maskBits, networkOf, parseIp } from '@/labs/networking/address'

export { broadcastOf, ipText, maskBits, networkOf, parseIp }
export const bits32 = (n: number) => n.toString(2).padStart(32, '0')
/** 32 bits as four groups of eight. */
export const inOctets = (bits: string) => bits.match(/.{8}/g)!.join('.')
export const maskOf = (bits: number) => (bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0)

/** '192.168.10.77/26' or '192.168.10.77 255.255.255.192'. */
export function parseCidr(text: string): { ip: number; bits: number } | undefined {
  const [address, rest, more] = text.trim().split(/\s*\/\s*|\s+/)
  const ip = parseIp(address ?? ''), bits = rest === undefined ? undefined : /^\d{1,2}$/.test(rest) ? Number(rest) : maskBits(rest)
  return more !== undefined || ip === undefined || bits === undefined || bits > 32 ? undefined : { ip, bits }
}

export interface Special { range: string; name: string; meaning: string }
const special: [cidr: string, name: string, meaning: string][] = [
  ['0.0.0.0/8', 'This network', 'Used as a sender by devices that have no address yet. Never a destination.'],
  ['10.0.0.0/8', 'Private', 'Anyone may use it inside. It is not routed on the internet.'],
  ['100.64.0.0/10', 'Shared by a provider', 'Between a provider and its customers, when one public address is shared by many homes.'],
  ['127.0.0.0/8', 'Loopback', 'This computer itself. Packets never leave it.'],
  ['169.254.0.0/16', 'Link-local', 'A device chose it by itself, usually because no DHCP server answered. Windows calls this APIPA.'],
  ['172.16.0.0/12', 'Private', 'Anyone may use it inside. It is not routed on the internet.'],
  ['192.0.0.0/24', 'Protocol assignments', 'Kept for protocols, such as parts of the change to IPv6.'],
  ['192.0.2.0/24', 'For examples', 'Kept for documents and lessons, such as this one.'],
  ['192.88.99.0/24', 'Former 6to4 relay', 'Once an anycast address for the change to IPv6. No longer used.'],
  ['192.168.0.0/16', 'Private', 'The usual choice at home. It is not routed on the internet.'],
  ['198.18.0.0/15', 'For measurements', 'Kept for testing the speed of network equipment.'],
  ['198.51.100.0/24', 'For examples', 'Kept for documents and lessons, such as this one.'],
  ['203.0.113.0/24', 'For examples', 'Kept for documents and lessons, such as this one.'],
  ['224.0.0.0/4', 'Multicast', 'Names a group of receivers, not a device.'],
  ['255.255.255.255/32', 'Limited broadcast', 'Everyone on this link, and never further.'],
  ['240.0.0.0/4', 'Reserved', 'Kept for the future since the beginning, and never used.'],
]
/** What an address says about itself. Undefined for an ordinary public address. */
export function specialOf(ip: number): Special | undefined {
  const hit = special.find(([c]) => { const { ip: net, bits } = parseCidr(c)!; return networkOf(ip, bits) === net })
  return hit && { range: hit[0], name: hit[1], meaning: hit[2] }
}
/** The class an address had before 1993. */
export const classOf = (ip: number) => { const first = ip >>> 24; return first < 128 ? 'A' : first < 192 ? 'B' : first < 224 ? 'C' : first < 240 ? 'D' : 'E' }

export interface Subnet { bits: number; mask: number; network: number; broadcast: number; first: number; last: number; size: number; usable: number }
export function subnet(ip: number, bits: number): Subnet {
  const network = networkOf(ip, bits), broadcast = broadcastOf(ip, bits), size = 2 ** (32 - bits)
  // A /31 has two ends and nothing else, a /32 is one address.
  const whole = bits >= 31
  return { bits, mask: maskOf(bits), network, broadcast, size, usable: whole ? size : size - 2, first: whole ? network : network + 1, last: whole ? broadcast : broadcast - 1 }
}
/** The parts of a network when it is divided evenly. */
export const divide = (ip: number, bits: number, into: number): Subnet[] => { const base = networkOf(ip, bits), size = 2 ** (32 - into); return Array.from({ length: Math.min(2 ** (into - bits), 256) }, (_, n) => subnet(base + n * size, into)) }

export interface Placed { name: string; hosts: number; net?: Subnet }
/** Networks of different sizes from one range, the largest first, so that nothing is wasted between them. */
export function allocate(ip: number, bits: number, wants: { name: string; hosts: number }[]): Placed[] {
  let next = networkOf(ip, bits)
  const end = next + 2 ** (32 - bits)
  return [...wants].sort((a, b) => b.hosts - a.hosts).map((w) => {
    const size = Math.max(4, 2 ** Math.ceil(Math.log2(w.hosts + 2)))
    if (w.hosts < 1 || next + size > end) return { ...w }
    const net = subnet(next, 32 - Math.log2(size)); next += size
    return { ...w, net }
  })
}
/** The smallest single network that holds both ends. */
export function summary(nets: { ip: number; bits: number }[]) {
  if (!nets.length) return
  const low = Math.min(...nets.map((n) => networkOf(n.ip, n.bits))), high = Math.max(...nets.map((n) => broadcastOf(n.ip, n.bits)))
  let bits = 32
  while (bits > 0 && networkOf(low, bits) !== networkOf(high, bits)) bits--
  const net = subnet(low, bits)
  // Exact when nothing between both ends is missing. Ranges may repeat or lie inside each other.
  let end = net.network - 1, gap = false
  for (const n of [...nets].sort((a, b) => networkOf(a.ip, a.bits) - networkOf(b.ip, b.bits))) { if (networkOf(n.ip, n.bits) > end + 1) gap = true; end = Math.max(end, broadcastOf(n.ip, n.bits)) }
  return { ...net, exact: !gap && end === net.broadcast }
}

/* ---- IPv6 ---- */

export function parse6(text: string): number[] | undefined {
  const t = text.trim().toLowerCase()
  if (!t || !/^[0-9a-f:.]+$/.test(t) || (t.match(/::/g) ?? []).length > 1 || t.includes(':::')) return
  // The last 32 bits may be written like an IPv4 address.
  const tail = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(t), four = tail && parseIp(tail[2])
  if (t.includes('.') && (!tail || four === undefined || four === null)) return
  const plain = tail ? `${tail[1]}${((four as number) >>> 16).toString(16)}:${((four as number) & 0xffff).toString(16)}` : t
  const read = (part: string) => (part ? part.split(':') : [])
  const [left, right] = plain.split('::'), a = read(left), b = right === undefined ? [] : read(right)
  if ([...a, ...b].some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return
  const gap = 8 - a.length - b.length
  if (right === undefined ? gap !== 0 : gap < 1) return
  return [...a, ...Array<string>(right === undefined ? 0 : gap).fill('0'), ...b].map((g) => parseInt(g, 16))
}
export const long6 = (g: number[]) => g.map((x) => x.toString(16).padStart(4, '0')).join(':')
/** The recommended way to write it: no leading zeros, small letters, and :: for the longest run of at least two zero groups, the first one if two are equally long. */
export function short6(g: number[]): string {
  // Addresses that carry an IPv4 address are written with it.
  const four = ipText(((g[6] << 16) | g[7]) >>> 0)
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return `::ffff:${four}`
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return `64:ff9b::${four}`
  let at = -1, most = 1
  for (let i = 0; i < 8; i++) { let n = 0; while (i + n < 8 && g[i + n] === 0) n++; if (n > most) { at = i; most = n } if (n) i += n }
  const text = (x: number[]) => x.map((y) => y.toString(16)).join(':')
  return at < 0 ? text(g) : `${text(g.slice(0, at))}::${text(g.slice(at + most))}`
}
export const prefix6 = (g: number[], bits: number) => g.map((x, i) => { const left = bits - i * 16; return left >= 16 ? x : left <= 0 ? 0 : x & ((0xffff << (16 - left)) & 0xffff) })
const six: [from: string, bits: number, name: string, meaning: string][] = [
  ['::', 128, 'Unspecified', 'No address yet.'], ['::1', 128, 'Loopback', 'This computer itself.'], ['::ffff:0:0', 96, 'IPv4-mapped', 'An IPv4 address, as programs for IPv6 see it.'], ['64:ff9b::', 96, 'Translation to IPv4', 'A translator turns it into an IPv4 address.'],
  ['2001:db8::', 32, 'For examples', 'Kept for documents and lessons, such as this one.'], ['3fff::', 20, 'For examples', 'A second, larger range for documents, added in 2024.'], ['2002::', 16, '6to4', 'An old way to carry IPv6 through IPv4. No longer recommended.'], ['2001::', 32, 'Teredo', 'An old way to carry IPv6 through home routers. Hardly used any more.'], ['fe80::', 10, 'Link-local', 'Only valid between neighbours. Every IPv6 interface has one.'], ['fc00::', 7, 'Unique local', 'Private, like 192.168.0.0/16 in IPv4. Not routed on the internet.'], ['ff00::', 8, 'Multicast', 'Names a group of receivers.'], ['2000::', 3, 'Global unicast', 'Can be reached from the whole internet, if the rules allow it.'],
]
export function special6(g: number[]): Special | undefined { const hit = six.find(([from, bits]) => long6(prefix6(g, bits)) === long6(parse6(from)!)); return hit && { range: `${hit[0]}/${hit[1]}`, name: hit[2], meaning: hit[3] } }
/** The old way from hardware address to the last 64 bits: put ff:fe in the middle, and turn one bit over. */
export function eui64(mac: string): number[] | undefined {
  const b = mac.trim().split(/[:-]/).map((x) => (/^[0-9a-f]{2}$/i.test(x) ? parseInt(x, 16) : NaN))
  if (b.length !== 6 || b.some(Number.isNaN)) return
  const x = [b[0] ^ 2, b[1], b[2], 0xff, 0xfe, b[3], b[4], b[5]]
  return [0, 2, 4, 6].map((i) => (x[i] << 8) | x[i + 1])
}
