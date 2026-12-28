import { describe, expect, it } from 'vitest'
import { allocate, bits32, classOf, divide, eui64, inOctets, ipText, long6, parse6, parseCidr, parseIp, prefix6, short6, special6, specialOf, subnet, summary } from './ip'

const net = (text: string) => { const c = parseCidr(text)!; return subnet(c.ip, c.bits) }
describe('IPv4', () => {
  it('reads both ways to write a prefix, and nothing else', () => {
    expect(parseCidr('192.168.10.77/26')).toEqual(parseCidr('192.168.10.77 255.255.255.192'))
    for (const bad of ['1.2.3.4', '1.2.3.4/33', '1.2.3/24', '1.2.3.4/24 x', '', '1.2.3.4/255.0.255.0']) expect(parseCidr(bad), bad).toBeUndefined()
  })
  it('works out a subnet', () => {
    const n = net('192.168.10.77/26')
    expect([n.mask, n.network, n.first, n.last, n.broadcast].map(ipText)).toEqual(['255.255.255.192', '192.168.10.64', '192.168.10.65', '192.168.10.126', '192.168.10.127']); expect([n.size, n.usable]).toEqual([64, 62])
    expect(net('10.1.2.3/8')).toMatchObject({ size: 16777216, usable: 16777214 }); expect(net('10.0.0.0/31').usable).toBe(2); expect(net('10.0.0.1/32').usable).toBe(1); expect(ipText(net('10.9.8.7/0').broadcast)).toBe('255.255.255.255')
    expect(inOctets(bits32(parseIp('192.168.10.77')!))).toBe('11000000.10101000.00001010.01001101')
  })
  it('divides, allocates and sums up', () => {
    expect(divide(parseIp('10.0.0.0')!, 24, 26).map((n) => ipText(n.network))).toEqual(['10.0.0.0', '10.0.0.64', '10.0.0.128', '10.0.0.192'])
    const plan = allocate(parseIp('192.168.20.0')!, 24, [{ name: 'office', hosts: 25 }, { name: 'school', hosts: 100 }, { name: 'link', hosts: 2 }, { name: 'lab', hosts: 50 }])
    expect(plan.map((p) => `${p.name} ${ipText(p.net!.network)}/${p.net!.bits}`)).toEqual(['school 192.168.20.0/25', 'lab 192.168.20.128/26', 'office 192.168.20.192/27', 'link 192.168.20.224/30'])
    expect(allocate(parseIp('10.0.0.0')!, 28, [{ name: 'a', hosts: 30 }])[0].net).toBeUndefined()
    const four = ['10.1.4.0/24', '10.1.5.0/24', '10.1.6.0/24', '10.1.7.0/24'].map((x) => parseCidr(x)!)
    expect(summary(four)).toMatchObject({ bits: 22, exact: true }); expect(summary(four.slice(0, 3))).toMatchObject({ bits: 22, exact: false }); const twice = (...x: string[]) => summary(x.flatMap((y) => [parseCidr(y)!, parseCidr(y)!]))!.exact; expect(twice('10.0.0.0/25')).toBe(true); expect(twice('10.0.0.0/26', '10.0.0.192/26')).toBe(false)
  })
  it('knows the special ranges and the old classes', () => {
    for (const [ip, name] of [['172.31.255.1', 'Private'], ['169.254.7.7', 'Link-local'], ['100.100.1.1', 'Shared by a provider'], ['239.1.1.1', 'Multicast'], ['255.255.255.255', 'Limited broadcast'], ['250.0.0.1', 'Reserved'], ['127.0.0.53', 'Loopback']]) expect(specialOf(parseIp(ip)!)?.name, ip).toBe(name)
    expect(specialOf(parseIp('172.32.0.1')!)).toBeUndefined(); expect(specialOf(parseIp('8.8.8.8')!)).toBeUndefined(); expect(['10.0.0.1', '172.16.0.1', '192.168.0.1', '224.0.0.1', '241.0.0.1'].map((x) => classOf(parseIp(x)!)).join('')).toBe('ABCDE')
  })
})
describe('IPv6', () => {
  it('shortens as RFC 5952 recommends', () => {
    for (const [from, to] of [['2001:0db8:0000:0000:0000:0000:0000:0001', '2001:db8::1'], ['2001:db8:0:0:1:0:0:1', '2001:db8::1:0:0:1'], ['2001:db8:0:1:1:1:1:1', '2001:db8:0:1:1:1:1:1'], ['2001:0:0:1:0:0:0:1', '2001:0:0:1::1'], ['0:0:0:0:0:0:0:0', '::'], ['FE80::1', 'fe80::1'], ['::ffff:192.0.2.1', '::ffff:192.0.2.1'], ['64:ff9b::c000:201', '64:ff9b::192.0.2.1'], ['2001:db8:3:4::192.0.2.33', '2001:db8:3:4::c000:221'], ['1:0:0:0:0:0:0:0', '1::']]) expect(short6(parse6(from)!), from).toBe(to)
    expect(long6(parse6('2001:db8::1')!)).toBe('2001:0db8:0000:0000:0000:0000:0000:0001')
  })
  it('refuses what is not an address', () => { for (const bad of ['', ':', '1:2:3', '1::2::3', '1:2:3:4:5:6:7:8:9', '1:2:3:4:5:6:7::8', '12345::', 'g::1', ':::', '::1.2.3', '::1.2.3.999']) expect(parse6(bad), bad).toBeUndefined() })
  it('finds prefix, kind and the address made from a hardware address', () => {
    expect(short6(prefix6(parse6('2001:db8:aa:bb:1:2:3:4')!, 60))).toBe('2001:db8:aa:b0::'); expect(special6(parse6('fe80::1')!)?.name).toBe('Link-local'); expect(special6(parse6('fd12::1')!)?.name).toBe('Unique local'); expect(special6(parse6('2a00::1')!)?.name).toBe('Global unicast'); expect(special6(parse6('2001:db8::7')!)?.name).toBe('For examples'); expect(['3fff::1', '2002::1', '2001::1'].map((x) => special6(parse6(x)!)?.name)).toEqual(['For examples', '6to4', 'Teredo'])
    expect(short6([0xfe80, 0, 0, 0, ...eui64('00:00:5e:00:53:01')!])).toBe('fe80::200:5eff:fe00:5301'); expect(eui64('00:00:5e')).toBeUndefined()
  })
})
