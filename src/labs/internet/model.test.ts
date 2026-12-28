import { describe, expect, it } from 'vitest'
import { announce, nets, PART, PREFIX, type BgpSetup } from './bgp'
import { deliver, line } from './line'
import { balance, fabric, vpn, type BalanceSetup, type FabricSetup, type VpnSetup } from './services'
import { cover, layouts, signal, type WifiSetup } from './wifi'
import { http, power, tls, type HttpSetup } from './web'

describe('HTTP', () => {
  const ask = (s: Partial<HttpSetup> = {}) => http({ method: 'GET', path: '/news', signedIn: false, visit: 'first', broken: false, ...s })
  it('answers with the code that the standard gives', () => {
    for (const [s, code] of [[{}, 200], [{ path: '/nothing' }, 404], [{ path: '/old-news' }, 301], [{ method: 'DELETE' }, 405], [{ path: '/comments', method: 'POST' }, 201], [{ path: '/account' }, 403], [{ path: '/account', signedIn: true }, 200], [{ broken: true }, 503], [{ visit: 'later' }, 304], [{ visit: 'changed' }, 200]] as [Partial<HttpSetup>, number][]) expect(ask(s).status, JSON.stringify(s)).toBe(code)
    expect(ask({ method: 'DELETE' }).response).toContain('Allow: GET, HEAD'); expect(ask({ path: '/constructor' }).status).toBe(404)
  })
  it('keeps a copy only where it may, and sends no text with HEAD and 304', () => {
    expect(ask({ visit: 'soon' })).toMatchObject({ from: 'cache', bytes: 0 }); expect(ask({ visit: 'soon' }).request).toBeUndefined(); expect(ask({ visit: 'soon', path: '/' }).from).toBe('server'); expect(ask({ visit: 'later' }).request).toContain('If-None-Match: "news-7"')
    expect(ask({ visit: 'later' }).bytes).toBeLessThan(ask().bytes / 5); expect(ask({ method: 'HEAD' }).response!.endsWith('\n\n')).toBe(true); expect(ask({ visit: 'changed' }).body).toContain('closed')
  })
  it('states the right length', () => { for (const s of [{}, { path: '/comments', method: 'POST' }, { broken: true }] as Partial<HttpSetup>[]) { const [head, body] = ask(s).response!.split('\n\n'); expect(Number(/Content-Length: (\d+)/.exec(head)![1])).toBe(body.length) } const sent = ask({ path: '/comments', method: 'POST' }).request!.split('\n\n')[1]; expect(sent.length).toBe(22) })
})
describe('TLS', () => {
  it('gives both sides the same secret, whatever they choose', () => { for (let a = 2; a < 60; a += 7) for (let b = 3; b < 60; b += 11) expect(tls({ cert: 'good', a, b, version: '1.3' }).same).toBe(true); expect(power(2, 10, 1000)).toBe(24) })
  it('stops at the first check that fails, and hides the certificate only in version 1.3', () => {
    const r = tls({ cert: 'expired', a: 6, b: 15, version: '1.3' }); expect(r.ok).toBe(false); expect(r.checks.map((c) => [c.ok, c.done])).toEqual([[true, true], [true, true], [false, true], [true, false], [true, false]]); expect(r.messages.at(-1)!.name).toBe('Alert')
    expect(tls({ cert: 'good', a: 6, b: 15, version: '1.3' }).messages.find((m) => m.name === 'Certificate')!.secret).toBe(true); expect(tls({ cert: 'good', a: 6, b: 15, version: '1.2' }).messages[1].secret).toBe(false)
  })
})
describe('a bad line', () => {
  const send = (proto: 'tcp' | 'udp', use: 'file' | 'call', loss = 10, delay = 40) => deliver({ proto, use, loss, delay, luck: 1 })
  it('costs TCP time, and UDP parts', () => {
    expect(send('tcp', 'file')).toMatchObject({ missing: 0, good: true }); expect(send('udp', 'file').missing).toBeGreaterThan(0); expect(send('udp', 'file').good).toBe(false); expect(send('udp', 'call').worst).toBe(40)
    expect(send('tcp', 'call').late).toBeGreaterThan(send('udp', 'call').missing); for (const p of ['tcp', 'udp'] as const) expect(send(p, 'call', 0)).toMatchObject({ fine: 24, worst: 40 })
  })
  it('hands TCP over in order', () => { const t = send('tcp', 'file', 20).parcels.map((p) => p.handed!); expect(t).toEqual([...t].sort((a, b) => a - b)) })
  const base = { km: 100, mbit: 100, loss: 0, buffer: 400, busy: false, scaling: true, megabytes: 100 }
  it('is limited by the line, the window or the loss', () => {
    expect(line(base)).toMatchObject({ rtt: 5, limit: 'the line' }); expect(line({ ...base, km: 8000, scaling: false }).limit).toBe('the window'); expect(line({ ...base, km: 8000, loss: 1 }).limit).toBe('the loss')
    // 65,535 bytes for each 84 ms.
    expect(line({ ...base, km: 8000, scaling: false }).rate / 1e6).toBeCloseTo(6.24, 2)
    // 1460 × 8 / 0.084 × 1.22 / √0.01
    expect(line({ ...base, km: 8000, loss: 1 }).rate / 1e6).toBeCloseTo(1.696, 2)
    expect(line({ ...base, busy: true })).toMatchObject({ rtt: 405, call: false })
  })
})
describe('a tunnel', () => {
  const go = (s: Partial<VpnSetup> = {}) => vpn({ tunnel: 'full', site: 'plain', names: 'inside', broken: false, guard: false, ...s })
  it('hides from the café, and shows to whoever runs it', () => {
    expect(go({ tunnel: 'none' }).views[0].content).toBe('everything'); expect(go().views[0].content).toContain('VPN'); expect(go().views[1].content).toBe('everything'); expect(go().views[2].source).toBe('198.51.100.9'); expect(go({ site: 'web' }).views[1].content).toContain('TLS')
  })
  it('leaks names, and leaks everything when it breaks without a guard', () => { expect(go().leak).toBe(false); expect(go({ names: 'outside' }).leak).toBe(true); expect(go({ broken: true }).leak).toBe(true); expect(go({ broken: true, guard: true })).toMatchObject({ leak: false, blocked: true, reached: false }) })
  it('reaches the office only from inside, and splits', () => { expect(go({ site: 'office', tunnel: 'none' }).reached).toBe(false); expect(go({ site: 'office', tunnel: 'split' })).toMatchObject({ reached: true, inside: true }); expect(go({ site: 'web', tunnel: 'split' }).inside).toBe(false) })
})
describe('a load balancer', () => {
  const go = (s: Partial<BalanceSetup> = {}) => balance({ rule: 'turns', every: 5, fails: 2, retry: false, slow: false, crash: true, ...s })
  it('shares evenly while all is well', () => { const r = go({ crash: false }); expect(r.errors).toBe(0); expect(r.servers.map((s) => s.done)).toEqual([300, 300, 300]) })
  it('needs time to notice, and errors last as long', () => { expect(go().noticed).toBe(5); expect(go({ every: 10, fails: 3 }).noticed).toBe(20); expect(go({ every: 10, fails: 3 }).errors).toBeGreaterThan(go().errors); expect(go({ every: 1, fails: 1 }).errors).toBeLessThan(5); expect(go({ retry: true })).toMatchObject({ errors: 0 }); expect(go({ retry: true }).repaired).toBe(go().errors) })
  it('spares a slow server only when it counts open requests', () => { const turns = go({ crash: false, slow: true }), least = go({ crash: false, slow: true, rule: 'least' }); expect(least.servers[2].done).toBeLessThan(turns.servers[2].done); expect(least.wait).toBeLessThan(turns.wait) })
  it('moves only the visitors of the broken server', () => { const all = go({ rule: 'client', crash: false }).servers.map((s) => s.done), some = go({ rule: 'client' }).servers.map((s) => s.done); expect(some[0]).toBeGreaterThanOrEqual(all[0]); expect(some[2]).toBeGreaterThanOrEqual(all[2]); expect(some[1]).toBeLessThan(all[1]) })
  it('counts every request', () => { for (const rule of ['turns', 'least', 'client'] as const) { const r = go({ rule }); expect(r.servers.reduce((n, s) => n + s.done, 0) + r.errors).toBe(r.total) } })
})
describe('leaf and spine', () => {
  const go = (s: Partial<FabricSetup> = {}) => fabric({ leaves: 4, spines: 2, servers: 40, port: 25, uplink: 100, deadSpines: 0, deadLeaf: false, twoLeaves: false, ...s })
  it('calculates oversubscription and what is left', () => { expect(go()).toMatchObject({ ratio: 5, cables: 8, total: 160, paths: 2 }); expect(go({ deadSpines: 1 }).ratio).toBe(10); expect(go({ deadLeaf: true }).lost).toBe(40); expect(go({ deadLeaf: true, twoLeaves: true }).lost).toBe(0); expect(go({ deadSpines: 2 }).reach).toBe(0) })
})
describe('BGP', () => {
  const go = (s: Partial<BgpSetup> = {}) => announce({ peering: false, leak: false, hijack: 'none', check: 'nobody', filter: false, ...s })
  it('reaches everyone, and never through a network that gains nothing', () => { const r = go(); expect(nets.every((n) => r.ways[n.id].end === 'owner')).toBe(true); expect(r.home.way).toEqual([64506, 64504, 64501, 64500, 64502, 64505]); expect(r.detour).toBe(0) })
  it('prefers a free exchange to a paid way', () => { const r = go({ peering: true }); expect(r.home.way).toEqual([64506, 64504, 64502, 64505]); expect(r.learnt[64504][PREFIX].via).toBe('peer') })
  it('follows a leak, because a customer is worth more than a peer', () => { const r = go({ leak: true }); expect(r.home.way).toContain(64503); expect(r.home.end).toBe('owner'); expect(r.detour).toBeGreaterThan(0); expect(go({ leak: true, check: 'all' }).detour).toBe(r.detour); expect(go({ leak: true, filter: true }).detour).toBe(0) })
  it('is misled by a hijack until origins are checked', () => {
    const same = go({ hijack: 'same' }), part = go({ hijack: 'part' })
    expect(part.misled).toBe(part.others); expect(same.misled).toBeLessThan(part.misled); expect(same.misled).toBeGreaterThan(0); expect(part.learnt[64506][PART].path.at(-1)).toBe(64503)
    for (const hijack of ['same', 'part'] as const) { expect(go({ hijack, check: 'large' }).misled).toBe(0); expect(go({ hijack, check: 'all' }).misled).toBe(0); expect(go({ hijack, filter: true }).misled).toBe(0) }
  })
  it('settles', () => { for (const peering of [true, false]) for (const leak of [true, false]) for (const hijack of ['none', 'same', 'part'] as const) expect(go({ peering, leak, hijack }).rounds).toBeLessThan(12) })
})
describe('Wi-Fi', () => {
  const go = (s: Partial<WifiSetup> = {}) => cover({ aps: [{ x: 10, y: 5.6 }], band: '5', width: 80, dbm: 20, same: false, ...s })
  it('falls with distance and walls', () => { expect(signal({ x: 9, y: 3 }, 10, 3, '2.4', 20)).toBeCloseTo(-20); expect(signal({ x: 9, y: 8 }, 5, 8, '5', 20)).toBeCloseTo(20 - 47 - 28 * Math.log10(4) - 14); expect(go().share).toBeGreaterThan(go({ aps: [{ x: 0.5, y: 0.5 }] }).share); expect(go({ band: '2.4' }).worst.dbm).toBeGreaterThan(go({ band: '6' }).worst.dbm) })
  it('shares the air when access points use one channel', () => { const aps = layouts.two; expect(go({ aps, same: true }).slowest).toBeLessThan(go({ aps }).slowest); expect(go({ aps }).share).toBeGreaterThan(go().share) })
  it('pays for a wide channel with noise', () => expect(go({ width: 80 }).noise - go({ width: 20 }).noise).toBeCloseTo(6.02, 1))
})
