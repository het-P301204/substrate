/** IPv4 addresses as 32-bit numbers. */
export function parseIp(text: string): number | undefined {
  const parts = text.trim().split('.')
  if (parts.length !== 4 || !parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) <= 255)) return
  return parts.reduce((n, p) => n * 256 + Number(p), 0)
}
export const ipText = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.')
/** Number of leading ones in a mask, if it is a proper one. */
export function maskBits(text: string): number | undefined {
  const m = parseIp(text)
  if (m === undefined) return
  const bits = 32 - Math.round(Math.log2(2 ** 32 - m))
  return maskOf(bits) === m ? bits : undefined
}
export const maskOf = (bits: number) => (bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0)
export const networkOf = (ip: number, bits: number) => (ip & maskOf(bits)) >>> 0
export const broadcastOf = (ip: number, bits: number) => (ip | ~maskOf(bits)) >>> 0
export const sameNetwork = (a: number, b: number, bits: number) => networkOf(a, bits) === networkOf(b, bits)
/** Reads 10.0.1.0/24, or a single address. */
export function parseRange(text: string): { network: number; bits: number } | undefined {
  const [ip, bits = '32'] = text.split('/')
  const n = parseIp(ip), b = Number(bits)
  if (n === undefined || !/^\d+$/.test(bits) || b > 32) return
  return { network: networkOf(n, b), bits: b }
}
export const inRange = (ip: number, range: { network: number; bits: number }) => networkOf(ip, range.bits) === range.network

export function checkIp(text: string) { return !text.trim() || parseIp(text) !== undefined ? undefined : 'An address has four numbers from 0 to 255, such as 192.168.1.10.' }
export function checkMask(text: string) { return maskBits(text) !== undefined ? undefined : 'A mask is a row of ones and then zeros, such as 255.255.255.0.' }

export interface Route { network: number; bits: number; via: number }
export function readRoutes(text: string): { routes: Route[]; wrong?: string } {
  const routes: Route[] = []
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const m = line.match(/^(\S+)\s+via\s+(\S+)$/i), range = m && parseRange(m[1]), via = m && parseIp(m[2])
    if (!range || via === null || via === undefined) return { routes, wrong: `“${line}” is not a route. Write it as 10.0.3.0/24 via 10.0.2.2.` }
    routes.push({ ...range, via })
  }
  return { routes }
}
export interface Rule { allow: boolean; proto: 'tcp' | 'udp' | 'icmp' | 'any'; port?: number; from?: { network: number; bits: number }; to?: { network: number; bits: number }; text: string }
export function readRules(text: string): { rules: Rule[]; wrong?: string } {
  const rules: Rule[] = []
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const words = line.toLowerCase().split(/\s+/)
    const wrong = `“${line}” is not a rule. Write it as allow tcp port 80 to 10.0.2.10.`
    if (!/^(allow|deny)$/.test(words[0]) || !/^(tcp|udp|icmp|any)$/.test(words[1] ?? '')) return { rules, wrong }
    const rule: Rule = { allow: words[0] === 'allow', proto: words[1] as Rule['proto'], text: line }
    for (let n = 2; n < words.length; n += 2) {
      const value = words[n + 1] ?? ''
      if (words[n] === 'port' && /^\d+$/.test(value) && Number(value) <= 65535) rule.port = Number(value)
      else if ((words[n] === 'from' || words[n] === 'to') && parseRange(value)) rule[words[n] as 'from'] = parseRange(value)
      else return { rules, wrong }
    }
    if (rule.port !== undefined && (rule.proto === 'icmp' || rule.proto === 'any')) return { rules, wrong: `“${line}”: only tcp and udp have ports.` }
    rules.push(rule)
  }
  return { rules }
}
/** Lines such as “www.example.com 203.0.113.10”. */
export const readNames = (text: string) => Object.fromEntries(text.split('\n').map((l) => l.trim().toLowerCase().split(/\s+/)).filter((p) => p.length === 2 && parseIp(p[1]) !== undefined)) as Record<string, string>
